import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { useAuthContext } from '@/features/auth/context/AuthContext';
import { getSchoolTeachers } from '@/features/school/services/schoolStorage';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Account } from '@/shared/types/models';

export function SchoolTeachersScreen() {
  const { account } = useAuthContext();
  const [teachers, setTeachers] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (account) {
        const data = await getSchoolTeachers(account.id);
        setTeachers(data);
      }
      setLoading(false);
    }
    load();
  }, [account]);

  function renderTeacher({ item }: { item: Account }) {
    return (
      <View style={styles.teacherCard}>
        <View style={styles.avatarWrap}>
          <Text style={styles.avatar}>👨‍🏫</Text>
        </View>
        <View style={styles.infoWrap}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>{item.email || 'No email'} • UID: {item.id}</Text>
        </View>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Teachers</Text>
        <Text style={styles.subtitle}>Manage your school's teaching staff</Text>
      </View>
      {loading ? (
        <Text style={styles.emptyText}>Loading...</Text>
      ) : teachers.length > 0 ? (
        <FlatList
          data={teachers}
          keyExtractor={t => t.id}
          renderItem={renderTeacher}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.card}>
          <Text style={styles.emptyText}>No teachers invited yet.</Text>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '900', color: appTheme.text },
  subtitle: { fontSize: 16, color: appTheme.textMuted },
  card: { backgroundColor: appTheme.surface, borderRadius: 20, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: appTheme.border },
  emptyText: { fontSize: 15, color: appTheme.textMuted, textAlign: 'center', marginTop: 20 },
  list: { paddingBottom: 40 },
  teacherCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarWrap: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatar: { fontSize: 24 },
  infoWrap: { flex: 1 },
  name: { fontSize: 17, fontWeight: '800', color: appTheme.text },
  meta: { fontSize: 13, color: appTheme.textMuted, marginTop: 2 },
});
