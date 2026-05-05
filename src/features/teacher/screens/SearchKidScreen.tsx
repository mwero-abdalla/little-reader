import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { createKid, searchKidByUid } from '@/features/profiles/services/kidStorage';
import { enrolKidInClass } from '@/features/teacher/services/classStorage';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { Kid } from '@/shared/types/models';

export function SearchKidScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { account } = useAuthContext();
  const classId = route.params?.classId;

  // Search state
  const [searchUid, setSearchUid] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [foundKid, setFoundKid] = useState<Kid | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);

  // Create state (fallback)
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newKidName, setNewKidName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  async function handleSearch() {
    if (!account) return;
    const trimmed = searchUid.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setSearchAttempted(true);
    setFoundKid(null);

    // In Phase 2 this only searches the local device kids.
    const kid = await searchKidByUid(trimmed, account.id);
    
    setFoundKid(kid);
    setIsSearching(false);
  }

  async function handleEnrol(kidId: string) {
    if (!account || !classId) return;
    setIsSaving(true);
    try {
      await enrolKidInClass(classId, kidId, account.id);
      Alert.alert('Success', 'Student added to class!');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Failed to enrol student.');
      setIsSaving(false);
    }
  }

  async function handleCreateNew() {
    if (!account || !classId) return;
    if (!newKidName.trim()) {
      Alert.alert('Missing name', 'Please enter the student\'s name.');
      return;
    }

    setIsSaving(true);
    try {
      // Create the kid locally
      const kid = await createKid(account.id, account.type, newKidName, account.countryCode);
      // Enrol them in the class
      await enrolKidInClass(classId, kid.id, account.id);
      
      Alert.alert('Success', 'New student created and added!');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', 'Failed to create student.');
      setIsSaving(false);
    }
  }

  if (isCreatingNew) {
    return (
      <Screen>
        <View style={styles.header}>
          <Pressable onPress={() => setIsCreatingNew(false)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>←</Text>
          </Pressable>
          <Text style={styles.title}>New Student</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Student name</Text>
          <TextInput
            value={newKidName}
            onChangeText={setNewKidName}
            placeholder="E.g. John Doe"
            placeholderTextColor={appTheme.textMuted}
            style={styles.input}
            editable={!isSaving}
          />
          <PrimaryButton 
            label={isSaving ? 'Saving...' : 'Create & Add to Class'} 
            onPress={handleCreateNew} 
            disabled={isSaving}
          />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title}>Add Student</Text>
      </View>

      <Text style={styles.subtitle}>
        Search for a student using their unique ID (UID).
      </Text>

      <View style={styles.searchBar}>
        <TextInput
          value={searchUid}
          onChangeText={setSearchUid}
          placeholder="e.g. kid-KE-a3f9b2"
          placeholderTextColor={appTheme.textMuted}
          style={styles.searchInput}
          autoCapitalize="none"
          onSubmitEditing={handleSearch}
        />
        <Pressable 
          style={[styles.searchBtn, !searchUid.trim() && styles.searchBtnDisabled]}
          onPress={handleSearch}
          disabled={!searchUid.trim() || isSearching}
        >
          <Text style={styles.searchBtnText}>Search</Text>
        </Pressable>
      </View>

      {/* Search Results */}
      {isSearching && (
        <Text style={styles.loadingText}>Searching...</Text>
      )}

      {!isSearching && searchAttempted && foundKid && (
        <View style={styles.resultCard}>
          <Text style={styles.resultLabel}>Student found:</Text>
          <View style={styles.studentInfo}>
            <Text style={styles.avatarEmoji}>{foundKid.avatar || '👦'}</Text>
            <View style={styles.studentDetails}>
              <Text style={styles.studentName}>{foundKid.name}</Text>
              <Text style={styles.studentUid}>{foundKid.id}</Text>
            </View>
          </View>
          <PrimaryButton 
            label="Add to class" 
            onPress={() => handleEnrol(foundKid.id)} 
            disabled={isSaving}
          />
        </View>
      )}

      {!isSearching && searchAttempted && !foundKid && (
        <View style={styles.notFoundCard}>
          <Text style={styles.notFoundEmoji}>🤷</Text>
          <Text style={styles.notFoundTitle}>Student not found</Text>
          <Text style={styles.notFoundText}>
            We couldn't find a student with that UID on this device.
          </Text>
          <Pressable onPress={() => setIsCreatingNew(true)} style={styles.createNewBtn}>
            <Text style={styles.createNewBtnText}>Create new student instead</Text>
          </Pressable>
        </View>
      )}

      {!searchAttempted && (
        <Pressable onPress={() => setIsCreatingNew(true)} style={styles.quickCreateBtn}>
          <Text style={styles.quickCreateText}>Or create a brand new student</Text>
        </Pressable>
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
  subtitle: {
    fontSize: 16,
    color: appTheme.textMuted,
    lineHeight: 24,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  searchInput: {
    flex: 1,
    height: 54,
    backgroundColor: '#FFF7F2',
    borderWidth: 1,
    borderColor: appTheme.border,
    borderRadius: 18,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: 'monospace',
  },
  searchBtn: {
    backgroundColor: appTheme.primary,
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 18,
  },
  searchBtnDisabled: {
    opacity: 0.5,
  },
  searchBtnText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 16,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: appTheme.textMuted,
    fontSize: 16,
  },
  resultCard: {
    backgroundColor: '#F4FFF6',
    borderWidth: 1,
    borderColor: '#CFECD8',
    borderRadius: 20,
    padding: 16,
    gap: 16,
  },
  resultLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2A7A3F',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 40,
    marginRight: 16,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '900',
    color: appTheme.text,
  },
  studentUid: {
    fontSize: 14,
    color: appTheme.textMuted,
    fontFamily: 'monospace',
    marginTop: 4,
  },
  notFoundCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: appTheme.surface,
    borderWidth: 1,
    borderColor: appTheme.border,
    borderRadius: 20,
    marginTop: 10,
  },
  notFoundEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  notFoundTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: appTheme.text,
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    color: appTheme.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  createNewBtn: {
    backgroundColor: '#FFF3EA',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: appTheme.primary,
  },
  createNewBtnText: {
    color: appTheme.primary,
    fontWeight: '800',
    fontSize: 15,
  },
  quickCreateBtn: {
    alignItems: 'center',
    padding: 16,
    marginTop: 10,
  },
  quickCreateText: {
    color: appTheme.primary,
    fontWeight: '700',
    fontSize: 15,
  },
  card: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.text,
  },
  input: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: '#FFF7F2',
    borderWidth: 1,
    borderColor: appTheme.border,
    paddingHorizontal: 16,
    fontSize: 16,
    color: appTheme.text,
  },
});
