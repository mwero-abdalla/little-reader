import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable } from 'react-native';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

export function TeacherReviewQueueScreen() {
  // In a real app, we would query the AudioRecording table for pending records
  // For the MVP, we'll just show an empty or mock state
  const [recordings, setRecordings] = useState<any[]>([]);

  function renderRecording({ item }: { item: any }) {
    return (
      <View style={styles.card}>
        <Text style={styles.name}>{item.kidName} - {item.exerciseName}</Text>
        <View style={styles.actions}>
          <Pressable style={styles.playBtn}>
            <Text style={styles.btnText}>▶️ Play</Text>
          </Pressable>
          <Pressable style={styles.approveBtn}>
            <Text style={styles.btnText}>✅ Approve</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Review Queue</Text>
        <Text style={styles.subtitle}>Listen to and approve student speaking exercises</Text>
      </View>
      
      {recordings.length > 0 ? (
        <FlatList
          data={recordings}
          keyExtractor={(r, i) => String(i)}
          renderItem={renderRecording}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyEmoji}>🎧</Text>
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptyText}>No pending audio recordings to review.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '900', color: appTheme.text },
  subtitle: { fontSize: 16, color: appTheme.textMuted },
  list: { paddingBottom: 40 },
  card: { backgroundColor: '#FFF', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12 },
  name: { fontSize: 16, fontWeight: '800', marginBottom: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  playBtn: { flex: 1, backgroundColor: '#EEF2FF', padding: 12, borderRadius: 12, alignItems: 'center' },
  approveBtn: { flex: 1, backgroundColor: '#F0FDF4', padding: 12, borderRadius: 12, alignItems: 'center' },
  btnText: { fontWeight: '700' },
  emptyCard: { alignItems: 'center', backgroundColor: '#F8FAFC', padding: 32, borderRadius: 24, borderWidth: 1, borderColor: '#E2E8F0', marginTop: 20 },
  emptyEmoji: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: appTheme.text, marginBottom: 8 },
  emptyText: { fontSize: 15, color: appTheme.textMuted, textAlign: 'center' },
});
