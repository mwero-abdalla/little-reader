import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

export function SchoolClassesScreen() {
  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Classes</Text>
        <Text style={styles.subtitle}>View all classes in your school</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.emptyText}>No classes created yet.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', color: appTheme.text },
  subtitle: { fontSize: 16, color: appTheme.textMuted },
  card: { backgroundColor: appTheme.surface, borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: appTheme.border },
  emptyText: { fontSize: 15, color: appTheme.textMuted },
});
