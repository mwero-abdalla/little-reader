import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

/**
 * Placeholder root screen for NGO accounts.
 * Will be replaced with the full NgoNavigator (Schools / Teachers / Kids / Reports tabs).
 */
export function NgoRootScreen() {
  const { account } = useAuthContext();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🌍</Text>
        <Text style={styles.title}>NGO Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome, {account?.name ?? 'NGO'}!
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Coming soon</Text>
        <Text style={styles.body}>
          • Schools — manage partner schools by UID{'\n'}
          • Teachers — link independent teachers{'\n'}
          • Kids — directly sponsor individual children{'\n'}
          • Reports — aggregate literacy metrics across all managed entities
        </Text>
      </View>

      <View style={styles.uidCard}>
        <Text style={styles.uidLabel}>Your NGO UID</Text>
        <Text style={styles.uid}>{account?.id ?? '—'}</Text>
        <Text style={styles.uidHint}>
          Schools and teachers use this UID to link their data to your organisation.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 8, paddingTop: 8, marginBottom: 4 },
  emoji: { fontSize: 40 },
  title: { fontSize: 30, fontWeight: '900', color: appTheme.text },
  subtitle: { fontSize: 16, lineHeight: 24, color: appTheme.textMuted },
  card: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: appTheme.text },
  body: { fontSize: 15, lineHeight: 24, color: appTheme.textMuted },
  uidCard: {
    backgroundColor: '#F7FBFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    gap: 6,
  },
  uidLabel: { fontSize: 12, fontWeight: '700', color: appTheme.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  uid: { fontSize: 18, fontWeight: '900', color: appTheme.text, fontVariant: ['tabular-nums'] },
  uidHint: { fontSize: 13, color: appTheme.textMuted, lineHeight: 18 },
});
