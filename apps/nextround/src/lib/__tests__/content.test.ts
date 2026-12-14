import { PRACTICE_ITEMS } from '@/content';
import { getTag } from '@/content/tags';
import { loadHarness } from '@/lib/coding/harness';
import { prepareCode } from '@/lib/coding/transpile';
import {
  type CodingProblem,
  codingProblemSchema,
  flashcardSchema,
  mcqSchema,
} from '@/lib/types/content';

// Basic checks on the bundled bank. The full validation suite comes with
// the seed content.
describe('bundled content', () => {
  const mcqs = PRACTICE_ITEMS.filter((i) => i.kind === 'mcq');

  it('has unique ids', () => {
    const ids = PRACTICE_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(mcqs.map((q) => [q.id, q]))('%s matches the schema', (_, q) => {
    expect(() => mcqSchema.parse(q)).not.toThrow();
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
      const r = run(js(p.solution.typescript, 'typescript'), p.functionName, p.tests, p.compare);
      expect(r.error).toBeUndefined();
      expect(r.results.filter((t) => !t.passed)).toEqual([]);
    });

    it.each(['typescript', 'javascript'] as const)(
      'has %s starter code that compiles and fails a test',
      (language) => {
        const r = run(js(p.starter[language], language), p.functionName, p.tests, p.compare);
        expect(r.error).toBeUndefined();
        expect(r.ok).toBe(false);
      }
    );

    it('keeps its pattern out of the distractors', () => {
      expect(p.patternDistractors).not.toContain(p.pattern);
      expect(p.complexityOptions.time).toContain(p.solution.time);
      expect(p.complexityOptions.space).toContain(p.solution.space);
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
        .filter(([child, parent]) => i.tags.includes(child) && !i.tags.includes(parent))
        .map(([child]) => `${i.id}: ${child}`)
    );
    expect(orphans).toEqual([]);
  });
});
