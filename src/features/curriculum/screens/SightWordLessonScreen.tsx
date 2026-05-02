import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { level3SightWordUnits } from '@/features/curriculum/data/level3_sight_words';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { markUnitCompleted } from '@/features/curriculum/services/curriculumStorage';
import { playAudio } from '@/shared/utils/audio';

export function SightWordLessonScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { activeProfile } = useProfile();
  const unitId = route.params?.unitId;
  const unit = level3SightWordUnits.find(u => u.id === unitId);

  const [hasPracticed, setHasPracticed] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (unit) {
      const payload = unit.payload as any;
      playAudio(payload.word);
    }
  }, [unit]);

  if (!unit) {
    return (
      <Screen>
        <Text>Lesson not found.</Text>
      </Screen>
    );
  }

  const payload = unit.payload as any;

  async function handlePractice() {
    setHasPracticed(true);
    playAudio(payload.word);
  }

  async function handleComplete() {
    setIsCompleted(true);
    if (activeProfile) {
      await markUnitCompleted(activeProfile.id, 'reading', unit!.id, 10);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <Text style={styles.instruction}>Look and say:</Text>
        <View style={styles.card}>
          <Text style={styles.word}>{payload.word}</Text>
        </View>

        {!hasPracticed ? (
          <PrimaryButton label="Hear it" onPress={handlePractice} />
        ) : !isCompleted ? (
          <View style={styles.actions}>
            <PrimaryButton label="I know it!" onPress={handleComplete} />
            <PrimaryButton label="Hear again" tone="ghost" onPress={() => playAudio(payload.word)} />
          </View>
        ) : (
          <View style={styles.doneContainer}>
            <Text style={styles.doneText}>🎉 Great job!</Text>
            <PrimaryButton label="Back to Curriculum" onPress={() => navigation.goBack()} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingVertical: 12 },
  backBtn: { padding: 8, marginLeft: -8 },
  backBtnText: { fontSize: 20, color: appTheme.primary, fontWeight: '800' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 32 },
  instruction: { fontSize: 24, fontWeight: '800', color: appTheme.text },
  card: { backgroundColor: '#FFF7F2', padding: 40, borderRadius: 24, borderWidth: 2, borderColor: '#F7E9DE', minWidth: 240, alignItems: 'center' },
  word: { fontSize: 64, fontWeight: '900', color: appTheme.text },
  actions: { gap: 12, width: '100%', alignItems: 'center' },
  doneContainer: { gap: 16, alignItems: 'center' },
  doneText: { fontSize: 24, fontWeight: '900', color: '#2A7A3F' },
});
