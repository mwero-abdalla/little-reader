import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { createClass, getClasses } from '@/features/teacher/services/classStorage';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { Class } from '@/shared/types/models';

export function TeacherClassesScreen() {
  const { account } = useAuthContext();
  const navigation = useNavigation<any>();
  
  const [classes, setClasses] = useState<Class[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('');

  useEffect(() => {
    loadClasses();
  }, [account]);

  async function loadClasses() {
    if (!account) return;
    const loaded = await getClasses(account.id);
    setClasses(loaded);
  }

  async function handleCreateClass() {
    if (!account) return;
    if (!newClassName.trim()) {
      Alert.alert('Missing name', 'Please enter a name for the class.');
      return;
    }

    try {
      await createClass(account.id, newClassName, { grade: newClassGrade });
      setNewClassName('');
      setNewClassGrade('');
      setIsCreating(false);
      loadClasses();
    } catch (e) {
      Alert.alert('Error', 'Could not create class');
    }
  }

  function renderClassItem({ item }: { item: Class }) {
    return (
      <Pressable 
        style={styles.classCard}
        onPress={() => navigation.navigate('ClassDetail', { classId: item.id, className: item.name })}
      >
        <Text style={styles.classEmoji}>📚</Text>
        <View style={styles.classInfo}>
          <Text style={styles.className}>{item.name}</Text>
          {item.grade ? <Text style={styles.classGrade}>Grade: {item.grade}</Text> : null}
        </View>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>My Classes</Text>
        {!isCreating && (
          <Pressable onPress={() => setIsCreating(true)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+ New Class</Text>
          </Pressable>
        )}
      </View>

      {isCreating && (
        <View style={styles.createCard}>
          <Text style={styles.createTitle}>Create a new class</Text>
          <TextInput
            value={newClassName}
            onChangeText={setNewClassName}
            placeholder="Class name (e.g. Grade 3A)"
            placeholderTextColor={appTheme.textMuted}
            style={styles.input}
          />
          <TextInput
            value={newClassGrade}
            onChangeText={setNewClassGrade}
            placeholder="Grade (optional)"
            placeholderTextColor={appTheme.textMuted}
            style={styles.input}
          />
          <View style={styles.createActions}>
            <Pressable onPress={() => setIsCreating(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <PrimaryButton label="Create" onPress={handleCreateClass} />
          </View>
        </View>
      )}

      {classes.length === 0 && !isCreating ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🏫</Text>
          <Text style={styles.emptyTitle}>No classes yet</Text>
          <Text style={styles.emptySubtitle}>Create your first class to start adding students.</Text>
        </View>
      ) : (
        <FlatList
          data={classes}
          keyExtractor={(c) => c.id}
          renderItem={renderClassItem}
          contentContainerStyle={styles.list}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: appTheme.text,
  },
  addBtn: {
    backgroundColor: '#FFF3EA',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.primary,
  },
  addBtnText: {
    color: appTheme.primary,
    fontWeight: '800',
    fontSize: 14,
  },
  createCard: {
    backgroundColor: appTheme.surface,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
    marginBottom: 20,
    gap: 12,
  },
  createTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  input: {
    backgroundColor: '#FFF7F2',
    borderWidth: 1,
    borderColor: appTheme.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 48,
    fontSize: 15,
  },
  createActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cancelBtnText: {
    color: appTheme.textMuted,
    fontWeight: '700',
  },
  list: {
    gap: 12,
    paddingBottom: 40,
  },
  classCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: appTheme.surface,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
  },
  classEmoji: {
    fontSize: 28,
    marginRight: 16,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: '800',
    color: appTheme.text,
  },
  classGrade: {
    fontSize: 14,
    color: appTheme.textMuted,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: appTheme.textMuted,
    fontWeight: '300',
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
