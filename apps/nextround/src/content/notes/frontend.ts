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
]);
