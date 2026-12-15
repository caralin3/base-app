import { z } from 'zod';

export const TOPICS = [
  'frontend',
  'backend',
  'fullstack',
  'data-structures',
  'algorithms',
] as const;
export type Topic = (typeof TOPICS)[number];

export const TOPIC_LABELS: Record<Topic, string> = {
  frontend: 'Frontend',
  backend: 'Backend',
  fullstack: 'Full-stack',
  'data-structures': 'Data Structures',
  algorithms: 'Algorithms',
};

export const LEVELS = ['beginner', 'mid', 'senior', 'staff'] as const;
export type Level = (typeof LEVELS)[number];

export const LEVEL_LABELS: Record<Level, string> = {
  beginner: 'Beginner',
  mid: 'Mid-level',
  senior: 'Senior',
  staff: 'Staff',
};

/** What each level covers, in a few words (practice screen). */
export const LEVEL_SUMMARIES: Record<Level, string> = {
  beginner: 'HTML, CSS, HTTP and Big-O basics.',
  mid: 'JavaScript, React, auth and common algorithms.',
  senior: 'Performance, security, databases and graphs.',
  staff: 'System design, scaling and concurrency.',
};

/** What each level covers and what interviewers expect (settings). */
export const LEVEL_DESCRIPTIONS: Record<Level, string> = {
  beginner:
    'Core fundamentals: HTML and CSS basics, HTTP, simple data structures, and reading Big-O. Expect to explain what things do and why.',
  mid: 'Working knowledge: JavaScript and React behavior, auth flows, trees, heaps and common algorithms. Expect to build and debug features on your own.',
  senior:
    'Trade-offs and depth: performance, security, database design, graphs and dynamic programming. Expect to compare approaches and defend your choices.',
  staff:
    'Systems thinking: system design, scaling, caching and concurrency across services. Expect to design for many teams and plan for failure.',
};

export const levelIndex = (level: Level) => LEVELS.indexOf(level);

/** Levels from `from` to `to`, inclusive, in ascending order. */
export const levelRange = (from: Level, to: Level): Level[] => {
  const [a, b] = [levelIndex(from), levelIndex(to)].sort((x, y) => x - y);
  return LEVELS.slice(a, b + 1);
};

export const ITEM_KINDS = ['mcq', 'flashcard', 'coding', 'pseudocode'] as const;
export type ItemKind = (typeof ITEM_KINDS)[number];

const topic = z.enum(TOPICS);
const level = z.enum(LEVELS);
const id = z.string().regex(/^[a-z0-9-]+$/, 'ids are lowercase kebab-case');
const nonEmpty = z.string().trim().min(1);

/** A block of explanatory text. `p` and list items may use `inline code`. */
export const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('p'), text: nonEmpty }),
  z.object({ type: z.literal('code'), code: nonEmpty }),
  z.object({ type: z.literal('list'), items: z.array(nonEmpty).min(1) }),
]);
export type Block = z.infer<typeof blockSchema>;

const base = {
  id,
  topic,
  level,
  tags: z.array(nonEmpty).min(1),
  source: z.enum(['curated', 'ai']).default('curated'),
};

export const mcqSchema = z
  .object({
    ...base,
    kind: z.literal('mcq'),
    prompt: nonEmpty,
    code: z.string().optional(),
    choices: z
      .array(
        z.object({
          id: nonEmpty,
          text: nonEmpty,
          /** Why this choice is right or wrong. */
          explanation: z.string().optional(),
        })
      )
      .min(2),
    correctChoiceIds: z.array(nonEmpty).min(1),
    explanation: nonEmpty,
    /** A single nudge shown on request in practice mode. Never states the answer. */
    hint: nonEmpty,
  })
  .refine(
    (q) => q.correctChoiceIds.every((c) => q.choices.some((ch) => ch.id === c)),
    { message: 'correctChoiceIds must reference choices' }
  );
export type McqQuestion = z.infer<typeof mcqSchema>;

export const flashcardSchema = z.object({
  ...base,
  kind: z.literal('flashcard'),
  front: nonEmpty,
  back: nonEmpty,
  code: z.string().optional(),
});
export type Flashcard = z.infer<typeof flashcardSchema>;

const jsonValue: z.ZodType<unknown> = z.unknown();

export const codingProblemSchema = z
  .object({
    ...base,
    kind: z.literal('coding'),
    title: nonEmpty,
    description: z.array(blockSchema).min(1),
    examples: z
      .array(
        z.object({
          input: nonEmpty,
          output: nonEmpty,
          explanation: z.string().optional(),
        })
      )
      .min(1),
    constraints: z.array(nonEmpty),
    functionName: z.string().regex(/^[A-Za-z_$][\w$]*$/),
    starter: z.object({ javascript: nonEmpty, typescript: nonEmpty }),
    tests: z
      .array(
        z.object({
          args: z.array(jsonValue),
          expected: jsonValue,
          hidden: z.boolean().optional(),
        })
      )
      .min(2),
    compare: z.enum(['deep', 'unordered', 'float']).default('deep'),
    hints: z.array(nonEmpty).min(1),
    /** A pattern id from PATTERNS, e.g. `two-pointers`. */
    pattern: nonEmpty,
    patternDistractors: z.array(nonEmpty).length(3),
    complexityOptions: z.object({
      time: z.array(nonEmpty).length(4),
      space: z.array(nonEmpty).length(4),
    }),
    solution: z.object({
      typescript: nonEmpty,
      approach: nonEmpty,
      explanation: nonEmpty,
      time: nonEmpty,
      space: nonEmpty,
    }),
  })
  .refine((p) => p.tests.some((t) => !t.hidden), {
    message: 'at least one visible test is required',
  });
export type CodingProblem = z.infer<typeof codingProblemSchema>;
export type CodingTest = CodingProblem['tests'][number];

export const pseudocodeSchema = z.object({
  ...base,
  kind: z.literal('pseudocode'),
  name: nonEmpty,
  /** A pattern id from PATTERNS. */
  pattern: nonEmpty,
  summary: nonEmpty,
  /** Reference lines; leading spaces (2 per level) are the indentation. */
  lines: z.array(z.string().min(1)).min(3),
  /**
   * Optional alternative orders accepted in the line-ordering drill, each a
   * permutation of line indexes.
   */
  acceptedOrders: z.array(z.array(z.number().int().nonnegative())).optional(),
  distractorNames: z.array(nonEmpty).length(3),
  bugVariants: z
    .array(
      z.object({
        lineIndex: z.number().int().nonnegative(),
        wrongLine: z.string().min(1),
        why: nonEmpty,
      })
    )
    .min(1),
  explanation: nonEmpty,
  time: nonEmpty,
  space: nonEmpty,
});
export type PseudocodeItem = z.infer<typeof pseudocodeSchema>;

export const conceptNoteSchema = z.object({
  id,
  kind: z.literal('note'),
  tag: nonEmpty,
  title: nonEmpty,
  body: z.array(blockSchema).min(1),
  keyPoints: z.array(nonEmpty).min(2),
  relatedItemIds: z.array(nonEmpty).default([]),
});
export type ConceptNote = z.infer<typeof conceptNoteSchema>;

export type PracticeItem =
  | McqQuestion
  | Flashcard
  | CodingProblem
  | PseudocodeItem;

/** The short title shown for an item in lists. */
export const itemTitle = (item: PracticeItem): string => {
  switch (item.kind) {
    case 'mcq':
      return item.prompt;
    case 'flashcard':
      return item.front;
    case 'coding':
      return item.title;
    case 'pseudocode':
      return item.name;
  }
};

export const ITEM_KIND_LABELS: Record<ItemKind, string> = {
  mcq: 'Question',
  flashcard: 'Flashcard',
  coding: 'Coding problem',
  pseudocode: 'Pseudocode',
};
