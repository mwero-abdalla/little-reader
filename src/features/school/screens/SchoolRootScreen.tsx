import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

/**
 * Placeholder root screen for School accounts.
 * Will be replaced with the full SchoolNavigator (Teachers / Classes / Students / Reports tabs).
 */
export function SchoolRootScreen() {
  const { account } = useAuthContext();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🏫</Text>
        <Text style={styles.title}>School Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome, {account?.name ?? 'School'}!
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Coming soon</Text>
        <Text style={styles.body}>
          • Teachers — invite and manage teaching staff{'\n'}
          • Classes — oversee all classes across teachers{'\n'}
          • Students — full student registry, searchable by UID{'\n'}
          • Reports — aggregate reading & practice progress
        </Text>
      </View>

      <View style={styles.uidCard}>
        <Text style={styles.uidLabel}>Your school UID</Text>
        <Text style={styles.uid}>{account?.id ?? '—'}</Text>
        <Text style={styles.uidHint}>
          Share this UID with your NGO or government body for reporting.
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
