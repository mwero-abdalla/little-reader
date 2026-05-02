import React, { useState, useMemo } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, Switch } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Kid } from '@/shared/types/models';
import { db } from '@/shared/storage/db';
import { getKidsForAccount } from '@/features/profiles/services/kidStorage';
import { getClassKidIds } from '@/features/teacher/services/classStorage';

export function TeacherLeaderboardScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  
  const classId = route.params?.classId;
  const className = route.params?.className || 'Class';

  const [students, setStudents] = useState<Kid[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    loadData();
  }, [classId]);

  async function loadData() {
    if (!classId) return;
    setLoading(true);

    const kidIdsInClass = await getClassKidIds(classId);
    const allKids = await db.getAllAsync<any>(`SELECT * FROM kids`);
    const classKids = allKids
      .filter(k => kidIdsInClass.includes(k.id))
      .sort((a, b) => b.totalXP - a.totalXP);

    setStudents(classKids);
    setLoading(false);
  }

  const getDisplayName = (name: string) => {
    if (!isAnonymous) return name;
    return name.split(' ').map(n => n[0]).join('.') + '.';
  };

  const renderItem = ({ item, index }: { item: Kid, index: number }) => {
    const isTop3 = index < 3;
    const colors = ['#FFD700', '#C0C0C0', '#CD7F32']; // Gold, Silver, Bronze

    return (
      <View style={styles.row}>
        <View style={styles.rankWrap}>
          {isTop3 ? (
            <Text style={[styles.trophy, { color: colors[index] }]}>🏆</Text>
          ) : (
            <Text style={styles.rankNum}>{index + 1}</Text>
          )}
        </View>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatar}>{item.avatar || '👶'}</Text>
        </View>
        <Text style={styles.name} numberOfLines={1}>{getDisplayName(item.name)}</Text>
        <Text style={styles.xp}>{item.totalXP} XP</Text>
      </View>
    );
  };

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>XP Heroes</Text>
          <Text style={styles.subtitle}>{className} Leaderboard</Text>
        </View>
      </View>

      <View style={styles.privacyCard}>
        <View>
          <Text style={styles.privacyTitle}>Classroom Mode</Text>
          <Text style={styles.privacyDesc}>Hide full names for public display</Text>
        </View>
        <Switch 
          value={isAnonymous} 
          onValueChange={setIsAnonymous}
          trackColor={{ false: '#CBD5E1', true: '#818CF8' }}
          thumbColor={isAnonymous ? '#6366F1' : '#F1F5F9'}
        />
      </View>

      <FlatList
        data={students}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={() => (
           <View style={styles.listHeader}>
              <Text style={styles.listHeaderText}>Rank</Text>
              <Text style={[styles.listHeaderText, { flex: 1, marginLeft: 64 }]}>Student</Text>
              <Text style={styles.listHeaderText}>Experience</Text>
           </View>
        )}
      />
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
  titleWrap: {
    flex: 1,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: appTheme.text,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 24,
  },
  privacyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: appTheme.text,
  },
  privacyDesc: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  list: {
    paddingBottom: 40,
  },
  listHeader: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  listHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  rankWrap: {
    width: 40,
    alignItems: 'center',
  },
  trophy: {
    fontSize: 24,
  },
  rankNum: {
    fontSize: 16,
    fontWeight: '900',
    color: '#94A3B8',
  },
  avatarWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },
  avatar: {
    fontSize: 20,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  xp: {
    fontSize: 15,
    fontWeight: '900',
    color: appTheme.primary,
  }
});
