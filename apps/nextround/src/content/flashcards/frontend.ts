import { defineFlashcards } from '../define';

export const frontendFlashcards = defineFlashcards([
  {
    id: 'fe-card-event-delegation',
    topic: 'frontend',
    level: 'beginner',
    tags: ['javascript'],
    front: 'What is event delegation?',
    back: 'Attaching one listener to a common ancestor instead of one per child. Events bubble up, so the handler checks `event.target` to see which child was hit. It also works for children added later.',
  },
  {
    id: 'fe-card-use-effect-cleanup',
    topic: 'frontend',
    level: 'mid',
    tags: ['react'],
    front:
      'When does React run the cleanup function returned from `useEffect`?',
    back: 'Before the effect runs again because a dependency changed, and when the component unmounts. Use it to undo what the effect set up: timers, subscriptions, listeners.',
  },
]);
