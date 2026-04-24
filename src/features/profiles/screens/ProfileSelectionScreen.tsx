import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ProfileCard } from '@/features/profiles/components/ProfileCard';
import { CreateProfileScreen } from '@/features/profiles/screens/CreateProfileScreen';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Profile } from '@/shared/types/models';

export function ProfileSelectionScreen() {
  const { profiles, activeProfile, setActiveProfile, deleteProfile } = useProfile();
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  if (showCreate || editingProfile) {
    return (
      <CreateProfileScreen
        editingProfile={editingProfile}
        onDone={() => {
          setShowCreate(false);
          setEditingProfile(null);
        }}
        onDelete={async (profileId) => {
          await deleteProfile(profileId);
          setEditingProfile(null);
        }}
      />
    );
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>Choose your profile</Text>
        <Text style={styles.subtitle}>
          Pick a reader to keep stories, practice, and progress separate.
        </Text>
      </View>

      <View style={styles.grid}>
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isActive={activeProfile?.id === profile.id}
            onPress={() => setActiveProfile(profile.id)}
            onEdit={() => setEditingProfile(profile)}
          />
        ))}
      </View>

      <PrimaryButton
        label="Add Profile"
        tone="secondary"
        onPress={() => setShowCreate(true)}
        style={styles.addButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 10,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: appTheme.text,
  },
  subtitle: {
    fontSize: 16,
    color: appTheme.textMuted,
    lineHeight: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  addButton: {
    marginTop: 6,
  },
});
