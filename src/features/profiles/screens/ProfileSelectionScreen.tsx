import React, { useState } from 'react';
import { StyleSheet, Text, View, Image } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { ParentAccountScreen } from '@/features/auth/screens/ParentAccountScreen';
import { ProfileCard } from '@/features/profiles/components/ProfileCard';
import { CreateProfileScreen } from '@/features/profiles/screens/CreateProfileScreen';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { Profile } from '@/shared/types/models';

export function ProfileSelectionScreen() {
  const { parentAccount, logout } = useAuthContext();
  const { profiles, activeProfile, setActiveProfile, deleteProfile } = useProfile();
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showAccountSettings, setShowAccountSettings] = useState(false);

  if (showAccountSettings) {
    return <ParentAccountScreen onBack={() => setShowAccountSettings(false)} />;
  }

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
      <Image
        source={require('../../../../assets/branding/splash.png')}
        style={[StyleSheet.absoluteFillObject, styles.bgPattern]}
        blurRadius={20}
      />
      <View style={styles.hero}>
        <Text style={styles.title}>{parentAccount?.name ? `${parentAccount.name}'s kids` : 'Choose a child profile'}</Text>
        <Text style={styles.subtitle}>
          Add one or more child profiles and pick who is reading now.
        </Text>
        <PrimaryButton
          label="Parent account settings"
          tone="ghost"
          onPress={() => setShowAccountSettings(true)}
        />
        <PrimaryButton label="Parent sign out" tone="ghost" onPress={logout} />
      </View>

      <View style={styles.grid}>
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            isActive={activeProfile?.id === profile.id}
            xp={profile.totalXP}
            badgeCount={profile.badges?.length || 0}
            onPress={() => setActiveProfile(profile.id)}
            onEdit={() => setEditingProfile(profile)}
          />
        ))}
      </View>

      <PrimaryButton
        label="Add Child Profile"
        tone="secondary"
        onPress={() => setShowCreate(true)}
        style={styles.addButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  bgPattern: {
    opacity: 0.15,
    resizeMode: 'cover',
  },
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
