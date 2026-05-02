import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { useProfile } from '@/features/profiles/hooks/useProfile';
import { completeStory, noteLastReadStory } from '@/features/progress/services/progressStorage';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Story } from '@/shared/types/models';

interface ReadingScreenProps {
  story: Story;
  onBack: () => void;
}

export function ReadingScreen({ story, onBack }: ReadingScreenProps) {
  const { activeProfile, activeTheme } = useProfile();
  const [isFinishing, setIsFinishing] = useState(false);
  const wordCount = useMemo(
    () => story.content.split(/\s+/).filter(Boolean).length,
    [story.content],
  );

  async function handleCompleteStory() {
    if (!activeProfile) {
      return;
    }

    setIsFinishing(true);
    await completeStory(activeProfile.id, story.id, wordCount);
    setIsFinishing(false);
    Alert.alert('Story completed', `${activeProfile.name} finished "${story.title}".`);
    onBack();
  }

  React.useEffect(() => {
    if (!activeProfile) {
      return;
    }

    noteLastReadStory(activeProfile.id, story.id);
  }, [activeProfile, story.id, wordCount]);

  return (
    <Screen scroll>
      <View style={[styles.headerCard, { backgroundColor: activeTheme.background }]}>
        <Text style={styles.kicker}>Reading now</Text>
        <Text style={[styles.title, { color: activeTheme.text }]}>{story.title}</Text>
        <Text style={styles.meta}>{wordCount} words</Text>
      </View>

      <View style={styles.storyCard}>
        <Text style={styles.content}>{story.content}</Text>
      </View>

      <PrimaryButton label="Back to library" tone="ghost" onPress={onBack} />
      <PrimaryButton
        label={isFinishing ? 'Saving...' : 'Mark as finished'}
        onPress={handleCompleteStory}
        disabled={isFinishing}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    borderRadius: 28,
    padding: 22,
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
  meta: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.primary,
  },
  storyCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: appTheme.border,
    padding: 20,
  },
  content: {
    fontSize: 18,
    lineHeight: 32,
    color: appTheme.text,
  },
});
