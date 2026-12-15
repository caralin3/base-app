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
        text: "`'idle'`",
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
        text: '`unknown` makes TypeScript validate the parsed value at runtime',
        explanation:
          'Types are erased at runtime. Nothing is checked unless you write the check.',
      },
      {
        id: 'c',
        text: '`unknown` is erased earlier, so the compiler checks the file faster',
        explanation:
          'Both are erased the same way; the choice makes no difference to compile speed.',
      },
      {
        id: 'd',
        text: '`any` cannot hold the nested objects and arrays `JSON.parse` returns',
        explanation:
          '`any` can hold anything, nested objects included; that is the problem.',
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
        text: '`onSelect` is a new function each render, so props never compare equal',
        explanation:
          '`memo` compares props with `Object.is`, and a fresh arrow function is never equal to the last one.',
      },
      {
        id: 'b',
        text: '`memo` is ignored for components rendered inside an array from `map`',
        explanation:
          'Where the element is created has no effect on memoization.',
      },
      {
        id: 'c',
        text: 'The `key` is recreated on every render, so React remounts each row',
        explanation:
          'The key is a stable `item.id`, so React keeps the same component.',
      },
      {
        id: 'd',
        text: '`memo` only skips renders for components that receive no props',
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
        text: 'Render the text into an `aria-live="polite"` region already in the page',
        explanation:
          'Screen readers watch live regions and read changes to them when the user is idle.',
      },
      {
        id: 'b',
        text: 'Move focus to the toast with `focus()`, then back to the form when it closes',
        explanation:
          'That still moves focus, pulling the user away from where they were working.',
      },
      {
        id: 'c',
        text: 'Give the toast `role="button"` so screen readers notice it when it appears',
        explanation:
          'A button role misdescribes the element and is not announced on appearance.',
      },
      {
        id: 'd',
        text: 'Mount a new element with `aria-live="polite"` together with the text',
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
        text: 'Pre-render pages and regenerate each one when its product changes',
        explanation:
          'Pages are served as static HTML from the edge and regenerated in the background, so they stay fresh enough for slow-changing data.',
      },
      {
        id: 'b',
        text: 'Client-side rendering, with a skeleton while the product data loads',
        explanation:
          'Crawlers and users wait for JavaScript before seeing content; poor for SEO and first load.',
      },
      {
        id: 'c',
        text: 'Server-render every request from the database, with no caching layer',
        explanation:
          'Correct and fresh, but pays full render cost on every hit for data that rarely changes.',
      },
      {
        id: 'd',
        text: 'Build all 200,000 pages as static HTML at deploy time only',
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
        text: 'Build accessibility into shared components, with automated CI checks and manual testing',
        explanation:
          'Teams get accessible behavior by default, and regressions are caught before release.',
      },
      {
        id: 'b',
        text: 'Install a third-party overlay script that patches accessibility issues across every app',
        explanation:
          'Overlays cannot fix broken semantics reliably and often interfere with assistive tech.',
      },
      {
        id: 'c',
        text: 'Run one large audit a year and file every finding as a ticket for the owning team',
        explanation:
          'Bugs ship and pile up between audits; the cause is never addressed.',
      },
      {
        id: 'd',
        text: 'Add automated scanners to each team’s CI and treat a clean scan as the bar',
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
        text: 'Several autonomous teams need to deploy their parts on independent schedules',
        explanation:
          'Micro-frontends trade some runtime cost for organizational independence.',
      },
      {
        id: 'b',
        text: 'Smaller bundles per page always make the app load faster for users',
        explanation:
          'It usually adds overhead: duplicated dependencies and extra requests.',
      },
      {
        id: 'c',
        text: 'It removes the need for a shared design system across the product',
        explanation:
          'Without one, the product looks and behaves inconsistently.',
      },
      {
        id: 'd',
        text: 'A small team wants a cleaner folder structure and clearer code ownership',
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
        text: 'The cast trusts unchecked data; validate it with a schema and derive the type',
        explanation:
          'A schema library such as zod checks the shape at runtime and gives you the static type for free.',
      },
      {
        id: 'b',
        text: '`as` adds a runtime conversion that is slower than a type annotation',
        explanation:
          '`as` is erased at compile time, like an annotation; neither has a runtime cost.',
      },
      {
        id: 'c',
        text: 'None: TypeScript checks the parsed JSON against the type at runtime',
        explanation:
          'Types are erased. If the API changes, the mismatch surfaces later as a confusing bug.',
      },
      {
        id: 'd',
        text: 'The compiler may reject the cast; use `any` so it stops complaining',
        explanation: 'That hides the problem further instead of fixing it.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'TypeScript types disappear at runtime. `as User` tells the compiler to believe the data without checking it, so a renamed field or a null turns into an error far from its cause. Parse external data once at the edge with a schema, and let the rest of the code rely on the checked type.',
    hint: 'What still exists of the `User` type when this code actually runs?',
  },
  {
    id: 'fe-const-object-mutation',
    topic: 'frontend',
    level: 'beginner',
    tags: ['javascript'],
    prompt: 'Which line throws an error?',
    code: "const user = { name: 'Ana' }; // line 1\nuser.name = 'Bo';               // line 2\nuser.age = 30;                  // line 3\nuser = { name: 'Cy' };          // line 4",
    choices: [
      {
        id: 'a',
        text: 'Line 2',
        explanation:
          '`const` does not freeze the object, so changing a property is allowed.',
      },
      {
        id: 'b',
        text: 'Line 3',
        explanation:
          'Adding a property also changes the object, not the binding.',
      },
      {
        id: 'c',
        text: 'Line 4',
        explanation:
          'This points `user` at a new object, which `const` forbids.',
      },
      {
        id: 'd',
        text: 'None of them',
        explanation: 'Reassigning a `const` binding throws a TypeError.',
      },
    ],
    correctChoiceIds: ['c'],
    explanation:
      '`const` stops the variable from being reassigned, but the object it points to can still change. Lines 2 and 3 change the object. Line 4 tries to point the variable at a new object and throws `TypeError: Assignment to constant variable`.',
    hint: 'Does `const` protect the variable, or the object the variable points to?',
  },
  {
    id: 'fe-loose-equality',
    topic: 'frontend',
    level: 'beginner',
    tags: ['javascript'],
    prompt: 'Which of these expressions are `true`? Select all that apply.',
    choices: [
      {
        id: 'a',
        text: "`0 == ''`",
        explanation:
          'True. Loose equality converts the empty string to the number 0.',
      },
      {
        id: 'b',
        text: "`0 === ''`",
        explanation:
          'False. Strict equality never converts, and the types differ.',
      },
      {
        id: 'c',
        text: '`null == undefined`',
        explanation:
          'True. Loose equality treats null and undefined as equal to each other.',
      },
      {
        id: 'd',
        text: '`null === undefined`',
        explanation:
          'False. They are different types, so strict equality fails.',
      },
    ],
    correctChoiceIds: ['a', 'c'],
    explanation:
      "`==` converts its operands before comparing, which gives surprising results like `0 == ''`. `===` compares type and value with no conversion. Most style guides use `===` everywhere, with `x == null` as the one common exception to catch both null and undefined.",
    hint: 'Which operator converts types before comparing?',
  },
  {
    id: 'fe-inline-width',
    topic: 'frontend',
    level: 'beginner',
    tags: ['css'],
    prompt: '`span.badge { width: 200px; }` has no effect on the badge. Why?',
    code: '<p>Status: <span class="badge">New</span></p>',
    choices: [
      {
        id: 'a',
        text: 'A `<span>` is inline, and width does not apply to inline boxes',
        explanation: 'Inline boxes size to their content.',
      },
      {
        id: 'b',
        text: 'The selector is not specific enough',
        explanation:
          'The rule matches. The property is ignored, not overridden.',
      },
      {
        id: 'c',
        text: '`width` needs `!important` on spans',
        explanation:
          '`!important` changes which rule wins, not whether width applies.',
      },
      {
        id: 'd',
        text: 'Widths must be set in percent inside a paragraph',
        explanation: 'Pixel widths work fine on block or inline-block boxes.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Non-replaced inline elements such as `<span>`, `<a>` and `<strong>` ignore `width` and `height`. Set `display: inline-block` (stays in the text flow) or `display: block` to give the badge a width.',
    hint: 'Think about the default `display` value of a span.',
  },
  {
    id: 'fe-decorative-alt',
    topic: 'frontend',
    level: 'beginner',
    tags: ['html', 'accessibility'],
    prompt:
      'An image is purely decorative: a swirl next to a heading. What should its `alt` attribute be?',
    choices: [
      {
        id: 'a',
        text: 'Leave the `alt` attribute out',
        explanation:
          'Without `alt`, many screen readers read the file name instead.',
      },
      {
        id: 'b',
        text: '`alt=""`',
        explanation: 'An empty alt tells assistive tech to skip the image.',
      },
      {
        id: 'c',
        text: '`alt="image"`',
        explanation: 'This adds noise and says nothing useful.',
      },
      {
        id: 'd',
        text: '`alt="decorative swirl"`',
        explanation:
          'Describing a decoration makes users listen to something that carries no meaning.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      'An empty `alt` marks an image as decorative, so screen readers skip it. A missing `alt` is different: readers may announce the file name. Images that carry meaning need alt text that gives that meaning.',
    hint: 'You want screen readers to say nothing at all for this image.',
  },
  {
    id: 'fe-closure-counters',
    topic: 'frontend',
    level: 'mid',
    tags: ['javascript'],
    prompt: 'What does this code log?',
    code: 'function makeCounter() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = makeCounter();\nconst b = makeCounter();\na();\na();\nb();\nconsole.log(a(), b());',
    choices: [
      {
        id: 'a',
        text: '`3 2`',
        explanation: 'Each counter has its own `n`.',
      },
      {
        id: 'b',
        text: '`5 5`',
        explanation: 'That would need both functions to share one `n`.',
      },
      {
        id: 'c',
        text: '`1 1`',
        explanation: '`n` survives between calls, so it keeps counting.',
      },
      {
        id: 'd',
        text: '`4 5`',
        explanation: 'That also assumes a shared counter.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Each call to `makeCounter` creates a new `n`, and the returned arrow function closes over that one. `a` runs three times in total, so it returns 3. `b` runs twice, so it returns 2.',
    hint: 'How many separate `n` variables exist after the two `makeCounter` calls?',
  },
  {
    id: 'fe-callback-this',
    topic: 'frontend',
    level: 'mid',
    tags: ['javascript'],
    prompt:
      '`start()` logs `undefined` instead of `T`. What is the simplest fix?',
    code: "const timer = {\n  label: 'T',\n  start() {\n    setTimeout(function () {\n      console.log(this.label);\n    }, 0);\n  },\n};\ntimer.start();",
    choices: [
      {
        id: 'a',
        text: 'Make the callback an arrow function',
        explanation:
          'Arrow functions take `this` from `start`, where it is `timer`.',
      },
      {
        id: 'b',
        text: 'Change the delay from 0 to 1',
        explanation: 'Timing has nothing to do with how `this` is bound.',
      },
      {
        id: 'c',
        text: 'Turn `start` into an arrow function',
        explanation:
          'Then `start` itself loses `this`, which makes things worse.',
      },
      {
        id: 'd',
        text: 'Declare `label` with `let`',
        explanation:
          '`label` is a property, not a variable. Its declaration is not the problem.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'A regular function gets `this` from how it is called, and `setTimeout` does not call it as `timer.something()`. An arrow function has no `this` of its own and uses the one from `start`, which is `timer`. `.bind(this)` also works.',
    hint: 'Which kind of function does not get its own `this`?',
  },
  {
    id: 'fe-stale-interval',
    topic: 'frontend',
    level: 'mid',
    tags: ['react'],
    prompt: 'The button updates `count`, but the interval always logs 0. Why?',
    code: 'function Ticker() {\n  const [count, setCount] = useState(0);\n  useEffect(() => {\n    const id = setInterval(() => console.log(count), 1000);\n    return () => clearInterval(id);\n  }, []);\n  return <button onClick={() => setCount(count + 1)}>{count}</button>;\n}',
    choices: [
      {
        id: 'a',
        text: 'The interval callback closed over `count` from the first render',
        explanation:
          'With `[]` the effect never re-runs, so it keeps the first value.',
      },
      {
        id: 'b',
        text: '`setCount` is asynchronous, so the update never finishes in time',
        explanation:
          'The button shows the new count, so the update does finish.',
      },
      {
        id: 'c',
        text: '`setInterval` copies its callback, and the copy resets `count` each tick',
        explanation:
          'It reuses the same function, which is exactly the problem; nothing resets `count`.',
      },
      {
        id: 'd',
        text: 'State cannot be read inside `useEffect`, so it falls back to 0',
        explanation:
          'It can. Effects see the values from the render they were created in.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Every render has its own `count`. With an empty dependency list the effect runs once, and its callback keeps the `count` from that first render forever. Add `count` to the dependencies, or keep the latest value in a ref.',
    hint: 'Which render created the function the interval keeps calling?',
  },
  {
    id: 'fe-ts-keyof',
    topic: 'frontend',
    level: 'mid',
    tags: ['typescript'],
    prompt: 'What is the type `Keys`?',
    code: 'type User = { id: number; name: string; active: boolean };\ntype Keys = keyof User;',
    choices: [
      {
        id: 'a',
        text: '`string`',
        explanation: 'Too wide. `keyof` gives the exact property names.',
      },
      {
        id: 'b',
        text: "`'id' | 'name' | 'active'`",
        explanation: 'A union of the literal key names.',
      },
      {
        id: 'c',
        text: '`number | string | boolean`',
        explanation:
          'That is the union of the value types, which is `User[keyof User]`.',
      },
      {
        id: 'd',
        text: "`['id', 'name', 'active']`",
        explanation: '`keyof` produces a union, not a tuple.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      '`keyof T` is the union of T’s property names as string literal types. It is often used to type a function argument that must be a real key, as in `function get<K extends keyof User>(key: K): User[K]`.',
    hint: 'Is `keyof` about the names of the properties or about their values?',
  },
  {
    id: 'fe-context-value-rerender',
    topic: 'frontend',
    level: 'senior',
    tags: ['react', 'browser-performance'],
    prompt:
      'Every consumer of `AuthContext` re-renders whenever `App` re-renders, even when `user` has not changed. Why?',
    code: 'function App() {\n  const [user, setUser] = useState(null);\n  return (\n    <AuthContext.Provider value={{ user, setUser }}>\n      <Routes />\n    </AuthContext.Provider>\n  );\n}',
    choices: [
      {
        id: 'a',
        text: '`value` is a new object on every render',
        explanation: 'Context compares values by reference.',
      },
      {
        id: 'b',
        text: '`setUser` changes identity on every render',
        explanation:
          'State setters keep the same identity for the life of the component.',
      },
      {
        id: 'c',
        text: 'Context always re-renders every consumer on every render',
        explanation:
          'Consumers re-render only when the value changes by reference.',
      },
      {
        id: 'd',
        text: '`null` is not a valid initial state',
        explanation: '`null` is a fine initial value.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'React compares the Provider’s `value` with `Object.is`. The object literal is new on every render, so every consumer sees a change. Wrap it in `useMemo(() => ({ user, setUser }), [user])`, or split rarely changing values into their own context.',
    hint: 'How does React decide that a context value changed?',
  },
  {
    id: 'fe-image-layout-shift',
    topic: 'frontend',
    level: 'senior',
    tags: ['browser-performance', 'html'],
    prompt:
      'Article text jumps down as images load, which hurts Cumulative Layout Shift. What is the best fix?',
    choices: [
      {
        id: 'a',
        text: 'Set `width` and `height` (or `aspect-ratio`) on each image',
        explanation:
          'The browser can reserve the right space before the image arrives.',
      },
      {
        id: 'b',
        text: 'Add `loading="lazy"` so offscreen images load after the text',
        explanation:
          'Lazy loading delays images. It does not reserve their space.',
      },
      {
        id: 'c',
        text: 'Compress the images further so they finish loading sooner',
        explanation:
          'Smaller files load sooner but still shift the layout when they do.',
      },
      {
        id: 'd',
        text: 'Hide the article until every image has finished loading',
        explanation: 'That hurts load time badly and only hides the symptom.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Without dimensions the browser lays the image out at 0px tall, then pushes content down when it loads. With `width` and `height` attributes, modern browsers compute an aspect ratio and reserve the box up front, even when CSS makes the image responsive.',
    hint: 'What does the browser need to know before the image file arrives?',
  },
  {
    id: 'fe-ts-generic-inference',
    topic: 'frontend',
    level: 'senior',
    tags: ['typescript'],
    prompt: 'What type does TypeScript infer for `x`?',
    code: "function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst x = first([1, 'a']);",
    choices: [
      {
        id: 'a',
        text: '`number | undefined`',
        explanation: 'The array also holds a string, so T must include string.',
      },
      {
        id: 'b',
        text: '`string | number | undefined`',
        explanation:
          'T is inferred as `string | number`, plus the declared `undefined`.',
      },
      {
        id: 'c',
        text: '`[number, string] | undefined`',
        explanation:
          'Array literals are inferred as arrays, not tuples, unless you use `as const`.',
      },
      {
        id: 'd',
        text: '`string | number`',
        explanation:
          'The return type is declared as `T | undefined`, so `undefined` stays in the type.',
      },
    ],
    correctChoiceIds: ['b'],
    explanation:
      "`[1, 'a']` is inferred as `(string | number)[]`, so T is `string | number`. The return type adds `undefined`, which matters because an empty array has no first item.",
    hint: 'Work out the element type of the array literal first.',
  },
  {
    id: 'fe-modal-focus',
    topic: 'frontend',
    level: 'senior',
    tags: ['accessibility'],
    prompt:
      'A modal dialog opens over the page. What should happen to keyboard focus? Select all that apply.',
    choices: [
      {
        id: 'a',
        text: 'Move focus into the dialog when it opens',
        explanation: 'Otherwise keyboard users stay behind the modal.',
      },
      {
        id: 'b',
        text: 'Keep Tab cycling inside the dialog while it is open',
        explanation: 'The page behind is inert while the modal is open.',
      },
      {
        id: 'c',
        text: 'Return focus to the control that opened it when it closes',
        explanation: 'Users keep their place on the page.',
      },
      {
        id: 'd',
        text: 'Remove the Escape key behavior so the dialog is not closed by accident',
        explanation: 'Escape should close a modal dialog. Users expect it.',
      },
    ],
    correctChoiceIds: ['a', 'b', 'c'],
    explanation:
      'An accessible modal moves focus in, keeps it there, closes on Escape, and returns focus to its trigger. The native `<dialog>` element with `showModal()` handles most of this and makes the rest of the page inert.',
    hint: 'Picture using the page with only a keyboard, before, during and after the modal.',
  },
  {
    id: 'fe-design-system-breaking-change',
    topic: 'frontend',
    level: 'staff',
    tags: ['react', 'system-design'],
    prompt:
      'A shared design system is used by 20 apps. The `Button` API must change in a breaking way. What is the best rollout?',
    choices: [
      {
        id: 'a',
        text: 'Ship a major version with a codemod, deprecate the old API, and track adoption',
        explanation:
          'Teams can upgrade on their own schedule, with tooling and visibility.',
      },
      {
        id: 'b',
        text: 'Change it in a minor version so every app picks it up on the next install',
        explanation:
          'Breaking changes in a minor release break apps without warning.',
      },
      {
        id: 'c',
        text: 'Add a separate `Button2` component and keep both APIs supported forever',
        explanation:
          'Two permanent APIs double the maintenance and split the design.',
      },
      {
        id: 'd',
        text: 'Ask every team to pin the old version until they have time to migrate',
        explanation:
          'Without a deadline or tooling, pins last indefinitely and freeze teams out of future fixes.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Semver tells consumers a break is coming. A codemod makes the change cheap, a deprecation window with runtime or lint warnings gives teams time, and adoption tracking tells you when the old path can be removed.',
    hint: 'Think about the cost for 20 teams, and how you will know when everyone has moved.',
  },
  {
    id: 'fe-bundle-budget',
    topic: 'frontend',
    level: 'staff',
    tags: ['browser-performance'],
    prompt:
      'The main JavaScript bundle grew 40% in one quarter as teams added features. What best stops this from happening again?',
    choices: [
      {
        id: 'a',
        text: 'Per-route size budgets checked in CI, each with an owner',
        explanation: 'The check runs on every change, before regressions ship.',
      },
      {
        id: 'b',
        text: 'A quarterly cleanup sprint to remove unused code and dependencies',
        explanation:
          'That fixes growth after users have already felt it, and it keeps coming back.',
      },
      {
        id: 'c',
        text: 'Turn on more aggressive minification and tree shaking in the build',
        explanation: 'A one-time gain that does nothing about future growth.',
      },
      {
        id: 'd',
        text: 'Ask code reviewers to flag large new imports in every pull request',
        explanation:
          'Manual review misses most size changes, which come from transitive dependencies.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Growth comes from many small changes, so the guard has to be automatic and run on every change. Budgets per route or entry point, enforced in CI and reported on pull requests, make the cost visible to the author while it is cheap to fix.',
    hint: 'Where in the workflow do you catch a regression while it is still cheap to fix?',
  },
  {
    id: 'fe-server-state-cache',
    topic: 'frontend',
    level: 'staff',
    tags: ['react', 'system-design'],
    prompt:
      'A large React app keeps all API data in a global store, refetched by hand. Teams keep shipping stale-data bugs. What would you change?',
    choices: [
      {
        id: 'a',
        text: 'Move server data into a query cache with keys and invalidation',
        explanation:
          'Server data gets caching, refetching and invalidation in one place, and the global store keeps only client state.',
      },
      {
        id: 'b',
        text: 'Refetch all API data on every navigation so it is never stale',
        explanation: 'That trades stale bugs for slow pages and heavy load.',
      },
      {
        id: 'c',
        text: 'Add more actions and selectors to the global store to keep it in sync',
        explanation: 'More hand-written sync code makes the problem worse.',
      },
      {
        id: 'd',
        text: 'Move API data into each component’s local state, fetched on mount',
        explanation:
          'Then the same data is fetched and stored many times and drifts apart.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'Server data is a cache of something the app does not own, so it needs staleness, deduping, refetching and invalidation. Libraries such as TanStack Query handle that by key. Client-only state, such as open panels or drafts, stays in local or global state.',
    hint: 'Is data fetched from an API really the app’s own state?',
  },
  {
    id: 'fe-ts-monorepo-typecheck',
    topic: 'frontend',
    level: 'staff',
    tags: ['typescript'],
    prompt:
      'A monorepo has 200 TypeScript packages, and a full typecheck in CI takes 25 minutes. What helps most?',
    choices: [
      {
        id: 'a',
        text: 'Project references with incremental builds, checking only affected packages',
        explanation: 'Unchanged packages reuse their declaration output.',
      },
      {
        id: 'b',
        text: 'Turn off `strict` mode in the shared base tsconfig for every package',
        explanation: 'That weakens type safety and barely changes check time.',
      },
      {
        id: 'c',
        text: 'Set `skipLibCheck: false` so library types are checked once up front',
        explanation:
          'That checks more declaration files, which makes it slower.',
      },
      {
        id: 'd',
        text: 'Replace `tsc` in CI with a faster transpiler such as esbuild or swc',
        explanation: 'Fast, but they strip types without typechecking at all.',
      },
    ],
    correctChoiceIds: ['a'],
    explanation:
      'With project references each package builds its own `.d.ts` output, and `tsc --build` skips packages whose inputs have not changed. Combined with affected-package detection in CI, most changes check a handful of packages instead of 200.',
    hint: 'Most changes touch only a few packages. How can the rest be skipped?',
  },
]);
