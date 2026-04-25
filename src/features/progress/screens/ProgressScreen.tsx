import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import {
  getParentPin,
  setParentPin,
  verifyParentPin,
} from '@/features/profiles/services/parentGateStorage';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useProgress } from '@/features/progress/hooks/useProgress';
import { getWeeklyProgress, WeeklyProgressSnapshot } from '@/features/progress/services/progressStorage';
import { useStories } from '@/features/stories/hooks/useStories';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

const emptyWeekly: WeeklyProgressSnapshot = {
  storiesCompleted: 0,
  exercisesCompleted: 0,
  wordsRead: 0,
};

export function ProgressScreen() {
  const { activeProfile, activeTheme } = useProfile();
  const { progress, readingStreak, achievements } = useProgress(activeProfile);
  const { stories } = useStories(activeProfile);
  const [showParentGate, setShowParentGate] = useState(false);
  const [isParentUnlocked, setIsParentUnlocked] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgressSnapshot>(emptyWeekly);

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

  return (
    <Screen scroll>
      <View style={[styles.heroCard, { backgroundColor: activeTheme.background }]}>
        <Text style={styles.kicker}>Progress report</Text>
        <Text style={[styles.title, { color: activeTheme.text }]}>
          {activeProfile ? `${activeProfile.name}'s reading journey` : 'Reading journey'}
        </Text>
        <Text style={styles.body}>
          Profile switching resets this view to the active child, so stats stay safely separated.
        </Text>
        <PrimaryButton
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
        <Text style={styles.sectionTitle}>Achievements</Text>
        {achievements.length ? (
          achievements.map((achievement) => (
            <View key={achievement} style={styles.badge}>
              <Text style={styles.badgeText}>{achievement}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>Complete a story or a few practice games to unlock badges.</Text>
        )}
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
              <PrimaryButton label="Unlock dashboard" onPress={handleUnlockParentDashboard} />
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
              <PrimaryButton label="Save PIN and open" onPress={handleCreateParentPin} />
            </>
          )}

          {pinError ? <Text style={styles.pinErrorText}>{pinError}</Text> : null}
        </View>
      ) : null}

      {showParentGate && isParentUnlocked ? (
        <View style={styles.parentDashboardCard}>
          <Text style={styles.sectionTitle}>Parent Dashboard</Text>
          <Text style={styles.parentSubtitle}>Weekly progress (last 7 days)</Text>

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

          <PrimaryButton
            label="Lock parent dashboard"
            tone="ghost"
            onPress={() => setIsParentUnlocked(false)}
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
});
