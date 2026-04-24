import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { avatarOptions } from '@/features/profiles/constants/profileOptions';
import { appTheme } from '@/shared/constants/theme';

interface AvatarPickerProps {
  value?: string;
  onChange: (avatar: string) => void;
}

export function AvatarPicker({ value, onChange }: AvatarPickerProps) {
  return (
    <View style={styles.grid}>
      {avatarOptions.map((avatar) => {
        const selected = value === avatar;
        return (
          <Pressable
            key={avatar}
            onPress={() => onChange(avatar)}
            style={[styles.avatarButton, selected && styles.avatarButtonSelected]}
          >
            <Text style={styles.avatarText}>{avatar}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  avatarButton: {
    width: '15%',
    minWidth: 56,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    backgroundColor: appTheme.surface,
  },
  avatarButtonSelected: {
    borderColor: appTheme.primary,
    backgroundColor: '#FFE7DD',
  },
  avatarText: {
    fontSize: 28,
  },
});
