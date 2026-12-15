import { CONCEPT_NOTES, PRACTICE_ITEMS } from '@/content';
import { getTag, PATTERNS, TAGS } from '@/content/tags';
import { loadHarness } from '@/lib/coding/harness';
import { prepareCode } from '@/lib/coding/transpile';
import { isOrderCorrect, shuffledLines } from '@/lib/pseudocode/parsons';
import {
  type CodingProblem,
  codingProblemSchema,
  conceptNoteSchema,
  flashcardSchema,
  LEVELS,
  type McqQuestion,
  mcqSchema,
  type PseudocodeItem,
  pseudocodeSchema,
  TOPICS,
} from '@/lib/types/content';
import { seededRng } from '@/lib/utils/random';

/** Lowercased, without code backticks, for comparing prose. */
const plain = (text: string) => text.replace(/`/g, '').toLowerCase().trim();

describe('bundled content', () => {
  const mcqs = PRACTICE_ITEMS.filter((i): i is McqQuestion => i.kind === 'mcq');
  const flashcards = PRACTICE_ITEMS.filter((i) => i.kind === 'flashcard');
  const patterns = Object.keys(PATTERNS);

  describe('coverage', () => {
    const cells = TOPICS.flatMap((topic) =>
      LEVELS.map((level) => [topic, level] as const)
    );

    it.each(cells)(
      '%s · %s has at least 3 questions and a flashcard',
      (topic, level) => {
        const inCell = (i: { topic: string; level: string }) =>
          i.topic === topic && i.level === level;
        expect(mcqs.filter(inCell).length).toBeGreaterThanOrEqual(3);
        expect(flashcards.filter(inCell).length).toBeGreaterThanOrEqual(1);
      }
    );

    it.each(LEVELS)(
      'has TypeScript questions and flashcards at %s level',
      (level) => {
        const ts = (i: { tags: string[]; level: string }) =>
          i.tags.includes('typescript') && i.level === level;
        expect(mcqs.filter(ts).length).toBeGreaterThanOrEqual(1);
        expect(flashcards.filter(ts).length).toBeGreaterThanOrEqual(1);
      }
    );

    it('uses every pattern in at least one coding or pseudocode item', () => {
      const used = new Set(
        PRACTICE_ITEMS.flatMap((i) =>
          i.kind === 'coding' || i.kind === 'pseudocode' ? [i.pattern] : []
        )
      );
      expect(patterns.filter((p) => !used.has(p))).toEqual([]);
    });
  });

  it('has unique ids', () => {
    const ids = PRACTICE_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe.each(mcqs.map((q) => [q.id, q] as const))('%s', (_, q) => {
    it('matches the schema', () => {
      expect(() => mcqSchema.parse(q)).not.toThrow();
    });

    it('has unique choice ids and explains every choice', () => {
      const ids = q.choices.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(q.choices.filter((c) => !c.explanation?.trim())).toEqual([]);
      expect(q.correctChoiceIds.length).toBeLessThan(q.choices.length);
    });

    it('does not give away the answer by being the longest choice', () => {
      const length = (c: { text: string }) => plain(c.text).length;
      const longestWrong = Math.max(
        ...q.choices
          .filter((c) => !q.correctChoiceIds.includes(c.id))
          .map(length)
      );
      const standsOut = q.choices
        .filter((c) => q.correctChoiceIds.includes(c.id))
        .filter(
          (c) => length(c) > longestWrong * 1.3 && length(c) - longestWrong > 10
        )
        .map((c) => c.text);
      expect(standsOut).toEqual([]);
    });

    it('has a hint that does not give away a correct choice', () => {
      const hint = plain(q.hint);
      const leaked = q.choices
        .filter((c) => q.correctChoiceIds.includes(c.id))
        .map((c) => plain(c.text))
        .filter((text) => text.length >= 3 && hint.includes(text));
      expect(leaked).toEqual([]);
    });
  });

  it.each(
    PRACTICE_ITEMS.filter((i) => i.kind === 'flashcard').map((c) => [c.id, c])
  )('%s matches the flashcard schema', (_, c) => {
    expect(() => flashcardSchema.parse(c)).not.toThrow();
  });

  describe.each(
    PRACTICE_ITEMS.filter((i): i is CodingProblem => i.kind === 'coding').map(
      (p) => [p.id, p] as const
    )
  )('%s', (_, p) => {
    const run = loadHarness();
    const js = (code: string, language: 'typescript' | 'javascript') => {
      const prepared = prepareCode(code, language);
      if ('error' in prepared) throw new Error(prepared.error.message);
      return prepared.code;
    };

    it('matches the coding schema', () => {
      expect(() => codingProblemSchema.parse(p)).not.toThrow();
    });

    it('has a reference solution that passes every test', () => {
      const r = run(
        js(p.solution.typescript, 'typescript'),
        p.functionName,
        p.tests,
        p.compare
      );
      expect(r.error).toBeUndefined();
      expect(r.results.filter((t) => !t.passed)).toEqual([]);
    });

    it.each(['typescript', 'javascript'] as const)(
      'has %s starter code that compiles and fails a test',
      (language) => {
        const r = run(
          js(p.starter[language], language),
          p.functionName,
          p.tests,
          p.compare
        );
        expect(r.error).toBeUndefined();
        expect(r.ok).toBe(false);
      }
    );

    it('has a known pattern, kept out of three distinct known distractors', () => {
      expect(patterns).toContain(p.pattern);
      expect(p.patternDistractors).not.toContain(p.pattern);
      expect(new Set(p.patternDistractors).size).toBe(3);
      expect(p.patternDistractors.filter((d) => !patterns.includes(d))).toEqual(
        []
      );
    });

    it('has exactly one correct option in each complexity drill', () => {
      for (const [options, answer] of [
        [p.complexityOptions.time, p.solution.time],
        [p.complexityOptions.space, p.solution.space],
      ] as const) {
        expect(new Set(options).size).toBe(options.length);
        expect(options.filter((o) => o === answer)).toHaveLength(1);
      }
    });

    it('has visible and hidden tests', () => {
      expect(p.tests.some((t) => t.hidden)).toBe(true);
      expect(p.tests.some((t) => !t.hidden)).toBe(true);
    });
  });

  describe.each(
    PRACTICE_ITEMS.filter(
      (i): i is PseudocodeItem => i.kind === 'pseudocode'
    ).map((p) => [p.id, p] as const)
  )('%s', (_, p) => {
    it('matches the pseudocode schema', () => {
      expect(() => pseudocodeSchema.parse(p)).not.toThrow();
    });

    it('has bug variants that change a real line', () => {
      for (const v of p.bugVariants) {
        expect(p.lines[v.lineIndex]).toBeDefined();
        expect(v.wrongLine.trim()).not.toBe(p.lines[v.lineIndex].trim());
      }
    });

    it('has accepted orders that are permutations of its lines', () => {
      const all = p.lines.map((_, i) => i);
      for (const order of p.acceptedOrders ?? []) {
        expect([...order].sort((a, b) => a - b)).toEqual(all);
        expect(isOrderCorrect(p, order)).toBe(true);
      }
    });

    it('never shuffles into an accepted order', () => {
      for (let seed = 1; seed <= 20; seed++) {
        expect(isOrderCorrect(p, shuffledLines(p, seededRng(seed)))).toBe(
          false
        );
      }
    });

    it('uses a known pattern', () => {
      expect(patterns).toContain(p.pattern);
    });

    it('keeps its own name out of the distractors', () => {
      expect(p.distractorNames).not.toContain(p.name);
      expect(new Set(p.distractorNames).size).toBe(3);
    });
  });

  it('uses only registered tags', () => {
    const unknown = PRACTICE_ITEMS.flatMap((i) =>
      i.tags.filter((t) => !getTag(t)).map((t) => `${i.id}: ${t}`)
    );
    expect(unknown).toEqual([]);
  });

  it('puts narrow tags with their parent tag', () => {
    const parents: Record<string, string> = {
      'semantic-html': 'html',
      'css-specificity': 'css',
    };
    const orphans = PRACTICE_ITEMS.flatMap((i) =>
      Object.entries(parents)
        .filter(
          ([child, parent]) =>
            i.tags.includes(child) && !i.tags.includes(parent)
        )
        .map(([child]) => `${i.id}: ${child}`)
    );
    expect(orphans).toEqual([]);
  });

  describe('concept notes', () => {
    const ids = new Set(PRACTICE_ITEMS.map((i) => i.id));

    it.each(CONCEPT_NOTES.map((n) => [n.tag, n]))(
      '%s matches the note schema',
      (_, n) => {
        expect(() => conceptNoteSchema.parse(n)).not.toThrow();
      }
    );

    it('has one note per registered tag', () => {
      const tags = CONCEPT_NOTES.map((n) => n.tag);
      expect(new Set(tags).size).toBe(tags.length);
      expect(tags.filter((t) => !getTag(t))).toEqual([]);
      expect(TAGS.map((t) => t.id).filter((t) => !tags.includes(t))).toEqual(
        []
      );
      const noteIds = CONCEPT_NOTES.map((n) => n.id);
      expect(new Set(noteIds).size).toBe(noteIds.length);
    });

    it('links every note to at least one item', () => {
      expect(
        CONCEPT_NOTES.filter((n) => n.relatedItemIds.length === 0).map(
          (n) => n.tag
        )
      ).toEqual([]);
    });

    it('links only to items that exist', () => {
      const missing = CONCEPT_NOTES.flatMap((n) =>
        n.relatedItemIds
          .filter((id) => !ids.has(id))
          .map((id) => `${n.tag}: ${id}`)
      );
      expect(missing).toEqual([]);
    });
  });
});
