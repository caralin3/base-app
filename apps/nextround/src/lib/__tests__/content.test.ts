import { PRACTICE_ITEMS } from '@/content';
import { getTag } from '@/content/tags';
import { flashcardSchema, mcqSchema } from '@/lib/types/content';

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
