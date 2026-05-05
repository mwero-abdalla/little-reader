import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

/**
 * Placeholder root screen for Teacher accounts.
 * Will be replaced with the full TeacherNavigator (Classes / Students / Progress tabs).
 */
export function TeacherRootScreen() {
  const { account, logout } = useAuthContext();

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.emoji}>🧑‍🏫</Text>
        <Text style={styles.title}>Teacher Dashboard</Text>
        <Text style={styles.subtitle}>
          Welcome, {account?.name ?? 'Teacher'}!
        </Text>
        <TouchableOpacity style={styles.logoutButton} onPress={logout}>
          <Text style={styles.logoutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Coming soon</Text>
        <Text style={styles.body}>
          • My Classes — create classes and add students{'\n'}
          • Assign stories to a class or individual student{'\n'}
          • View student progress and practice scores{'\n'}
          • Search students by UID
        </Text>
      </View>

      <View style={styles.uidCard}>
        <Text style={styles.uidLabel}>Your teacher UID</Text>
        <Text style={styles.uid}>{account?.id ?? '—'}</Text>
        <Text style={styles.uidHint}>
          Share this UID with your school admin so they can link you to a school.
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
  logoutButton: {
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFE5E5',
    borderRadius: 12,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#FFD1D1',
  },
  logoutButtonText: {
    color: '#D32F2F',
    fontWeight: '800',
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
