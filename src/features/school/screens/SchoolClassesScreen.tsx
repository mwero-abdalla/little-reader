import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { useAuthContext } from '@/features/auth/context/AuthContext';
import { getSchoolClasses } from '@/features/school/services/schoolStorage';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Class } from '@/shared/types/models';

export function SchoolClassesScreen() {
  const { account } = useAuthContext();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (account) {
        const data = await getSchoolClasses(account.id);
        setClasses(data);
      }
      setLoading(false);
    }
    load();
  }, [account]);

  function renderClass({ item }: { item: Class }) {
    return (
      <View style={styles.classCard}>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>📚</Text>
        </View>
        <View style={styles.infoWrap}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>Grade: {item.grade || 'N/A'} • {item.academicYear || 'Current'}</Text>
        </View>
      </View>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Classes</Text>
        <Text style={styles.subtitle}>View all classes in your school</Text>
      </View>
      {loading ? (
        <Text style={styles.emptyText}>Loading...</Text>
      ) : classes.length > 0 ? (
        <FlatList
          data={classes}
          keyExtractor={c => c.id}
          renderItem={renderClass}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.card}>
          <Text style={styles.emptyText}>No classes created yet.</Text>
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
  classCard: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconWrap: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#F0FDF4', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  icon: { fontSize: 24 },
  infoWrap: { flex: 1 },
  name: { fontSize: 17, fontWeight: '800', color: appTheme.text },
  meta: { fontSize: 13, color: appTheme.textMuted, marginTop: 2 },
});
