import React, { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { getClassKidIds } from '@/features/teacher/services/classStorage';
import { getKidsForAccount } from '@/features/profiles/services/kidStorage';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Kid } from '@/shared/types/models';

export function ClassDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { account } = useAuthContext();
  
  const classId = route.params?.classId;
  const className = route.params?.className || 'Class Details';

  const [students, setStudents] = useState<Kid[]>([]);

  useEffect(() => {
    // Refresh when screen is focused (in case a kid was added)
    const unsubscribe = navigation.addListener('focus', () => {
      loadStudents();
    });
    loadStudents();
    return unsubscribe;
  }, [navigation, classId, account]);

  async function loadStudents() {
    if (!account || !classId) return;
    
    // In a real database this would be a JOIN or structured query.
    // Here we get all kids this teacher knows about, and filter by classKidIds.
    const kidIdsInClass = await getClassKidIds(classId);
    const allKids = await getKidsForAccount(account.id);
    
    const classKids = allKids.filter(k => kidIdsInClass.includes(k.id));
    setStudents(classKids);
  }

  function renderStudent({ item }: { item: Kid }) {
    return (
      <View style={styles.studentCard}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarEmoji}>{item.avatar || '👦'}</Text>
        </View>
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentUid}>{item.id}</Text>
        </View>
        <Pressable style={styles.optionsBtn}>
          <Text style={styles.optionsText}>⋮</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{className}</Text>
      </View>

      <View style={styles.toolbar}>
        <Text style={styles.studentCount}>
          {students.length} {students.length === 1 ? 'Student' : 'Students'}
        </Text>
        <View style={styles.toolbarActions}>
          <Pressable 
            style={[styles.toolBtn, styles.dashboardBtn]}
            onPress={() => navigation.navigate('TeacherClassDashboard', { classId, className })}
          >
            <Text style={[styles.toolBtnText, styles.dashboardBtnText]}>📊 Dashboard</Text>
          </Pressable>
          <Pressable 
            style={[styles.toolBtn, styles.addBtn]}
            onPress={() => navigation.navigate('SearchKid', { classId })}
          >
            <Text style={styles.toolBtnText}>+ Add Student</Text>
          </Pressable>
        </View>
      </View>

      {students.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🎒</Text>
          <Text style={styles.emptyTitle}>Class is empty</Text>
          <Text style={styles.emptySubtitle}>Tap "Add Student" to enroll kids into this class.</Text>
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(k) => k.id}
          renderItem={renderStudent}
          contentContainerStyle={styles.list}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    marginBottom: 8,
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
    flex: 1,
    fontSize: 28,
    fontWeight: '900',
    color: appTheme.text,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  studentCount: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.textMuted,
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dashboardBtn: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addBtn: {
    backgroundColor: appTheme.primary,
  },
  toolBtnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 12,
  },
  dashboardBtnText: {
    color: '#475569',
  },
  list: {
    gap: 12,
    paddingBottom: 40,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.surface,
    padding: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF3EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarEmoji: {
    fontSize: 24,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: '800',
    color: appTheme.text,
  },
  studentUid: {
    fontSize: 12,
    color: appTheme.textMuted,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  optionsBtn: {
    padding: 12,
  },
  optionsText: {
    fontSize: 24,
    color: appTheme.textMuted,
    fontWeight: '800',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: appTheme.textMuted,
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 22,
  },
});
