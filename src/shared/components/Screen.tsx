import React, { PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { appTheme } from '@/shared/constants/theme';
import { SyncStatus, subscribeToSyncStatus, syncOutboxWithServer } from '@/shared/services/SyncService';

interface ScreenProps extends PropsWithChildren {
  scroll?: boolean;
}

export function Screen({ children, scroll = false }: ScreenProps) {
  const [syncStatus, setSyncStatus] = React.useState<SyncStatus | null>(null);

  React.useEffect(() => {
    const unsubscribe = subscribeToSyncStatus(setSyncStatus);
    return () => { unsubscribe(); };
  }, []);

  const content = scroll ? (
    <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView>
  ) : (
    <View style={styles.content}>{children}</View>
  );

  const renderSyncIcon = () => {
    if (!syncStatus) return null;
    
    let color = '#94A3B8'; // Idle
    if (syncStatus.isSyncing) color = '#6366F1'; // Syncing
    else if (syncStatus.lastError) color = '#EF4444'; // Error
    else if (syncStatus.pendingCount > 0) color = '#F59E0B'; // Pending

    return (
      <Pressable 
        onPress={() => syncOutboxWithServer()} 
        style={styles.syncIcon}
      >
        <Text style={{ fontSize: 18, color }}>
          {syncStatus.isSyncing ? '🔄' : syncStatus.pendingCount > 0 ? '⏳' : '☁️'}
        </Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.statusBar}>
        {renderSyncIcon()}
      </View>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: undefined })}
        style={styles.keyboard}
      >
        {content}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.background,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  statusBar: {
    height: 30,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  syncIcon: {
    padding: 4,
  },
});
