import { defineNotes } from '../define';

export const frontendNotes = defineNotes([
  {
    tag: 'javascript',
    title: 'Scope, closures and the event loop',
    body: [
      {
        type: 'p',
        text: 'A function remembers the variables that were in scope where it was written, not where it is called. That remembered scope is a closure, and it is how callbacks, event handlers and module-private state keep their data.',
      },
      {
        type: 'p',
        text: '`let` and `const` are block-scoped: every loop iteration gets a fresh binding. `var` is function-scoped, so every callback created in a `var` loop shares one variable and sees its final value.',
      },
      {
        type: 'code',
        code: 'for (let i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i)); // 0, 1, 2\n}',
      },
      {
        type: 'p',
        text: 'JavaScript runs one task at a time. When the call stack empties, the engine first drains every queued microtask (promise callbacks), then takes the next macrotask (timers, I/O, events). That is why a resolved promise logs before a zero-delay `setTimeout`.',
      },
    ],
    keyPoints: [
      'A closure keeps the variables from where the function was defined.',
      '`let`/`const` create a new binding per loop iteration; `var` does not.',
      'Microtasks (promises) run before the next macrotask (timers, events).',
      'Long synchronous work blocks rendering and input until it finishes.',
    ],
    relatedItemIds: ['fe-var-loop-timeout', 'fe-card-event-delegation'],
  },
  {
    tag: 'react',
    title: 'Rendering, state and effects in React',
    body: [
      {
        type: 'p',
        text: 'A component is a function of its props and state. React calls it to get a description of the UI, compares that with the previous one, and applies only the differences. Rendering should be pure: same inputs, same output, no side effects.',
      },
      {
        type: 'p',
        text: 'State updates are scheduled, not applied on the spot. Several updates in one event are batched into a single render, and code after `setState` still sees the old value. Use the updater form, `setCount((c) => c + 1)`, when the next value depends on the previous one.',
      },
      {
        type: 'p',
        text: 'Effects synchronize a component with something outside React: a subscription, a timer, a network request. The cleanup function runs before the effect runs again and when the component unmounts, so anything the effect starts should be stopped there.',
      },
      {
        type: 'code',
        code: 'useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, [tick]);',
      },
    ],
    keyPoints: [
      'Render is a pure calculation; side effects belong in effects or event handlers.',
      'State updates are batched; use the updater form to build on the latest value.',
      'An effect re-runs when a dependency changes; its cleanup runs first.',
      'Keys tell React which list items are the same between renders.',
    ],
    relatedItemIds: ['fe-card-use-effect-cleanup'],
  },
  {
    tag: 'typescript',
    title: 'TypeScript: types that help, at compile time only',
    body: [
      {
        type: 'p',
        text: 'TypeScript checks your code before it runs and then erases every type. Nothing about `User` or `string | null` exists at runtime, so types describe what you believe about data; they do not check it.',
      },
      {
        type: 'p',
        text: "Inference does most of the work. `const` values get literal types (`'idle'`), `let` values widen to `string`. Unions of literals plus narrowing (`if`, `switch`, `in`, `typeof`) let the compiler track which case you are in, and `never` catches the cases you forgot.",
      },
      {
        type: 'code',
        code: "type State =\n  | { status: 'idle' }\n  | { status: 'error'; message: string };\n\nfunction label(s: State) {\n  if (s.status === 'error') return s.message; // narrowed\n  return 'Ready';\n}",
      },
      {
        type: 'p',
        text: 'At the edges of your program, such as API responses, storage and user input, data is really `unknown`. Validate it once with a schema and derive the type from the schema, so the type and the check cannot drift apart.',
      },
    ],
    keyPoints: [
      'Types are erased at runtime; `as` casts check nothing.',
      'Prefer `unknown` to `any` for data you have not checked yet.',
      'Discriminated unions plus narrowing model states precisely; `never` makes switches exhaustive.',
      'Generics with constraints (`T extends …`) keep the caller’s exact type.',
      '`satisfies` checks a value against a type without widening it.',
    ],
    relatedItemIds: [
      'fe-ts-const-literal',
      'fe-ts-unknown-vs-any',
      'fe-ts-exhaustive-never',
      'fe-ts-runtime-boundary',
      'fe-card-ts-type-vs-interface',
      'fe-card-ts-generic-constraint',
      'fe-card-ts-satisfies',
      'fe-card-ts-branded-ids',
    ],
  },
  {
    tag: 'html',
    title: 'HTML: structure first',
    body: [
      {
        type: 'p',
        text: 'HTML describes what each part of a page is, and browsers, search engines and assistive technology all read that description. Native elements come with behavior built in: a `<button>` is focusable and responds to Enter and Space, a `<label>` focuses its input when clicked, and a `<form>` submits on Enter.',
      },
      {
        type: 'p',
        text: 'Reach for the element that already does what you need before adding JavaScript and ARIA to a `<div>`. Rebuilding native behavior by hand is more code and is usually less accessible.',
      },
    ],
    keyPoints: [
      'Choose elements for meaning, then style them with CSS.',
      'Native controls bring focus, keyboard support and roles for free.',
      'Every input needs a label; placeholders are not labels.',
      'Use links to navigate and buttons to perform actions.',
    ],
    relatedItemIds: ['fe-landmark-elements', 'fe-card-button-vs-div'],
  },
  {
    tag: 'semantic-html',
    title: 'Semantic elements and landmarks',
    body: [
      {
        type: 'p',
        text: 'Semantic elements name the role of a region: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`, `<article>` and `<section>` (when it has a heading). Screen readers expose many of them as landmarks, so users can jump straight to navigation or the main content.',
      },
      {
        type: 'p',
        text: 'Headings form the page outline. Use one `<h1>` for the page topic and do not skip levels to get a smaller font; styling is CSS’s job. A logical heading order is one of the most common ways screen reader users move around a page.',
      },
    ],
    keyPoints: [
      '`<main>`, `<nav>`, `<header>` and `<footer>` become landmarks.',
      '`<div>` and `<span>` have no meaning of their own.',
      'Keep heading levels in order; style them with CSS.',
      'Use one `<main>` per page.',
    ],
    relatedItemIds: ['fe-landmark-elements'],
  },
  {
    tag: 'css',
    title: 'The box model and layout',
    body: [
      {
        type: 'p',
        text: 'Every element is a box: content, padding, border and margin. With the default `box-sizing: content-box`, `width` sets only the content, and padding and border are added on top. Most projects set `box-sizing: border-box` everywhere, so `width` means the visible box.',
      },
      {
        type: 'p',
        text: 'Pick the layout tool by the shape of the problem. Flexbox arranges items along one axis and sizes them from their content. Grid places items on rows and columns together. Positioning (`absolute`, `fixed`, `sticky`) takes items out of normal flow for overlays and pinned headers.',
      },
      {
        type: 'code',
        code: '*, *::before, *::after {\n  box-sizing: border-box;\n}',
      },
    ],
    keyPoints: [
      '`border-box` makes `width` include padding and border.',
      'Flexbox for one dimension, grid for two.',
      'Vertical margins between blocks collapse; padding never does.',
      'Prefer relative units (`rem`, `%`, `fr`) so layouts adapt.',
    ],
    relatedItemIds: [
      'fe-box-sizing-width',
      'fe-card-flex-vs-grid',
      'fe-specificity-highest',
    ],
  },
  {
    tag: 'css-specificity',
    title: 'How CSS decides which rule wins',
    body: [
      {
        type: 'p',
        text: 'When several rules set the same property on an element, the browser compares them in order: origin and `!important`, then cascade layers, then specificity, then source order (later wins).',
      },
      {
        type: 'p',
        text: 'Specificity is three numbers, compared left to right: IDs, then classes, attributes and pseudo-classes, then elements and pseudo-elements. One ID beats any number of classes. `:where()` adds nothing, while `:is()` and `:not()` take the specificity of their most specific argument.',
      },
      {
        type: 'code',
        code: '#menu a        /* (1, 0, 1) */\n.nav .link      /* (0, 2, 0) */\nnav ul li a     /* (0, 0, 4) */',
      },
    ],
    keyPoints: [
      'Compare IDs first, then classes and pseudo-classes, then elements.',
      'Source order only breaks ties between equal specificity.',
      'Keep selectors flat (single classes) so overrides stay easy.',
      'Reaching for `!important` usually means specificity got out of hand.',
    ],
    relatedItemIds: ['fe-specificity-highest'],
  },
  {
    tag: 'browser-performance',
    title: 'Rendering performance in the browser',
    body: [
      {
        type: 'p',
        text: 'Each frame, the browser may run JavaScript, recalculate styles, compute layout, paint pixels and composite layers. At 60 frames per second, all of that has about 16 ms. Long JavaScript tasks block input, and work that forces layout repeatedly makes scrolling and animation stutter.',
      },
      {
        type: 'list',
        items: [
          'Batch DOM reads before writes, so layout runs once instead of in every loop iteration.',
          'Animate `transform` and `opacity`; they skip layout and paint.',
          'Split large bundles by route and lazy-load what is below the fold.',
          'Avoid needless React renders: stable props, memoization where it is measured to help, and virtualized long lists.',
        ],
      },
      {
        type: 'p',
        text: 'Measure from real users with Core Web Vitals: LCP for loading, INP for responsiveness and CLS for visual stability. Use lab tools to find the cause, and budgets in CI to keep regressions out.',
      },
    ],
    keyPoints: [
      'A frame has about 16 ms; long tasks cause jank.',
      'Interleaving geometry reads and style writes causes layout thrashing.',
      '`transform` and `opacity` are the cheapest properties to animate.',
      'Track LCP, INP and CLS from real users, and enforce budgets.',
    ],
    relatedItemIds: [
      'fe-layout-thrashing',
      'fe-memo-inline-callback',
      'fe-rendering-strategy',
      'fe-card-render-pipeline',
      'fe-card-web-vitals',
      'fe-card-performance-budget',
    ],
  },
  {
    tag: 'accessibility',
    title: 'Building accessible interfaces',
    body: [
      {
        type: 'p',
        text: 'Accessible interfaces work for people using keyboards, screen readers, zoom, voice control or switch devices. Most of it comes from good HTML: real buttons and links, labeled form fields, headings in order and sufficient color contrast.',
      },
      {
        type: 'p',
        text: 'ARIA fills gaps HTML cannot cover, such as `aria-expanded` on a disclosure button or `aria-live` for status messages. The first rule of ARIA is to not use it when a native element works, because a wrong role is worse than none.',
      },
      {
        type: 'list',
        items: [
          'Everything clickable must be reachable and usable with the keyboard, with a visible focus style.',
          'Dialogs move focus in, keep it there, and return it when they close.',
          'Announce dynamic changes with a live region that is already on the page.',
          'Test with a keyboard and a screen reader, not only automated scanners.',
        ],
      },
    ],
    keyPoints: [
      'Native HTML gives roles, focus and keyboard behavior for free.',
      'Do not use ARIA when a native element will do.',
      'Manage focus for dialogs, menus and route changes.',
      'Automated checks catch only part of the issues; test by hand too.',
    ],
    relatedItemIds: [
      'fe-landmark-elements',
      'fe-live-region-toast',
      'fe-accessibility-at-scale',
      'fe-card-button-vs-div',
    ],
  },
]);
