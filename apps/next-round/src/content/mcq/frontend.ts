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
  {
    id: 'fe-box-sizing-width',
    topic: 'frontend',
    level: 'beginner',
    tags: ['css'],
    prompt: 'How wide is this box on screen, including its border?',
    code: '.card {\n  box-sizing: border-box;\n  width: 200px;\n  padding: 20px;\n  border: 2px solid;\n}',
    choices: [
      {
        id: 'a',
        text: '200px',
        explanation:
          'With `border-box`, the declared width already includes padding and border.',
      },
      {
        id: 'b',
        text: '240px',
        explanation:
          'That adds the padding but not the border, as if `content-box` had no border.',
      },
      {
        id: 'c',
        text: '244px',
        explanation: 'That is the `content-box` result: 200 + 2 × 20 + 2 × 2.',
      },
      {
        id: 'd',
        text: '156px',
        explanation:
          '156px is the width left for the content inside, not the box itself.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      '`box-sizing: border-box` makes `width` describe the outer edge of the border. Padding and border are carved out of those 200px, leaving 156px for content. With the default `content-box`, they would be added on top, giving 244px.',
    hint: 'Ask which edge of the box the `width` property measures under this `box-sizing` value.',
  },
  {
    id: 'fe-ts-const-literal',
    topic: 'frontend',
    level: 'beginner',
    tags: ['typescript'],
    prompt: 'What type does TypeScript infer for `status`?',
    code: "const status = 'idle';",
    choices: [
      {
        id: 'a',
        text: '`string`',
        explanation:
          "That is what `let status = 'idle'` infers, because a `let` can be reassigned.",
      },
      {
        id: 'b',
        text: "The literal type `'idle'`",
        explanation:
          'A `const` can never change, so TypeScript keeps the exact value as its type.',
      },
      {
        id: 'c',
        text: '`any`',
        explanation:
          'TypeScript only falls back to `any` when it has nothing to infer from.',
      },
      {
        id: 'd',
        text: '`String`',
        explanation:
          '`String` is the wrapper object type; primitives are typed `string`.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      "Inference depends on whether the variable can change. A `const` holding a primitive gets the literal type, here `'idle'`. A `let` is widened to `string` so later assignments are allowed. Literal types are what make unions like `'idle' | 'loading'` work.",
    hint: 'Think about whether this variable could ever hold a different string.',
  },
  {
    id: 'fe-event-loop-order',
    topic: 'frontend',
    level: 'mid',
    tags: ['javascript'],
    prompt: 'In what order are the letters logged?',
    code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');",
    choices: [
      {
        id: 'a',
        text: 'A B C D',
        explanation:
          'Neither callback can run while the script is still running.',
      },
      {
        id: 'b',
        text: 'A D B C',
        explanation: 'This puts the timer before the promise callback.',
      },
      {
        id: 'c',
        text: 'A D C B',
        explanation:
          'Synchronous code first, then microtasks, then the timer task.',
      },
      {
        id: 'd',
        text: 'A C D B',
        explanation:
          '`.then` callbacks never run in the middle of synchronous code.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      'The script runs to completion first, logging A and D. When the call stack empties, every queued microtask runs, so the promise callback logs C. Only then does the event loop take the next macrotask, the timer, which logs B.',
    hint: 'Sort the callbacks into synchronous code, microtasks and macrotasks.',
  },
  {
    id: 'fe-react-batched-updates',
    topic: 'frontend',
    level: 'mid',
    tags: ['react'],
    prompt: '`count` starts at 0. What is it after one click?',
    code: 'function Counter() {\n  const [count, setCount] = useState(0);\n  const add = () => {\n    setCount(count + 1);\n    setCount(count + 1);\n  };\n  return <button onClick={add}>{count}</button>;\n}',
    choices: [
      {
        id: 'a',
        text: '1',
        explanation:
          'Both calls read the same `count` from this render, which is 0.',
      },
      {
        id: 'b',
        text: '2',
        explanation:
          'That needs the updater form, `setCount((c) => c + 1)`, twice.',
      },
      {
        id: 'c',
        text: '0',
        explanation: 'The updates are batched, not discarded.',
      },
      {
        id: 'd',
        text: 'It throws an error',
        explanation:
          'Calling a setter several times in one handler is allowed.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      '`count` is a constant captured by this render. Both calls ask React to set the value to 0 + 1, and the batched result is 1. When the next value depends on the previous one, pass a function: `setCount((c) => c + 1)` queues two increments and gives 2.',
    hint: 'What value does `count` hold inside this handler, and does a setter change it on the spot?',
  },
  {
    id: 'fe-ts-unknown-vs-any',
    topic: 'frontend',
    level: 'mid',
    tags: ['typescript'],
    prompt:
      'A value comes from `JSON.parse`. Why type it as `unknown` rather than `any`?',
    choices: [
      {
        id: 'a',
        text: '`unknown` forces you to narrow the value before using it',
        explanation:
          'You must check its shape, for example with `typeof` or a schema, before reading properties.',
      },
      {
        id: 'b',
        text: '`unknown` validates the value at runtime',
        explanation:
          'Types are erased at runtime. Nothing is checked unless you write the check.',
      },
      {
        id: 'c',
        text: '`unknown` is faster to compile',
        explanation: 'Compile speed is not the difference that matters here.',
      },
      {
        id: 'd',
        text: '`any` cannot hold objects',
        explanation: '`any` can hold anything; that is the problem.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      '`any` switches type checking off: every property access and call is allowed, and mistakes surface at runtime. `unknown` also accepts any value, but you cannot use it until you narrow it. That makes the unchecked edge of your program visible and pushes you to validate it.',
    hint: 'Compare what the compiler lets you do with each type before you check anything.',
  },
  {
    id: 'fe-layout-thrashing',
    topic: 'frontend',
    level: 'senior',
    tags: ['browser-performance'],
    prompt: 'This loop makes a long list janky. What is the main cause?',
    code: "for (const el of rows) {\n  const h = el.offsetHeight;\n  el.style.height = h + 10 + 'px';\n}",
    choices: [
      {
        id: 'a',
        text: 'Each read after a write forces a synchronous layout',
        explanation:
          'Alternating reads and writes makes the browser recalculate layout on every iteration.',
      },
      {
        id: 'b',
        text: 'String concatenation is slow',
        explanation:
          'Building a short string is negligible next to layout work.',
      },
      {
        id: 'c',
        text: '`for...of` is slower than a classic `for` loop',
        explanation: 'The loop style makes no measurable difference here.',
      },
      {
        id: 'd',
        text: 'Inline styles cannot be cached by the browser',
        explanation:
          'Inline styles are fine; the problem is when layout is read.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Writing a style marks layout as dirty. Reading a geometry property like `offsetHeight` on the next iteration forces the browser to recompute layout right away, so the loop does one full layout per row. Read every height first, then write every height, and layout runs once.',
    hint: 'Look at the order of reading geometry and changing styles within each iteration.',
  },
  {
    id: 'fe-memo-inline-callback',
    topic: 'frontend',
    level: 'senior',
    tags: ['react', 'browser-performance'],
    prompt:
      '`Row` is wrapped in `React.memo`, yet every row re-renders whenever the parent does. Why?',
    code: '{items.map((item) => (\n  <Row key={item.id} item={item} onSelect={() => select(item.id)} />\n))}',
    choices: [
      {
        id: 'a',
        text: '`onSelect` is a new function on every render, so the props never compare equal',
        explanation:
          '`memo` compares props with `Object.is`, and a fresh arrow function is never equal to the last one.',
      },
      {
        id: 'b',
        text: '`memo` does not work inside `map`',
        explanation:
          'Where the element is created has no effect on memoization.',
      },
      {
        id: 'c',
        text: 'The `key` changes every render',
        explanation:
          'The key is a stable `item.id`, so React keeps the same component.',
      },
      {
        id: 'd',
        text: '`memo` only skips renders for components without props',
        explanation:
          '`memo` skips renders whenever the props are shallowly equal.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      '`React.memo` skips a render only when every prop is the same as last time by `Object.is`. An inline arrow is recreated on each parent render, so `onSelect` always changes. Pass a stable function, such as one from `useCallback` that takes the id, or let the React Compiler memoize it.',
    hint: 'How does `memo` decide whether props changed, and which prop is recreated each time?',
  },
  {
    id: 'fe-live-region-toast',
    topic: 'frontend',
    level: 'senior',
    tags: ['accessibility'],
    prompt:
      'A “Saved” toast appears after a form is saved. How do you make screen readers announce it without moving focus?',
    choices: [
      {
        id: 'a',
        text: 'Render the text into a container with `aria-live="polite"` that is already in the page',
        explanation:
          'Screen readers watch live regions and read changes to them when the user is idle.',
      },
      {
        id: 'b',
        text: 'Call `focus()` on the toast',
        explanation: 'That pulls the user away from where they were working.',
      },
      {
        id: 'c',
        text: 'Give the toast `role="button"`',
        explanation:
          'A button role misdescribes the element and is not announced on appearance.',
      },
      {
        id: 'd',
        text: 'Mount a new element with `aria-live` at the same time as the text',
        explanation:
          'Many screen readers only announce changes to a live region that existed beforehand.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Live regions announce content changes without moving focus. The region has to be in the accessibility tree before the message is inserted, so keep an empty container mounted and put the text into it. Use `polite` for status messages and reserve `assertive` for urgent errors.',
    hint: 'Screen readers can watch part of the page for changes. When must that part exist?',
  },
  {
    id: 'fe-ts-exhaustive-never',
    topic: 'frontend',
    level: 'senior',
    tags: ['typescript'],
    prompt: 'What does the `default` branch achieve?',
    code: "type Shape =\n  | { kind: 'circle'; r: number }\n  | { kind: 'square'; size: number };\n\nfunction area(s: Shape) {\n  switch (s.kind) {\n    case 'circle': return Math.PI * s.r ** 2;\n    case 'square': return s.size ** 2;\n    default: {\n      const unhandled: never = s;\n      return unhandled;\n    }\n  }\n}",
    choices: [
      {
        id: 'a',
        text: 'Adding a new `Shape` member without a `case` becomes a compile error',
        explanation:
          'The new member would reach `default`, and it cannot be assigned to `never`.',
      },
      {
        id: 'b',
        text: 'It throws at runtime when an unknown shape arrives',
        explanation: 'Nothing here throws; it is purely a type check.',
      },
      {
        id: 'c',
        text: 'It makes `area` return `never`',
        explanation:
          'The function still returns `number` for every handled case.',
      },
      {
        id: 'd',
        text: 'It is required for `switch` to narrow `s`',
        explanation: 'Narrowing works in each `case` without a default branch.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Each `case` narrows the union, so by `default` every member has been handled and `s` has type `never`. If someone adds `triangle` to `Shape` and forgets a case, `s` is a triangle there and the assignment fails to compile, pointing straight at the missing branch.',
    hint: 'What type does `s` have once every member of the union has had its own `case`?',
  },
  {
    id: 'fe-rendering-strategy',
    topic: 'frontend',
    level: 'staff',
    tags: ['browser-performance', 'react'],
    prompt:
      'A store has 200,000 product pages. They must rank in search and load fast, and prices change a few times a day. Which rendering strategy fits best?',
    choices: [
      {
        id: 'a',
        text: 'Pre-render pages and regenerate each one in the background on a short interval or when its product changes',
        explanation:
          'Pages are served as static HTML from the edge and stay fresh enough for slow-changing data.',
      },
      {
        id: 'b',
        text: 'Client-side rendering only',
        explanation:
          'Crawlers and users wait for JavaScript before seeing content; poor for SEO and first load.',
      },
      {
        id: 'c',
        text: 'Server-render every request with no caching',
        explanation:
          'Correct and fresh, but pays full render cost on every hit for data that rarely changes.',
      },
      {
        id: 'd',
        text: 'Build all 200,000 pages at deploy time only',
        explanation:
          'Builds become very slow and prices go stale until the next deploy.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'The data changes far less often than it is read, so it should be rendered ahead of time and cached. Incremental regeneration (or a CDN cache with purge on change) gives static-page speed and good SEO without rebuilding everything. Anything per-user, like the cart, can load on the client.',
    hint: 'Compare how often a page is read with how often its content changes.',
  },
  {
    id: 'fe-accessibility-at-scale',
    topic: 'frontend',
    level: 'staff',
    tags: ['accessibility'],
    prompt:
      'Accessibility bugs keep reappearing across 15 product teams. What is the most effective long-term fix?',
    choices: [
      {
        id: 'a',
        text: 'Build semantics and keyboard support into shared components, and add automated checks to CI plus regular manual testing',
        explanation:
          'Teams get accessible behavior by default, and regressions are caught before release.',
      },
      {
        id: 'b',
        text: 'Install a third-party accessibility overlay script',
        explanation:
          'Overlays cannot fix broken semantics reliably and often interfere with assistive tech.',
      },
      {
        id: 'c',
        text: 'Run one large audit a year and file the findings as tickets',
        explanation:
          'Bugs ship and pile up between audits; the cause is never addressed.',
      },
      {
        id: 'd',
        text: 'Rely on automated scanners alone',
        explanation:
          'Scanners catch only part of the issues; focus order and screen reader flow need a human.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Repeated bugs across teams point at the platform, not individuals. Accessible primitives (dialogs, menus, form fields) remove whole classes of bugs. Automated checks stop easy regressions, and manual testing with a keyboard and a screen reader covers what tools cannot.',
    hint: 'Look for the option that changes the defaults every team builds on.',
  },
  {
    id: 'fe-micro-frontends',
    topic: 'frontend',
    level: 'staff',
    tags: ['system-design'],
    prompt:
      'What is the strongest reason to split a web app into micro-frontends?',
    choices: [
      {
        id: 'a',
        text: 'Several autonomous teams need to build, test and deploy their parts on independent schedules',
        explanation:
          'Micro-frontends trade some runtime cost for organizational independence.',
      },
      {
        id: 'b',
        text: 'It always makes pages load faster',
        explanation:
          'It usually adds overhead: duplicated dependencies and extra requests.',
      },
      {
        id: 'c',
        text: 'It removes the need for a shared design system',
        explanation:
          'Without one, the product looks and behaves inconsistently.',
      },
      {
        id: 'd',
        text: 'A small team wants a cleaner folder structure',
        explanation:
          'Modules within one app solve that without the operational cost.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Micro-frontends solve a people problem: teams blocking each other in one codebase and one release train. They cost bundle size, consistency and integration complexity. For a single team, a well-structured monolith with clear module boundaries is usually the better choice.',
    hint: 'Ask whether the problem being solved is technical or organizational.',
  },
  {
    id: 'fe-ts-runtime-boundary',
    topic: 'frontend',
    level: 'staff',
    tags: ['typescript'],
    prompt: 'What is the main risk in this code, and the usual fix?',
    code: 'async function getUser(id: string): Promise<User> {\n  const res = await fetch(`/api/users/${id}`);\n  return (await res.json()) as User;\n}',
    choices: [
      {
        id: 'a',
        text: 'The cast trusts unchecked data; validate it at the boundary with a schema and derive the type from it',
        explanation:
          'A schema library such as zod checks the shape at runtime and gives you the static type for free.',
      },
      {
        id: 'b',
        text: '`as` is slower than a type annotation',
        explanation:
          'Both are erased at compile time; neither has a runtime cost.',
      },
      {
        id: 'c',
        text: 'TypeScript checks the JSON at runtime, so there is no risk',
        explanation:
          'Types are erased. If the API changes, the mismatch surfaces later as a confusing bug.',
      },
      {
        id: 'd',
        text: 'Use `any` instead so the compiler stops complaining',
        explanation: 'That hides the problem further instead of fixing it.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'TypeScript types disappear at runtime. `as User` tells the compiler to believe the data without checking it, so a renamed field or a null turns into an error far from its cause. Parse external data once at the edge with a schema, and let the rest of the code rely on the checked type.',
    hint: 'What still exists of the `User` type when this code actually runs?',
  },
]);
