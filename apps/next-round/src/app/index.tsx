import { Redirect } from 'expo-router';

import { useProgress } from '@/lib/progress/use-progress';

export default function Index() {
  const hydrated = useProgress((s) => s.hydrated);
  const onboarded = useProgress((s) => s.prefs.onboarded);

  // Wait for saved progress so screens start from the user's prefs.
  if (!hydrated) return null;

  return <Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />;
}
