import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';

import { appTheme } from '@/shared/constants/theme';

interface PrimaryButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  tone?: 'primary' | 'secondary' | 'ghost' | 'danger';
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  label,
  tone = 'primary',
  style,
  ...props
}: PrimaryButtonProps) {
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.base,
        toneStyles[tone],
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text style={[styles.label, textToneStyles[tone]]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
  },
});

const toneStyles = StyleSheet.create({
  primary: {
    backgroundColor: appTheme.primary,
    borderColor: appTheme.primary,
  },
  secondary: {
    backgroundColor: appTheme.secondary,
    borderColor: appTheme.secondary,
  },
  ghost: {
    backgroundColor: appTheme.surface,
    borderColor: appTheme.border,
  },
  danger: {
    backgroundColor: '#FFF1F1',
    borderColor: '#F4B9B9',
  },
});

const textToneStyles = StyleSheet.create({
  primary: {
    color: '#FFFFFF',
  },
  secondary: {
    color: '#FFFFFF',
  },
  ghost: {
    color: appTheme.text,
  },
  danger: {
    color: appTheme.danger,
  },
});
