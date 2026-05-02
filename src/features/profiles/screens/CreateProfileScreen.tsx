import React, { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { AvatarPicker } from '@/features/profiles/components/AvatarPicker';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Profile } from '@/shared/types/models';
import { createId } from '@/shared/utils/id';

interface CreateProfileScreenProps {
  editingProfile?: Profile | null;
  onDone?: () => void;
  onDelete?: (profileId: string) => void;
}

export function CreateProfileScreen({
  editingProfile,
  onDone,
  onDelete,
}: CreateProfileScreenProps) {
  const { addProfile, updateProfile } = useProfile();
  const [name, setName] = useState(editingProfile?.name ?? '');
  const [avatar, setAvatar] = useState(editingProfile?.avatar ?? '🦊');
  const [isSaving, setIsSaving] = useState(false);

  const heading = useMemo(
    () => (editingProfile ? `Update ${editingProfile.name}'s profile` : 'Create a reader profile'),
    [editingProfile],
  );

  const buttonLabel = editingProfile ? 'Save profile' : 'Start reading';

  async function handleSave() {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Name needed', 'Please add a name before saving this profile.');
      return;
    }

    setIsSaving(true);

    const nextProfile: Profile = editingProfile
      ? { ...editingProfile, name: trimmedName, avatar }
      : {
          id: createId('profile'),
          parentId: '', // Will be set by the context
          name: trimmedName,
          avatar,
          totalXP: 0,
          badges: [],
          createdAt: Date.now(),
        };

    if (editingProfile) {
      await updateProfile(nextProfile);
    } else {
      await addProfile(nextProfile);
    }

    setIsSaving(false);
    onDone?.();
  }

  function handleDelete() {
    if (!editingProfile || !onDelete) {
      return;
    }

    Alert.alert(
      'Delete profile',
      `Remove ${editingProfile.name}'s profile from this device?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(editingProfile.id),
        },
      ],
    );
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>{heading}</Text>
        <Text style={styles.subtitle}>
          Each child gets their own stories, practice, and progress.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Child name</Text>
        <TextInput
          placeholder="Amina"
          placeholderTextColor={appTheme.textMuted}
          value={name}
          onChangeText={setName}
          style={styles.input}
        />

        <Text style={styles.label}>Pick an avatar</Text>
        <AvatarPicker value={avatar} onChange={setAvatar} />

        <PrimaryButton
          label={isSaving ? 'Saving...' : buttonLabel}
          onPress={handleSave}
          disabled={isSaving}
          style={styles.saveButton}
        />

        {editingProfile && onDelete ? (
          <PrimaryButton
            label="Delete profile"
            tone="danger"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
        ) : null}

        {onDone ? (
          <PrimaryButton label="Back" tone="ghost" onPress={onDone} style={styles.backButton} />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: appTheme.text,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    color: appTheme.textMuted,
  },
  card: {
    backgroundColor: appTheme.surface,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 14,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: appTheme.text,
  },
  input: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: '#FFF7F2',
    borderWidth: 1,
    borderColor: appTheme.border,
    paddingHorizontal: 16,
    fontSize: 16,
    color: appTheme.text,
  },
  saveButton: {
    marginTop: 12,
  },
  deleteButton: {
    marginTop: 6,
  },
  backButton: {
    marginTop: 2,
  },
});
