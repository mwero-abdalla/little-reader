import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { level1PhonicsUnits } from '@/features/curriculum/data/level1_phonics';
import { level2PhonicsUnits } from '@/features/curriculum/data/level2_phonics';
import { markUnitCompleted } from '@/features/curriculum/services/curriculumStorage';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { playAudio, stopAudio } from '@/shared/utils/audio';

export function PhonicsLessonScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { activeProfile } = useProfile();
  
  const unitId = route.params?.unitId;
  const unit = [...level1PhonicsUnits, ...level2PhonicsUnits].find(u => u.id === unitId);

  const [cards, setCards] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [wrongTap, setWrongTap] = useState<string | null>(null);

  useEffect(() => {
    if (!unit) return;

    // Build randomized cards: target letter + distractors
    const payload = unit.payload as any;
    const allOptions = [payload.letter, ...(payload.distractors || [])];
    // Simple shuffle
    const shuffled = allOptions.sort(() => Math.random() - 0.5);
    setCards(shuffled);

    // Play initial audio prompt
    playAudio(payload.audioPrompt, { interrupt: true });

    return () => {
      stopAudio();
    };
  }, [unit]);

  if (!unit || !activeProfile) {
    return (
      <Screen>
        <Text>Lesson not found.</Text>
      </Screen>
    );
  }

  const payload = unit.payload as any;

  async function handleTapCard(letter: string) {
    if (isSuccess) return;

    if (letter === payload.letter) {
      // Correct!
      setIsSuccess(true);
      setWrongTap(null);
      playAudio(payload.successAudio, { interrupt: true });
      if (unit) {
        await markUnitCompleted(activeProfile!.id, 'reading', unit.id);
      }
    } else {
      // Wrong
      setWrongTap(letter);
      playAudio('Try again. ' + payload.audioPrompt, { interrupt: true });
    }
  }

  function handleNext() {
    navigation.goBack();
  }

  function handleReplayPrompt() {
    if (!isSuccess) {
      playAudio(payload.audioPrompt, { interrupt: true });
    } else {
      playAudio(payload.successAudio, { interrupt: true });
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title}>{unit.title}</Text>
      </View>

      <View style={styles.instructionArea}>
        <Pressable onPress={handleReplayPrompt} style={styles.audioBtn}>
          <Text style={styles.audioEmoji}>🔊</Text>
        </Pressable>
        <Text style={styles.instructionText}>
          {isSuccess ? 'Great job!' : 'Listen and tap the right letter.'}
        </Text>
      </View>

      <View style={styles.cardsGrid}>
        {cards.map((letter) => {
          const isCorrectAndFound = isSuccess && letter === payload.letter;
          const isWrong = wrongTap === letter;

          return (
            <Pressable
              key={letter}
              style={[
                styles.card,
                isCorrectAndFound && styles.cardSuccess,
                isWrong && styles.cardWrong,
              ]}
              onPress={() => handleTapCard(letter)}
            >
              {isCorrectAndFound && <Text style={styles.cardEmoji}>{payload.emoji}</Text>}
              <Text style={[
                styles.cardLetter,
                isCorrectAndFound && styles.cardLetterSuccess,
              ]}>
                {letter.toUpperCase()}
              </Text>
              <Text style={styles.cardLetterLower}>
                {letter.toLowerCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {isSuccess && (
        <View style={styles.overlay}>
          <View style={styles.successCard}>
             <Text style={styles.celebrationText}>🎉 FABULOUS!</Text>
             <View style={styles.xpBadge}>
                <Text style={styles.xpBadgeText}>+50 XP</Text>
             </View>
             <Text style={styles.successSubtext}>You are becoming a master reader!</Text>
             <PrimaryButton label="Continue" onPress={handleNext} />
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
    marginLeft: -8,
  },
  backBtnText: {
    fontSize: 24,
    color: appTheme.primary,
    fontWeight: '800',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: appTheme.text,
  },
  instructionArea: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FBFF',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    marginVertical: 20,
  },
  audioBtn: {
    backgroundColor: '#FFF',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#D8E7F5',
  },
  audioEmoji: {
    fontSize: 24,
  },
  instructionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'center',
  },
  card: {
    width: '45%',
    aspectRatio: 1,
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: appTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },
  cardSuccess: {
    backgroundColor: '#F4FFF6',
    borderColor: '#2A7A3F',
  },
  cardWrong: {
    backgroundColor: '#FFF4F4',
    borderColor: appTheme.danger,
    opacity: 0.7,
  },
  cardEmoji: {
    fontSize: 32,
    position: 'absolute',
    top: 10,
  },
  cardLetter: {
    fontSize: 64,
    fontWeight: '900',
    color: appTheme.text,
  },
  cardLetterSuccess: {
    color: '#2A7A3F',
  },
  cardLetterLower: {
    fontSize: 28,
    fontWeight: '700',
    color: appTheme.textMuted,
    position: 'absolute',
    bottom: 12,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  successCard: {
    backgroundColor: '#FFF',
    width: '100%',
    padding: 32,
    borderRadius: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  celebrationText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1E293B',
    marginBottom: 12,
  },
  xpBadge: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 20,
  },
  xpBadgeText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '900',
  },
  successSubtext: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
});
