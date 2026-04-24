import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppNavigator } from '@/app/AppNavigator';
import { ProfileProvider } from '@/features/profiles/context/ProfileContext';

export default function App() {
  return (
    <SafeAreaProvider>
      <ProfileProvider>
        <StatusBar style="dark" />
        <AppNavigator />
      </ProfileProvider>
    </SafeAreaProvider>
  );
}
