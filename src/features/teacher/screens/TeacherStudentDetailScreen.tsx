import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { db } from '@/shared/storage/db';
import { getKidLevelState } from '@/features/curriculum/services/curriculumStorage';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Kid, KidLevelState } from '@/shared/types/models';

export function TeacherStudentDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  
  const kidId = route.params?.kidId;
  const [student, setStudent] = useState<Kid | null>(null);
  const [levelState, setLevelState] = useState<KidLevelState | null>(null);

  useEffect(() => {
    loadStudentData();
  }, [kidId]);

  async function loadStudentData() {
    if (!kidId) return;

    const kids = await db.getAllAsync<any>(`SELECT * FROM kids WHERE id = ?`, [kidId]);
    if (kids.length > 0) {
      const k = kids[0];
      setStudent({
        ...k,
        badges: JSON.parse(k.badges || '[]'),
      });
    }

    const state = await getKidLevelState(kidId, 'reading');
    setLevelState(state);
  }

  if (!student) return null;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Student Report</Text>
      </View>

      <View style={styles.profileSection}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarEmoji}>{student.avatar || '👦'}</Text>
        </View>
        <Text style={styles.name}>{student.name}</Text>
        <Text style={styles.uid}>UID: {student.id}</Text>
        
        <View style={styles.xpRow}>
           <View style={styles.xpBox}>
              <Text style={styles.xpValue}>{student.totalXP}</Text>
              <Text style={styles.xpLabel}>Total XP</Text>
           </View>
           <View style={styles.xpBox}>
              <Text style={styles.xpValue}>{student.badges?.length || 0}</Text>
              <Text style={styles.xpLabel}>Badges</Text>
           </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Literacy Progress</Text>
        <View style={styles.progressCard}>
           <View style={styles.progressHeader}>
              <Text style={styles.skillName}>📖 Phonics & Blending</Text>
              <Text style={styles.levelTag}>Level {levelState?.currentLevel || 1}</Text>
           </View>
           <Text style={styles.progressStats}>
              {levelState?.unitsCompleted.length || 0} / 6 Units Mastered
           </Text>
           <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${((levelState?.unitsCompleted.length || 0) / 6) * 100}%` }
                ]} 
              />
           </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Achievement Gallery</Text>
        <View style={styles.badgeGrid}>
           {(student.badges && student.badges.length > 0) ? (
             student.badges.map(badge => (
               <View key={badge} style={styles.badgeItem}>
                  <Text style={styles.badgeIcon}>🏆</Text>
                  <Text style={styles.badgeName}>{badge.replace(/-/g, ' ')}</Text>
               </View>
             ))
           ) : (
             <Text style={styles.emptyText}>No badges earned yet.</Text>
           )}
        </View>
      </View>

      <Pressable 
        style={styles.actionBtn}
        onPress={() => navigation.navigate('ParentStack', { screen: 'Awards' })}
      >
         <Text style={styles.actionBtnText}>View as Student</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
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
  profileSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 4,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  avatarEmoji: {
    fontSize: 50,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: appTheme.text,
    marginBottom: 4,
  },
  uid: {
    fontSize: 12,
    color: appTheme.textMuted,
    fontFamily: 'monospace',
    marginBottom: 20,
  },
  xpRow: {
    flexDirection: 'row',
    gap: 16,
  },
  xpBox: {
    backgroundColor: '#FFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  xpValue: {
    fontSize: 24,
    fontWeight: '900',
    color: appTheme.primary,
  },
  xpLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: appTheme.text,
    marginBottom: 16,
  },
  progressCard: {
    backgroundColor: '#FFF',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  levelTag: {
    fontSize: 12,
    fontWeight: '900',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    color: '#475569',
  },
  progressStats: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 12,
  },
  progressBar: {
    height: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: appTheme.primary,
    borderRadius: 6,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  badgeItem: {
    width: '30%',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  badgeName: {
    fontSize: 10,
    fontWeight: '800',
    color: '#475569',
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  emptyText: {
    fontSize: 14,
    color: appTheme.textMuted,
    fontStyle: 'italic',
  },
  actionBtn: {
    backgroundColor: '#F8FAFC',
    padding: 18,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 40,
  },
  actionBtnText: {
    fontSize: 15,
    fontWeight: '800',
    color: appTheme.text,
  },
});
