import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/features/auth/context/AuthContext';
import { AppNavigator } from '@/app/AppNavigator';
import { ProfileProvider } from '@/features/profiles/context/ProfileContext';
import { initDB } from '@/shared/storage/db';
import { runMigrations } from '@/shared/storage/migration';
import { startSyncLoop } from '@/shared/services/SyncService';
import { LoadingView } from '@/shared/components/LoadingView';

export default function App() {
  const [isReady, setIsReady] = React.useState(false);

  React.useEffect(() => {
    async function prepare() {
      try {
        await initDB();
        await runMigrations();
        startSyncLoop();
      } catch (e) {
        console.error('Failed to initialize database', e);
      } finally {
        setIsReady(true);
      }
    }
    prepare();
  }, []);

  if (!isReady) {
    return <LoadingView />;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ProfileProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </ProfileProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
