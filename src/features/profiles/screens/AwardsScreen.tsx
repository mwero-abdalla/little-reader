import React from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useProfile } from '@/features/profiles/hooks/useProfile';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

const ALL_BADGES = [
  { id: 'ph-l1-master', title: 'Phonics Pioneer', desc: 'Mastered SATPIN sounds', icon: '🥇', color: '#FFD700' },
  { id: 'ph-l2-master', title: 'Blending Boss', desc: 'Mastered CKEHRM sounds', icon: '🥈', color: '#C0C0C0' },
  { id: 's-cat-sat', title: 'Book Worm', desc: 'Read your first story', icon: '📖', color: '#87CEEB' },
  { id: 'xp-100', title: 'Centurion', desc: 'Earned 100 XP points', icon: '💯', color: '#FF6347' },
  { id: 'xp-500', title: 'Star Student', desc: 'Earned 500 XP points', icon: '⭐', color: '#DA70D6' },
];

export function AwardsScreen() {
  const navigation = useNavigation<any>();
  const { activeProfile } = useProfile();

  if (!activeProfile) return null;

  const unlockedIds = activeProfile.badges || [];
  // Also check for XP based badges dynamically
  if (activeProfile.totalXP >= 100) unlockedIds.push('xp-100');
  if (activeProfile.totalXP >= 500) unlockedIds.push('xp-500');

  const renderBadge = ({ item }: { item: typeof ALL_BADGES[0] }) => {
    const isUnlocked = unlockedIds.includes(item.id);

    return (
      <View style={[styles.badgeCard, !isUnlocked && styles.badgeCardLocked]}>
        <View style={[styles.iconContainer, { backgroundColor: isUnlocked ? item.color + '20' : '#F5F5F5' }]}>
          <Text style={[styles.badgeIcon, !isUnlocked && styles.lockedText]}>
            {isUnlocked ? item.icon : '🔒'}
          </Text>
        </View>
        <Text style={[styles.badgeTitle, !isUnlocked && styles.lockedText]}>{item.title}</Text>
        <Text style={styles.badgeDesc}>{isUnlocked ? item.desc : 'Keep learning to unlock!'}</Text>
      </View>
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Trophy Room</Text>
      </View>

      <View style={styles.xpCard}>
         <Text style={styles.xpLabel}>Total Experience</Text>
         <View style={styles.xpRow}>
            <Text style={styles.xpValue}>{activeProfile.totalXP}</Text>
            <Text style={styles.xpUnit}>XP</Text>
         </View>
         <View style={styles.xpBarContainer}>
            <View style={[styles.xpBarFill, { width: `${Math.min((activeProfile.totalXP / 1000) * 100, 100)}%` }]} />
         </View>
         <Text style={styles.xpNext}>Next Rank: {activeProfile.totalXP < 500 ? 'Star Learner' : 'Master Reader'}</Text>
      </View>

      <Text style={styles.sectionTitle}>Your Achievements</Text>
      
      <FlatList
        data={ALL_BADGES}
        renderItem={renderBadge}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 20,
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
    fontSize: 28,
    fontWeight: '900',
    color: appTheme.text,
  },
  xpCard: {
    backgroundColor: '#6366F1',
    borderRadius: 32,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  xpLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
    marginVertical: 8,
  },
  xpValue: {
    color: '#FFF',
    fontSize: 48,
    fontWeight: '900',
  },
  xpUnit: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    opacity: 0.8,
  },
  xpBarContainer: {
    height: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 6,
    marginVertical: 12,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 6,
  },
  xpNext: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
    opacity: 0.9,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: appTheme.text,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  grid: {
    paddingBottom: 40,
  },
  badgeCard: {
    flex: 1,
    backgroundColor: '#FFF',
    margin: 6,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  badgeCardLocked: {
    backgroundColor: '#FAFAFA',
    borderColor: '#EEE',
    opacity: 0.7,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  badgeIcon: {
    fontSize: 32,
  },
  badgeTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: appTheme.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeDesc: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94A3B8',
    textAlign: 'center',
  },
  lockedText: {
    color: '#CBD5E1',
  }
});
