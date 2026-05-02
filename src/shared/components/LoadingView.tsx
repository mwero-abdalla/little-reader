import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { appTheme } from '@/shared/constants/theme';

interface LoadingViewProps {
  message?: string;
}

export function LoadingView({ message = 'Getting Little Reader ready...' }: LoadingViewProps) {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={appTheme.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: appTheme.background,
    paddingHorizontal: 24,
    gap: 16,
  },
  message: {
    fontSize: 16,
    color: appTheme.text,
    textAlign: 'center',
    fontWeight: '600',
  },
});
