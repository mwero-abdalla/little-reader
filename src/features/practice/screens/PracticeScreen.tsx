import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePractice } from '@/features/practice/hooks/usePractice';
import { completeExercise } from '@/features/progress/services/progressStorage';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useStories } from '@/features/stories/hooks/useStories';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Exercise, Story } from '@/shared/types/models';

export function PracticeScreen() {
  const { activeProfile, activeTheme } = useProfile();
  const { stories } = useStories(activeProfile);
  const { ensureExercises, loadStoryExercises } = usePractice(activeProfile);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);
  const [storyExercises, setStoryExercises] = useState<Exercise[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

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
  }

  async function handleCompleteExercise(exercise: Exercise) {
    if (!activeProfile) {
      return;
    }

    await completeExercise(activeProfile.id, exercise.id);
    setCompletedIds((currentIds) =>
      currentIds.includes(exercise.id) ? currentIds : [...currentIds, exercise.id],
    );
    Alert.alert('Nice work', 'That practice activity has been added to this profile progress.');
  }

  return (
    <Screen scroll>
      <View style={[styles.heroCard, { backgroundColor: activeTheme.background }]}>
        <Text style={styles.kicker}>Practice time</Text>
        <Text style={[styles.title, { color: activeTheme.text }]}>
          {activeProfile ? `${activeProfile.name}'s learning games` : 'Learning games'}
        </Text>
        <Text style={styles.body}>
          Exercises are cached per profile and per story, so children can keep practicing offline.
        </Text>
      </View>

      {featuredStory ? (
        <View style={styles.featuredCard}>
          <Text style={styles.sectionTitle}>Start with a story</Text>
          {stories.map((story) => (
            <Pressable
              key={story.id}
              onPress={() => handlePreparePractice(story)}
              style={[
                styles.storyRow,
                selectedStory?.id === story.id && styles.storyRowSelected,
              ]}
            >
              <View style={styles.storyText}>
                <Text style={styles.storyTitle}>{story.title}</Text>
                <Text style={styles.storySubtitle}>Tap to load saved exercises</Text>
              </View>
              <Text style={styles.storyAction}>Open</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.sectionTitle}>No stories yet</Text>
          <Text style={styles.body}>Add a story in the library first so practice can stay connected to real reading.</Text>
        </View>
      )}

      {selectedStory ? (
        <View style={styles.exerciseCard}>
          <Text style={styles.sectionTitle}>{selectedStory.title}</Text>
          {storyExercises.map((exercise) => {
            const completed = completedIds.includes(exercise.id);
            return (
              <View key={exercise.id} style={styles.exerciseItem}>
                <Text style={styles.exerciseType}>{exercise.type.replace('_', ' ')}</Text>
                <Text style={styles.exerciseQuestion}>{exercise.question}</Text>
                <Text style={styles.exerciseAnswer}>Answer: {exercise.answer}</Text>
                <PrimaryButton
                  label={completed ? 'Completed' : 'Mark complete'}
                  tone={completed ? 'ghost' : 'secondary'}
                  onPress={() => handleCompleteExercise(exercise)}
                  disabled={completed}
                />
              </View>
            );
          })}
        </View>
      ) : null}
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
  featuredCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 10,
  },
  emptyCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 8,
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
  },
  storyRowSelected: {
    borderWidth: 1,
    borderColor: appTheme.primary,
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
  exerciseItem: {
    backgroundColor: '#FFF7F2',
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  exerciseType: {
    textTransform: 'capitalize',
    fontSize: 12,
    fontWeight: '800',
    color: appTheme.secondary,
  },
  exerciseQuestion: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
  },
  exerciseAnswer: {
    fontSize: 14,
    color: appTheme.textMuted,
  },
});
