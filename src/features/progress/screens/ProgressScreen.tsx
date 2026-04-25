import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useProfile } from '@/features/profiles/hooks/useProfile';
import { useProgress } from '@/features/progress/hooks/useProgress';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

export function ProgressScreen() {
  const { activeProfile, activeTheme } = useProfile();
  const { progress, readingStreak, achievements } = useProgress(activeProfile);

  const statCards = [
    { label: 'Words read', value: progress.wordsRead.toString(), color: appTheme.primary },
    { label: 'Stories finished', value: progress.storiesCompleted.toString(), color: appTheme.secondary },
    { label: 'Exercises done', value: progress.exercisesCompleted.toString(), color: appTheme.blue },
    { label: 'Reading streak', value: `${readingStreak} day${readingStreak === 1 ? '' : 's'}`, color: appTheme.pink },
  ];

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
});
