import React, { useMemo, useState, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { completeExercise } from '@/features/progress/services/progressStorage';
import {
  ExerciseCompletionResult,
  ExerciseQuizCard,
} from '@/features/practice/components/ExerciseQuizCard';
import { ExerciseSpeakingCard } from '@/features/practice/components/ExerciseSpeakingCard';
import { usePractice } from '@/features/practice/hooks/usePractice';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useStories } from '@/features/stories/hooks/useStories';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Exercise, PracticeDifficulty, Story, KidLevelState } from '@/shared/types/models';
import { getKidLevelState } from '@/features/curriculum/services/curriculumStorage';
import { level1PhonicsUnits } from '@/features/curriculum/data/level1_phonics';
import { level2PhonicsUnits } from '@/features/curriculum/data/level2_phonics';
import { level3SightWordUnits } from '@/features/curriculum/data/level3_sight_words';
import { demoStories } from '@/features/curriculum/data/stories';

interface SessionScore {
  attempts: number;
  usedHint: boolean;
  elapsedMs: number;
  correct: boolean;
}

export function PracticeScreen() {
  const { activeProfile, activeTheme } = useProfile();
  const { stories } = useStories(activeProfile);
  const { ensureExercises, loadStoryExercises, difficulty, updateDifficulty } = usePractice(activeProfile);
  const navigation = useNavigation<any>();

  const [levelState, setLevelState] = useState<KidLevelState | null>(null);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [storyExercises, setStoryExercises] = useState<Exercise[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [sessionScores, setSessionScores] = useState<Record<string, SessionScore>>({});
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);

  useEffect(() => {
    async function loadState() {
      if (!activeProfile) return;
      const state = await getKidLevelState(activeProfile.id, 'reading');
      setLevelState(state);
    }
    // Refresh when screen focuses
    const unsubscribe = navigation.addListener('focus', loadState);
    loadState();
    return unsubscribe;
  }, [activeProfile, navigation]);

  const featuredStory = useMemo(() => {
    if (!stories.length) {
      return null;
    }
    return stories[0];
  }, [stories]);

  async function handlePreparePractice(story: Story) {
    await ensureExercises(story);
    const nextExercises = await loadStoryExercises(story.id);
    setSelectedStory(story);
    setStoryExercises(nextExercises);
    setCompletedIds([]);
    setSessionScores({});
    setSessionStartedAt(Date.now());
  }

  async function handleCompleteExercise(
    exercise: Exercise,
    completionResult: ExerciseCompletionResult,
  ) {
    if (!activeProfile) {
      return;
    }

    setSessionScores((currentScores) => ({
      ...currentScores,
      [exercise.id]: {
        attempts: completionResult.attempts,
        usedHint: completionResult.usedHint,
        elapsedMs: completionResult.elapsedMs,
        correct: completionResult.correct,
      },
    }));

    setCompletedIds((currentIds) => {
      if (currentIds.includes(exercise.id)) {
        return currentIds;
      }

      void completeExercise(activeProfile.id, exercise.id);
      return [...currentIds, exercise.id];
    });
  }

  const completedCount = completedIds.length;
  const totalCount = storyExercises.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const hasFinishedSession = totalCount > 0 && completedCount === totalCount;

  const scoreValues = Object.values(sessionScores);
  const totalAttempts = scoreValues.reduce((total, score) => total + score.attempts, 0);
  const averageAttempts = scoreValues.length
    ? (totalAttempts / scoreValues.length).toFixed(1)
    : '0.0';
  const firstTryCorrect = scoreValues.filter((score) => score.attempts === 1).length;
  const accuracy = scoreValues.length
    ? Math.round((firstTryCorrect / scoreValues.length) * 100)
    : 0;
  const hintCount = scoreValues.filter((score) => score.usedHint).length;
  const averageSeconds = scoreValues.length
    ? Math.round(
        scoreValues.reduce((total, score) => total + score.elapsedMs, 0) /
          scoreValues.length /
          1000,
      )
    : 0;
  const sessionMinutes = sessionStartedAt
    ? Math.max(1, Math.round((Date.now() - sessionStartedAt) / 60000))
    : 0;

  const difficultyLabels: Record<PracticeDifficulty, string> = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  };

  useEffect(() => {
    if (!hasFinishedSession || !activeProfile || scoreValues.length === 0) {
      return;
    }

    const nextDifficulty: PracticeDifficulty = (() => {
      if (accuracy >= 85 && averageSeconds <= 10 && hintCount === 0) {
        if (difficulty === 'easy') {
          return 'medium';
        }
        if (difficulty === 'medium') {
          return 'hard';
        }
      }

      if (accuracy < 50 || hintCount >= 2 || Number(averageAttempts) >= 2.5) {
        if (difficulty === 'hard') {
          return 'medium';
        }
        if (difficulty === 'medium') {
          return 'easy';
        }
      }

      return difficulty;
    })();

    if (nextDifficulty !== difficulty) {
      void updateDifficulty(nextDifficulty);
    }
  }, [
    accuracy,
    activeProfile,
    averageAttempts,
    averageSeconds,
    difficulty,
    hasFinishedSession,
    hintCount,
    scoreValues.length,
    updateDifficulty,
  ]);

  return (
    <Screen scroll>
      <View style={styles.headerContainer}>
        {selectedStory ? (
           <Pressable onPress={() => setSelectedStory(null)}>
             <Text style={styles.backButton}>← Back to Curriculum</Text>
           </Pressable>
        ) : (
           <Text style={styles.headerTitle}>Curriculum Hub</Text>
        )}
      </View>

      {!selectedStory && (
        <>
          <View style={[styles.heroCard, { backgroundColor: activeTheme.background }]}>
            <Text style={styles.kicker}>Level {levelState?.currentLevel || 1}</Text>
            <Text style={[styles.title, { color: activeTheme.text }]}>
              {activeProfile ? `${activeProfile.name}'s Learning Path` : 'Learning Path'}
            </Text>
            <Text style={styles.body}>
              Master your letters and sounds before moving on to reading stories!
            </Text>
          </View>

          {/* Level 1: Phonics */}
          <View style={styles.curriculumSection}>
            <Text style={styles.sectionTitle}>Level 1: Phonics</Text>
            <Text style={styles.sectionSubtitle}>Tap a letter to start learning its sound.</Text>
            <View style={styles.unitGrid}>
              {level1PhonicsUnits.map(unit => {
                const isCompleted = levelState?.unitsCompleted.includes(unit.id);
                const payload = unit.payload as any;
                return (
                  <Pressable 
                    key={unit.id}
                    style={[styles.unitCard, isCompleted && styles.unitCardCompleted]}
                    onPress={() => navigation.navigate('PhonicsLesson', { unitId: unit.id })}
                  >
                    <Text style={styles.unitEmoji}>{payload.emoji}</Text>
                    <Text style={styles.unitLetter}>{payload.letter.toUpperCase()}</Text>
                    {isCompleted && (
                      <View style={styles.checkBadge}>
                        <Text style={styles.checkIcon}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
          
          {/* Level 2: Phonics */}
          <View style={styles.curriculumSection}>
            <Text style={styles.sectionTitle}>Level 2: Phonics</Text>
            <Text style={styles.sectionSubtitle}>Expand your vocabulary with more sounds.</Text>
            <View style={styles.unitGrid}>
              {level2PhonicsUnits.map(unit => {
                const isCompleted = levelState?.unitsCompleted.includes(unit.id);
                const payload = unit.payload as any;
                // Level 2 only unlocks if Level 1 is partially complete or child is Level 2
                const isLocked = (levelState?.currentLevel || 1) < 2 && (levelState?.unitsCompleted.length || 0) < 6;

                return (
                  <Pressable 
                    key={unit.id}
                    style={[
                      styles.unitCard, 
                      isCompleted && styles.unitCardCompleted,
                      isLocked && styles.unitCardLocked
                    ]}
                    onPress={() => !isLocked && navigation.navigate('PhonicsLesson', { unitId: unit.id })}
                  >
                    <Text style={[styles.unitEmoji, isLocked && styles.lockedText]}>{isLocked ? '🔒' : payload.emoji}</Text>
                    <Text style={[styles.unitLetter, isLocked && styles.lockedText]}>
                      {isLocked ? '?' : payload.letter.toUpperCase()}
                    </Text>
                    {isCompleted && (
                      <View style={styles.checkBadge}>
                        <Text style={styles.checkIcon}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Level 3: Sight Words */}
          <View style={styles.curriculumSection}>
            <Text style={styles.sectionTitle}>Level 3: Sight Words</Text>
            <Text style={styles.sectionSubtitle}>Learn common words by sight.</Text>
            <View style={styles.unitGrid}>
              {level3SightWordUnits.map(unit => {
                const isCompleted = levelState?.unitsCompleted.includes(unit.id);
                const payload = unit.payload as any;
                // Level 3 only unlocks if Level 2 is partially complete
                const isLocked = (levelState?.currentLevel || 1) < 3 && (levelState?.unitsCompleted.length || 0) < 12;

                return (
                  <Pressable 
                    key={unit.id}
                    style={[
                      styles.unitCard, 
                      isCompleted && styles.unitCardCompleted,
                      isLocked && styles.unitCardLocked
                    ]}
                    onPress={() => !isLocked && navigation.navigate('SightWordLesson', { unitId: unit.id })}
                  >
                    <Text style={[styles.unitLetter, {fontSize: 18}, isLocked && styles.lockedText]}>
                      {isLocked ? '?' : payload.word}
                    </Text>
                    {isCompleted && (
                      <View style={styles.checkBadge}>
                        <Text style={styles.checkIcon}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Advanced: Story Practice */}
          {featuredStory ? (
          <View style={styles.featuredCard}>
            <Text style={styles.sectionTitle}>Story Practice</Text>
            <Text style={styles.difficultyTag}>Current difficulty: {difficultyLabels[difficulty]}</Text>
            {demoStories.map((story) => (
              <Pressable
                key={story.id}
                onPress={() => navigation.navigate('StoryReader', { storyId: story.id })}
                style={styles.storyRow}
              >
                <View style={styles.storyText}>
                  <Text style={styles.storyTitle}>{story.title}</Text>
                  <Text style={styles.storySubtitle}>Read and tap words to hear sounds</Text>
                </View>
                <Text style={styles.storyAction}>Read →</Text>
              </Pressable>
            ))}
          </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.sectionTitle}>Story Practice</Text>
              <Text style={styles.body}>Add a story in the library first to unlock reading comprehension practice.</Text>
            </View>
          )}
        </>
      )}

      {selectedStory && (
        <View style={styles.exerciseCard}>
          <Text style={styles.sectionTitle}>{selectedStory.title}</Text>
          <View style={styles.progressStrip}>
            <Text style={styles.progressText}>
              Session progress: {completedCount}/{totalCount} complete
            </Text>
            <Text style={styles.progressText}>{completionRate}%</Text>
          </View>

          {completedCount > 0 && (
            <View style={styles.scoreCard}>
              <Text style={styles.scoreTitle}>Quiz score</Text>
              <View style={styles.scoreGrid}>
                <View style={styles.scoreItem}>
                  <Text style={styles.scoreValue}>{accuracy}%</Text>
                  <Text style={styles.scoreLabel}>First-try accuracy</Text>
                </View>
                <View style={styles.scoreItem}>
                  <Text style={styles.scoreValue}>{averageAttempts}</Text>
                  <Text style={styles.scoreLabel}>Avg attempts</Text>
                </View>
                <View style={styles.scoreItem}>
                  <Text style={styles.scoreValue}>{averageSeconds}s</Text>
                  <Text style={styles.scoreLabel}>Avg time per quiz</Text>
                </View>
                <View style={styles.scoreItem}>
                  <Text style={styles.scoreValue}>{hintCount}</Text>
                  <Text style={styles.scoreLabel}>Hints used</Text>
                </View>
              </View>

              {hasFinishedSession && (
                <>
                  <Text style={styles.sessionSummaryText}>
                    Session complete in about {sessionMinutes} minute{sessionMinutes === 1 ? '' : 's'}.
                  </Text>
                  <Text style={styles.difficultyHintText}>
                    Next session difficulty adjusts automatically from your score.
                  </Text>
                </>
              )}
            </View>
          )}

          {storyExercises.map((exercise) => {
            const completed = completedIds.includes(exercise.id);
            const isSpeaking = exercise.type === 'record_phoneme' || exercise.type === 'record_sentence' || exercise.type === 'record_retell' || exercise.type === 'self_report_speak';
            
            if (isSpeaking) {
              return (
                <ExerciseSpeakingCard
                  key={exercise.id}
                  exercise={exercise}
                  completed={completed}
                  onComplete={(result) => handleCompleteExercise(exercise, result)}
                />
              );
            }

            return (
              <ExerciseQuizCard
                key={exercise.id}
                exercise={exercise}
                completed={completed}
                onComplete={(result) => handleCompleteExercise(exercise, result)}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: 28,
    padding: 20,
    gap: 10,
  },
  kicker: {
    fontSize: 15,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: appTheme.textMuted,
  },
  difficultyTag: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '800',
    color: appTheme.secondary,
    backgroundColor: '#FFF7F2',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  curriculumSection: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 8,
    marginTop: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: appTheme.textMuted,
    marginBottom: 8,
  },
  unitGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  unitCard: {
    width: '30%',
    aspectRatio: 1,
    backgroundColor: '#FFF7F2',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F7E9DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitCardLocked: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    opacity: 0.6,
  },
  lockedText: {
    color: '#9E9E9E',
  },
  unitCardCompleted: {
    backgroundColor: '#F4FFF6',
    borderColor: '#CFECD8',
  },
  unitEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  unitLetter: {
    fontSize: 28,
    fontWeight: '900',
    color: appTheme.text,
  },
  checkBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#2A7A3F',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  checkIcon: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  featuredCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 10,
    marginTop: 16,
  },
  emptyCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 8,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
  },
  storyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    padding: 16,
    backgroundColor: '#FFF7F2',
    marginTop: 8,
  },
  storyText: {
    gap: 4,
    flex: 1,
    marginRight: 12,
  },
  storyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  storySubtitle: {
    fontSize: 13,
    color: appTheme.textMuted,
  },
  storyAction: {
    fontSize: 14,
    fontWeight: '800',
    color: appTheme.secondary,
  },
  exerciseCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 12,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: appTheme.border,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: appTheme.text,
  },
  backButton: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.primary,
  },
  progressStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  scoreCard: {
    backgroundColor: '#F4FFF6',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CFECD8',
    padding: 14,
    gap: 10,
  },
  scoreTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  scoreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  scoreItem: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#DCE9DF',
    gap: 2,
  },
  scoreValue: {
    fontSize: 20,
    fontWeight: '900',
    color: appTheme.primary,
  },
  scoreLabel: {
    fontSize: 12,
    color: appTheme.textMuted,
  },
  sessionSummaryText: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.text,
  },
  difficultyHintText: {
    fontSize: 13,
    color: appTheme.textMuted,
  },
});

