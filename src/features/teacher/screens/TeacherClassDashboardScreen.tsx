import React, { useEffect, useState, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, ScrollView } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { getKidsForAccount } from '@/features/profiles/services/kidStorage';
import { getClassKidIds } from '@/features/teacher/services/classStorage';
import { getKidLevelState } from '@/features/curriculum/services/curriculumStorage';
import { assignStoryToClass } from '@/features/teacher/services/assignmentStorage';
import { demoStories } from '@/features/curriculum/data/stories';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { Kid, KidLevelState } from '@/shared/types/models';

export function TeacherClassDashboardScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { account } = useAuthContext();
  
  const classId = route.params?.classId;
  const className = route.params?.className || 'Class Dashboard';

  const [students, setStudents] = useState<(Kid & { levelState?: KidLevelState })[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [classId, account]);

  async function loadDashboardData() {
    if (!account || !classId) return;
    setLoading(true);

    const kidIdsInClass = await getClassKidIds(classId);
    const allKids = await getKidsForAccount(account.id);
    const classKids = allKids.filter(k => kidIdsInClass.includes(k.id));

    // Fetch level states for each kid to show progress bars
    const kidsWithProgress = await Promise.all(
      classKids.map(async (kid) => {
        const levelState = await getKidLevelState(kid.id, 'reading');
        return { ...kid, levelState };
      })
    );

    setStudents(kidsWithProgress);
    setLoading(false);
  }

  const { onTrack, needsSupport } = useMemo(() => {
    const threshold = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days
    return {
      onTrack: students.filter(s => {
        const units = s.levelState?.unitsCompleted.length || 0;
        const recent = (s.levelState?.lastActivityAt || 0) > threshold;
        return units >= 3 || recent;
      }),
      needsSupport: students.filter(s => {
        const units = s.levelState?.unitsCompleted.length || 0;
        const recent = (s.levelState?.lastActivityAt || 0) > threshold;
        return units < 3 && !recent;
      })
    };
  }, [students]);

  function renderStudentProgress({ item }: { item: typeof students[0] }) {
    const unitsDone = item.levelState?.unitsCompleted.length || 0;
    const progress = (unitsDone / 6) * 100;

    return (
      <Pressable 
        style={styles.studentCard}
        onPress={() => navigation.navigate('TeacherStudentDetail', { kidId: item.id, name: item.name })}
      >
        <View style={styles.cardTop}>
          <View style={styles.avatarWrap}>
            <Text style={styles.avatar}>{item.avatar || '👶'}</Text>
          </View>
          <View style={styles.nameWrap}>
            <Text style={styles.studentName}>{item.name}</Text>
            <Text style={styles.xpText}>{item.totalXP} XP • {item.badges?.length || 0} Badges</Text>
          </View>
          <Text style={styles.chevron}>→</Text>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressMeta}>
            <Text style={styles.progressLabel}>Phonics Level {item.levelState?.currentLevel || 1}</Text>
            <Text style={styles.progressPercent}>{Math.round(progress)}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
        </View>
      </Pressable>
    );
  }

  async function handleAssign(storyId: string) {
    if (!classId) return;
    setIsAssigning(true);
    try {
      await assignStoryToClass(classId, storyId);
      setShowAssignModal(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAssigning(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{className}</Text>
          <Text style={styles.subtitle}>{students.length} Students Enrolled</Text>
        </View>
        <Pressable style={styles.assignBtn} onPress={() => setShowAssignModal(true)}>
          <Text style={styles.assignBtnText}>+ Assign Story</Text>
        </Pressable>
      </View>

      {showAssignModal && (
        <View style={styles.modalCard}>
          <Text style={styles.sectionTitle}>Assign a Story</Text>
          {demoStories.map(story => (
            <Pressable key={story.id} style={styles.storyOption} onPress={() => handleAssign(story.id)} disabled={isAssigning}>
              <Text style={styles.storyOptionText}>{story.title}</Text>
              <Text style={styles.storyOptionArrow}>→</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => setShowAssignModal(false)} style={{ marginTop: 12 }}>
            <Text style={{ color: appTheme.textMuted, textAlign: 'center' }}>Cancel</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.statsOverview}>
         <Pressable 
           style={styles.statBox}
           onPress={() => navigation.navigate('TeacherLeaderboard', { classId, className })}
         >
            <Text style={styles.statNum}>{Math.round(students.reduce((acc, s) => acc + (s.levelState?.unitsCompleted.length || 0), 0) / (students.length || 1) / 6 * 100)}%</Text>
            <Text style={styles.statLabel}>Avg Mastery (🏆 View)</Text>
         </Pressable>
         <View style={styles.statBox}>
            <Text style={styles.statNum}>{students.reduce((acc, s) => acc + s.totalXP, 0)}</Text>
            <Text style={styles.statLabel}>Total Class XP</Text>
         </View>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {needsSupport.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚠️ Needs Support</Text>
            {needsSupport.map((s: any) => renderStudentProgress({ item: s }))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✅ On Track</Text>
          {onTrack.map((s: any) => renderStudentProgress({ item: s }))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  backBtn: {
    padding: 8,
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
  subtitle: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  statsOverview: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statNum: {
    fontSize: 24,
    fontWeight: '900',
    color: appTheme.primary,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: appTheme.text,
    marginBottom: 12,
  },
  list: {
    paddingBottom: 40,
  },
  studentCard: {
    backgroundColor: '#FFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatar: {
    fontSize: 24,
  },
  nameWrap: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '800',
    color: appTheme.text,
  },
  xpText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6366F1',
    marginTop: 2,
  },
  chevron: {
    fontSize: 20,
    color: '#CBD5E1',
    fontWeight: '800',
  },
  progressSection: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 16,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '900',
    color: appTheme.primary,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: appTheme.primary,
    borderRadius: 4,
  },
  assignBtn: {
    backgroundColor: appTheme.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
  },
  assignBtnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 14,
  },
  modalCard: {
    backgroundColor: '#FFF7F2',
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#F7E9DE',
  },
  storyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F7E9DE',
  },
  storyOptionText: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
  },
  storyOptionArrow: {
    fontSize: 16,
    color: appTheme.primary,
  },
});
