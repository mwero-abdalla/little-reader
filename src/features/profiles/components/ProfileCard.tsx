import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getProfileTheme } from '@/features/profiles/constants/profileOptions';
import { Profile } from '@/shared/types/models';

interface ProfileCardProps {
  profile: Profile;
  isActive: boolean;
  onPress: () => void;
  onEdit?: () => void;
}

export function ProfileCard({ profile, isActive, onPress, onEdit }: ProfileCardProps) {
  const theme = getProfileTheme(profile.id);

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: theme.card, borderColor: isActive ? theme.accent : 'transparent' },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.avatar}>{profile.avatar ?? '⭐'}</Text>
        {onEdit ? (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onEdit();
            }}
            style={[styles.editButton, { backgroundColor: theme.background }]}
          >
            <Text style={[styles.editButtonText, { color: theme.text }]}>Edit</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.name, { color: theme.text }]}>{profile.name}</Text>
      <Text style={[styles.caption, { color: theme.text }]}>
        {isActive ? 'Ready to read' : 'Tap to switch in'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    minHeight: 170,
    borderRadius: 24,
    padding: 18,
    borderWidth: 3,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  avatar: {
    fontSize: 40,
  },
  editButton: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  editButtonText: {
    fontWeight: '700',
    fontSize: 13,
  },
  name: {
    fontSize: 21,
    fontWeight: '800',
  },
  caption: {
    fontSize: 14,
    fontWeight: '600',
  },
});
