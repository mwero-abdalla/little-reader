import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  getParentPin,
  setParentPin,
  verifyParentPin,
} from '@/features/profiles/services/parentGateStorage';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useProgress } from '@/features/progress/hooks/useProgress';
import { getWeeklyProgress, WeeklyProgressSnapshot } from '@/features/progress/services/progressStorage';
import { useStories } from '@/features/stories/hooks/useStories';
import { createStoryForProfiles } from '@/features/stories/services/storyStorage';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

const emptyWeekly: WeeklyProgressSnapshot = {
  storiesCompleted: 0,
  exercisesCompleted: 0,
  wordsRead: 0,
};

type ButtonTone = 'primary' | 'secondary' | 'ghost';

function ScreenButton({
  label,
  tone = 'primary',
  onPress,
}: {
  label: string;
  tone?: ButtonTone;
  onPress: () => void | Promise<void>;
}) {
  const backgroundColor =
    tone === 'secondary' ? appTheme.secondary : tone === 'ghost' ? appTheme.surface : appTheme.primary;
  const borderColor = tone === 'ghost' ? appTheme.border : backgroundColor;
  const textColor = tone === 'ghost' ? appTheme.text : '#FFFFFF';

  return (
    <Pressable
      onPress={() => {
        void onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, borderColor },
        pressed && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export function ProgressScreen({ navigation }: any) {
  const { profiles, activeProfile, activeTheme } = useProfile();
  const { progress, readingStreak, achievements } = useProgress(activeProfile);
  const { stories, refresh: refreshStories } = useStories(activeProfile);
  const [showParentGate, setShowParentGate] = useState(false);
  const [isParentUnlocked, setIsParentUnlocked] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgressSnapshot>(emptyWeekly);
  const [isStoryComposerVisible, setIsStoryComposerVisible] = useState(false);
  const [storyTarget, setStoryTarget] = useState<'all' | string>('all');
  const [storyTitle, setStoryTitle] = useState('');
  const [storyContent, setStoryContent] = useState('');

  const statCards = [
    { label: 'Words read', value: progress.wordsRead.toString(), color: appTheme.primary },
    { label: 'Stories finished', value: progress.storiesCompleted.toString(), color: appTheme.secondary },
    { label: 'Exercises done', value: progress.exercisesCompleted.toString(), color: appTheme.blue },
    { label: 'Reading streak', value: `${readingStreak} day${readingStreak === 1 ? '' : 's'}`, color: appTheme.pink },
  ];

  useEffect(() => {
    async function hydrateParentDashboardState() {
      if (!activeProfile) {
        setWeeklyProgress(emptyWeekly);
        setHasPin(false);
        setIsParentUnlocked(false);
        setShowParentGate(false);
        return;
      }

      const [storedPin, weekly] = await Promise.all([
        getParentPin(),
        getWeeklyProgress(activeProfile.id),
      ]);

      setHasPin(Boolean(storedPin));
      setWeeklyProgress(weekly);
      setIsParentUnlocked(false);
      setShowParentGate(false);
      setPinInput('');
      setNewPin('');
      setConfirmPin('');
      setPinError('');
    }

    void hydrateParentDashboardState();
  }, [activeProfile]);

  const weakAreas = useMemo(() => {
    const issues: string[] = [];

    if (weeklyProgress.exercisesCompleted < 3) {
      issues.push('Practice frequency is low this week. Aim for at least 3 exercises.');
    }
    if (readingStreak < 2) {
      issues.push('Reading consistency dropped. Encourage daily short sessions.');
    }
    if (weeklyProgress.wordsRead < 120) {
      issues.push('Word exposure is light this week. Add one medium-length story.');
    }

    if (!issues.length) {
      issues.push('No major weak area detected this week. Keep current rhythm.');
    }

    return issues;
  }, [readingStreak, weeklyProgress.exercisesCompleted, weeklyProgress.wordsRead]);

  const suggestedStories = useMemo(() => {
    return [...stories]
      .sort(
        (a, b) =>
          a.content.split(/\s+/).filter(Boolean).length -
          b.content.split(/\s+/).filter(Boolean).length,
      )
      .filter((story) => story.id !== progress.lastReadStoryId)
      .slice(0, 3);
  }, [progress.lastReadStoryId, stories]);

  async function handleUnlockParentDashboard() {
    const pin = pinInput.trim();
    if (!pin) {
      setPinError('Enter parent PIN to continue.');
      return;
    }

    const verified = await verifyParentPin(pin);
    if (!verified) {
      setPinError('Incorrect PIN. Please try again.');
      return;
    }

    setPinError('');
    setPinInput('');
    setIsParentUnlocked(true);
  }

  async function handleCreateParentPin() {
    const basePin = newPin.trim();
    const secondPin = confirmPin.trim();

    if (basePin.length < 4) {
      setPinError('PIN must be at least 4 digits.');
      return;
    }

    if (basePin !== secondPin) {
      setPinError('PIN entries do not match.');
      return;
    }

    await setParentPin(basePin);
    setHasPin(true);
    setIsParentUnlocked(true);
    setNewPin('');
    setConfirmPin('');
    setPinError('');
  }

  async function handleSaveStory() {
    const trimmedTitle = storyTitle.trim();
    const trimmedContent = storyContent.trim();

    if (!trimmedTitle || !trimmedContent) {
      Alert.alert('Missing story', 'Please add both a title and story text.');
      return;
    }

    const targetProfileIds =
      storyTarget === 'all'
        ? profiles.map((profile) => profile.id)
        : [storyTarget];

    if (!targetProfileIds.length) {
      Alert.alert('No children found', 'Create at least one child profile first.');
      return;
    }

    await createStoryForProfiles(targetProfileIds, trimmedTitle, trimmedContent);
    await refreshStories();
    setStoryTitle('');
    setStoryContent('');
    setStoryTarget('all');
    setIsStoryComposerVisible(false);

    Alert.alert(
      'Story saved',
      storyTarget === 'all'
        ? 'The story was shared with all child profiles.'
        : 'The story was added to the selected child profile.',
    );
  }

  const audienceOptions = [
    { key: 'all', label: 'All children' },
    ...profiles.map((profile) => ({ key: profile.id, label: profile.name })),
  ];

  return (
    <Screen scroll>
      <View style={[styles.heroCard, { backgroundColor: activeTheme.background }]}>
        <Text style={styles.kicker}>Progress report</Text>
        <Text style={[styles.title, { color: activeTheme.text }]}>
          {activeProfile ? `${activeProfile.name}'s reading journey` : 'Reading journey'}
        </Text>
        <Text style={styles.body}>
          This screen includes the parent dashboard. Open it to unlock weekly insights and add stories.
        </Text>
        <ScreenButton
          label={showParentGate ? 'Hide parent dashboard' : 'Open parent dashboard'}
          tone="ghost"
          onPress={() => setShowParentGate((current) => !current)}
        />
      </View>

      <View style={styles.grid}>
        {statCards.map((card) => (
          <View key={card.label} style={[styles.statCard, { backgroundColor: `${card.color}18` }]}>
            <Text style={[styles.statValue, { color: card.color }]}>{card.value}</Text>
            <Text style={styles.statLabel}>{card.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.achievementCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🏆 Trophy Room</Text>
          <Pressable onPress={() => navigation.navigate('Awards')}>
             <Text style={styles.viewAll}>View Collection →</Text>
          </Pressable>
        </View>
        <Text style={styles.emptyText}>You have {activeProfile?.badges?.length || 0} badges collected.</Text>
        <ScreenButton 
          label="Open Awards" 
          tone="secondary" 
          onPress={() => navigation.navigate('Awards')} 
        />
      </View>

      {showParentGate && !isParentUnlocked ? (
        <View style={styles.parentGateCard}>
          <Text style={styles.sectionTitle}>Parent Dashboard Lock</Text>
          <Text style={styles.emptyText}>
            {hasPin
              ? 'Enter your parent PIN to open weekly insights.'
              : 'Set a parent PIN to protect this dashboard.'}
          </Text>

          {hasPin ? (
            <>
              <TextInput
                value={pinInput}
                onChangeText={setPinInput}
                placeholder="Parent PIN"
                placeholderTextColor={appTheme.textMuted}
                secureTextEntry
                keyboardType="number-pad"
                style={styles.pinInput}
              />
              <ScreenButton label="Unlock dashboard" onPress={handleUnlockParentDashboard} />
            </>
          ) : (
            <>
              <TextInput
                value={newPin}
                onChangeText={setNewPin}
                placeholder="Create PIN (min 4 digits)"
                placeholderTextColor={appTheme.textMuted}
                secureTextEntry
                keyboardType="number-pad"
                style={styles.pinInput}
              />
              <TextInput
                value={confirmPin}
                onChangeText={setConfirmPin}
                placeholder="Confirm PIN"
                placeholderTextColor={appTheme.textMuted}
                secureTextEntry
                keyboardType="number-pad"
                style={styles.pinInput}
              />
              <ScreenButton label="Save PIN and open" onPress={handleCreateParentPin} />
            </>
          )}

          {pinError ? <Text style={styles.pinErrorText}>{pinError}</Text> : null}
        </View>
      ) : null}

      {showParentGate && isParentUnlocked ? (
        <View style={styles.parentDashboardCard}>
          <Text style={styles.sectionTitle}>Parent Dashboard</Text>
          <Text style={styles.parentSubtitle}>Weekly progress (last 7 days)</Text>
          <Text style={styles.parentListText}>
            Parents can add stories here and choose whether they go to all children or just one.
          </Text>

          <View style={styles.parentStatRow}>
            <Text style={styles.parentStatLabel}>Stories completed</Text>
            <Text style={styles.parentStatValue}>{weeklyProgress.storiesCompleted}</Text>
          </View>
          <View style={styles.parentStatRow}>
            <Text style={styles.parentStatLabel}>Exercises completed</Text>
            <Text style={styles.parentStatValue}>{weeklyProgress.exercisesCompleted}</Text>
          </View>
          <View style={styles.parentStatRow}>
            <Text style={styles.parentStatLabel}>Words read</Text>
            <Text style={styles.parentStatValue}>{weeklyProgress.wordsRead}</Text>
          </View>

          <View style={styles.parentSection}>
            <Text style={styles.parentSectionTitle}>Weak areas</Text>
            {weakAreas.map((issue) => (
              <Text key={issue} style={styles.parentListText}>• {issue}</Text>
            ))}
          </View>

          <View style={styles.parentSection}>
            <Text style={styles.parentSectionTitle}>Suggested next stories</Text>
            {suggestedStories.length ? (
              suggestedStories.map((story) => (
                <Text key={story.id} style={styles.parentListText}>• {story.title}</Text>
              ))
            ) : (
              <Text style={styles.parentListText}>• Add more stories from Library for better recommendations.</Text>
            )}
          </View>

          <ScreenButton
            label={isStoryComposerVisible ? 'Hide add story' : 'Add story'}
            onPress={() => setIsStoryComposerVisible((current) => !current)}
          />

          {isStoryComposerVisible ? (
            <View style={styles.storyComposerCard}>
              <Text style={styles.parentSectionTitle}>Add a story</Text>
              <Text style={styles.parentListText}>
                Choose whether this story should go to every child or only one.
              </Text>

              <TextInput
                value={storyTitle}
                onChangeText={setStoryTitle}
                placeholder="Story title"
                placeholderTextColor={appTheme.textMuted}
                style={styles.storyInput}
              />
              <TextInput
                value={storyContent}
                onChangeText={setStoryContent}
                placeholder="Write the story here..."
                placeholderTextColor={appTheme.textMuted}
                style={[styles.storyInput, styles.storyBodyInput]}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.audienceLabel}>Share with</Text>
              <View style={styles.audienceGrid}>
                {audienceOptions.map((option) => {
                  const selected = storyTarget === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setStoryTarget(option.key)}
                      style={[styles.audienceChip, selected && styles.audienceChipSelected]}
                    >
                      <Text style={[styles.audienceChipText, selected && styles.audienceChipTextSelected]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <ScreenButton label="Save story" onPress={handleSaveStory} />
            </View>
          ) : null}

          <ScreenButton
            label="Lock parent dashboard"
            tone="ghost"
            onPress={() => {
              setIsParentUnlocked(false);
              setIsStoryComposerVisible(false);
            }}
          />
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    minHeight: 140,
    borderRadius: 24,
    padding: 18,
    justifyContent: 'space-between',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.text,
  },
  achievementCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '800',
    color: appTheme.primary,
  },
  badge: {
    backgroundColor: '#FFF7D5',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  badgeText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#765514',
  },
  emptyText: {
    fontSize: 15,
    color: appTheme.textMuted,
    lineHeight: 22,
  },
  parentGateCard: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 12,
  },
  pinInput: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: appTheme.border,
    backgroundColor: '#FFF7F2',
    paddingHorizontal: 14,
    fontSize: 16,
    color: appTheme.text,
  },
  pinErrorText: {
    fontSize: 14,
    color: appTheme.danger,
    fontWeight: '700',
  },
  parentDashboardCard: {
    backgroundColor: '#F7FBFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#D8E7F5',
    gap: 12,
  },
  parentSubtitle: {
    fontSize: 14,
    color: appTheme.textMuted,
  },
  parentStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#E7EEF5',
  },
  parentStatLabel: {
    fontSize: 14,
    color: appTheme.text,
    fontWeight: '600',
  },
  parentStatValue: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.primary,
  },
  parentSection: {
    gap: 6,
  },
  parentSectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: appTheme.text,
  },
  parentListText: {
    fontSize: 14,
    color: appTheme.textMuted,
    lineHeight: 20,
  },
  storyComposerCard: {
    gap: 10,
    backgroundColor: '#FFF7F2',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1DDCF',
  },
  storyInput: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: appTheme.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: appTheme.text,
  },
  storyBodyInput: {
    minHeight: 120,
  },
  audienceLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: appTheme.text,
    marginTop: 2,
  },
  audienceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  audienceChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: appTheme.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  audienceChipSelected: {
    borderColor: appTheme.primary,
    backgroundColor: '#FFE7DD',
  },
  audienceChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  audienceChipTextSelected: {
    color: appTheme.text,
  },
  button: {
    minHeight: 54,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '800',
  },
});
