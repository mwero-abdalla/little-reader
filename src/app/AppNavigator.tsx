import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { ParentLoginScreen } from '@/features/auth/screens/ParentLoginScreen';
import { ParentSignupScreen } from '@/features/auth/screens/ParentSignupScreen';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { CreateProfileScreen } from '@/features/profiles/screens/CreateProfileScreen';
import { ProfileSelectionScreen } from '@/features/profiles/screens/ProfileSelectionScreen';
import { PracticeScreen } from '@/features/practice/screens/PracticeScreen';
import { ProgressScreen } from '@/features/progress/screens/ProgressScreen';
import { LibraryScreen } from '@/features/stories/screens/LibraryScreen';
import { ReadingScreen } from '@/features/stories/screens/ReadingScreen';
import { LoadingView } from '@/shared/components/LoadingView';
import { appTheme } from '@/shared/constants/theme';
import { Story } from '@/shared/types/models';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs({
  onOpenStory,
}: {
  onOpenStory: (story: Story) => void;
}) {
  const { activeProfile, clearActiveProfile } = useProfile();
  const insets = useSafeAreaInsets();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.background },
        headerTitleStyle: { fontWeight: '800', color: appTheme.text },
        tabBarStyle: {
          backgroundColor: '#FFF3EA',
          borderTopColor: appTheme.border,
          height: 72,
          paddingBottom: 10 + insets.bottom,
          paddingTop: 10,
        },
        headerRight: () => (
          <Pressable onPress={clearActiveProfile} style={styles.switchButton}>
            <Text style={styles.switchText}>{activeProfile?.avatar ?? '⭐'} Switch</Text>
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen name="Library" options={{ title: 'Library' }}>
        {() => <LibraryScreen onOpenStory={onOpenStory} />}
      </Tabs.Screen>
      <Tabs.Screen name="Practice" component={PracticeScreen} />
      <Tabs.Screen name="Progress" component={ProgressScreen} />
    </Tabs.Navigator>
  );
}

function RootFlow() {
  const { profiles, activeProfile } = useProfile();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  useEffect(() => {
    setSelectedStory(null);
  }, [activeProfile?.id]);

  if (!profiles.length) {
    return <CreateProfileScreen />;
  }

  if (!activeProfile) {
    return <ProfileSelectionScreen />;
  }

  if (selectedStory) {
    return <ReadingScreen story={selectedStory} onBack={() => setSelectedStory(null)} />;
  }

  return <MainTabs onOpenStory={setSelectedStory} />;
}

export function AppNavigator() {
  const { isHydrating: isAuthHydrating, parentAccount, isLoggedIn } = useAuthContext();
  const { isHydrating: isProfileHydrating } = useProfile();

  if (isAuthHydrating || isProfileHydrating) {
    return <LoadingView />;
  }

  // No parent account exists - show signup
  if (!parentAccount) {
    return (
      <NavigationContainer
        theme={{
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: appTheme.background,
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="ParentSignup" component={ParentSignupScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Parent account exists but not logged in - show login
  if (!isLoggedIn) {
    return (
      <NavigationContainer
        theme={{
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: appTheme.background,
          },
        }}
      >
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="ParentLogin" component={ParentLoginScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  // Parent is logged in - show app
  return (
    <NavigationContainer
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: appTheme.background,
          card: appTheme.background,
          text: appTheme.text,
          border: appTheme.border,
          primary: appTheme.primary,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Root" component={RootFlow} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  switchButton: {
    backgroundColor: '#FFF3EA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: appTheme.border,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '800',
    color: appTheme.text,
  },
});
