import { defineMcqs } from '../define';

export const frontendMcqs = defineMcqs([
  {
    id: 'fe-var-loop-timeout',
    topic: 'frontend',
    level: 'mid',
    tags: ['javascript'],
    prompt: 'What does this code log?',
    code: 'for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 0);\n}',
    choices: [
      {
        id: 'a',
        text: '`0 1 2`',
        explanation: 'That is what `let i` would log, not `var i`.',
      },
      {
        id: 'b',
        text: '`3 3 3`',
        explanation:
          'All three callbacks share one `i`, which is 3 by the time they run.',
      },
      {
        id: 'c',
        text: '`0 0 0`',
        explanation: 'The callbacks read `i` when they run, not when created.',
      },
      {
        id: 'd',
        text: '`undefined` three times',
        explanation:
          '`i` is declared and assigned, so it is never undefined here.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      '`var` is function-scoped, so the loop has a single `i` binding. The timeouts run after the loop has finished, when `i` is 3. With `let`, each iteration gets its own binding and the output is `0 1 2`.',
    hint: 'Count how many separate `i` bindings `var` creates for the whole loop.',
  },
  {
    id: 'fe-specificity-highest',
    topic: 'frontend',
    level: 'beginner',
    tags: ['css', 'css-specificity'],
    prompt: 'Which selector has the highest specificity?',
    choices: [
      {
        id: 'a',
        text: '`.nav .link`',
        explanation: 'Two classes: specificity (0, 2, 0).',
      },
      {
        id: 'b',
        text: '`#menu a`',
        explanation: 'One ID and one element: (1, 0, 1).',
      },
      {
        id: 'c',
        text: '`nav ul li a`',
        explanation: 'Four elements: (0, 0, 4).',
      },
      {
        id: 'd',
        text: '`a:hover`',
        explanation: 'One element and one pseudo-class: (0, 1, 1).',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'Specificity is compared as (IDs, classes/attributes/pseudo-classes, elements), left to right. A single ID beats any number of classes, so `#menu a` wins.',
    hint: 'Specificity is compared column by column: IDs first, then classes and pseudo-classes, then elements.',
  },
  {
    id: 'fe-landmark-elements',
    topic: 'frontend',
    level: 'beginner',
    tags: ['html', 'semantic-html', 'accessibility'],
    prompt: 'Which elements are always exposed to screen readers as landmarks?',
    choices: [
      {
        id: 'a',
        text: '`<main>`',
        explanation: '`<main>` maps to the main landmark.',
      },
      {
        id: 'b',
        text: '`<nav>`',
        explanation: '`<nav>` maps to the navigation landmark.',
      },
      {
        id: 'c',
        text: '`<div>`',
        explanation: '`<div>` has no role unless you give it one.',
      },
      {
        id: 'd',
        text: '`<span>`',
        explanation: '`<span>` is a generic inline container with no role.',
      },
    ],
    correctChoiceIds: ['a', 'b'],
    explanation:
      'Landmarks let screen reader users jump between regions of a page. Semantic elements like `<main>` and `<nav>` get landmark roles for free; generic containers like `<div>` and `<span>` need an explicit `role` to become one.',
    hint: 'Which of these elements describe what a region of the page is for?',
  },
]);
