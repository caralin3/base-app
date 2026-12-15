import { useAuth } from '@base-app/core';
import { Button, Item, ItemsContainer, Screen, View } from '@base-app/ui';
import { useRouter } from 'expo-router';

import { Env } from '@/lib';

export default function Profile() {
  const router = useRouter();
  const signOut = useAuth((s) => s.signOut);
  const user = useAuth((s) => s.user);

  return (
    <Screen
      headerProps={{
        title: 'Profile Settings',
        showBackButton: false,
      }}
    >
      <View className="flex-1">
        <ItemsContainer title="About">
          {!!user && (
            <Item
              icon={{ name: 'envelope', type: 'community' }}
              text="Email"
              value={user.email ?? 'No email'}
            />
          )}
          <Item
            text="App Version"
            icon={{ name: 'iphone' }}
            value={Env.VERSION}
          />
        </ItemsContainer>

        <ItemsContainer title="Preferences">
          <Item
            text="Streaming services"
            icon={{ name: 'play.circle' }}
            onPress={() => router.navigate('/(app)/profile/providers')}
          />
        </ItemsContainer>

        {Env.APP_ENV === 'development' && (
          <ItemsContainer title="Development">
            <Item
              text="Style"
              icon={{ name: 'paintbrush' }}
              onPress={() => router.navigate('/(app)/profile/style')}
            />
          </ItemsContainer>
        )}

        <View className="px-4 pt-8">
          <Button
            label="Logout"
            variant="outline"
            onPress={signOut}
            textClassName="text-white"
          />
        </View>
      </View>
    </Screen>
  );
}
