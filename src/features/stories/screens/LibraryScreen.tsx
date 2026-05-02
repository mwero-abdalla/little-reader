import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useStories } from '@/features/stories/hooks/useStories';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Story } from '@/shared/types/models';

interface LibraryScreenProps {
  onOpenStory: (story: Story) => void;
}

export function LibraryScreen({ onOpenStory }: LibraryScreenProps) {
  const { activeProfile, activeTheme, clearActiveProfile } = useProfile();
  const { stories, createStory } = useStories(activeProfile);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  async function handleCreateStory() {
    if (!title.trim() || !content.trim()) {
      return;
    }

    const nextStory = await createStory(title, content);
    setTitle('');
    setContent('');

    if (nextStory) {
      onOpenStory(nextStory);
    }
  }

  return (
    <Screen scroll>
      <View style={[styles.heroCard, { backgroundColor: activeTheme.background }]}>
        <Text style={styles.kicker}>Hi {activeProfile?.name}! Ready to read?</Text>
        <Text style={[styles.heroTitle, { color: activeTheme.text }]}>Your story shelf</Text>
        <Text style={styles.heroBody}>
          Every story here belongs only to this profile, so each child gets their own library.
        </Text>
        <PrimaryButton label="Switch profile" tone="ghost" onPress={clearActiveProfile} />
      </View>

      <View style={styles.composeCard}>
        <Text style={styles.sectionTitle}>Create a new story</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Story title"
          placeholderTextColor={appTheme.textMuted}
          style={styles.input}
        />
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="Write a short story for today's reading adventure..."
          placeholderTextColor={appTheme.textMuted}
          style={[styles.input, styles.textArea]}
          multiline
          textAlignVertical="top"
        />
        <PrimaryButton label="Save Story" onPress={handleCreateStory} />
      </View>

      <View style={styles.list}>
        {stories.map((story) => (
          <Pressable key={story.id} onPress={() => onOpenStory(story)} style={styles.storyCard}>
            <Text style={styles.storyTitle}>{story.title}</Text>
            <Text numberOfLines={3} style={styles.storyPreview}>
              {story.content}
            </Text>
            <Text style={styles.storyMeta}>
              {story.content.split(/\s+/).filter(Boolean).length} words
            </Text>
          </Pressable>
        ))}
      </View>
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
    fontSize: 18,
    fontWeight: '700',
    color: appTheme.text,
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '900',
  },
  heroBody: {
    fontSize: 15,
    lineHeight: 22,
    color: appTheme.textMuted,
    marginBottom: 4,
  },
  composeCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FFF7F2',
    borderWidth: 1,
    borderColor: appTheme.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: appTheme.text,
  },
  textArea: {
    minHeight: 120,
  },
  list: {
    gap: 12,
  },
  storyCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 8,
  },
  storyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
  },
  storyPreview: {
    fontSize: 15,
    lineHeight: 22,
    color: appTheme.textMuted,
  },
  storyMeta: {
    fontSize: 13,
    fontWeight: '700',
    color: appTheme.primary,
  },
});
