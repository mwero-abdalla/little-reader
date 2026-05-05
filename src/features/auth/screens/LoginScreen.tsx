import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';
import { AccountType } from '@/shared/types/models';

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  parent: 'Parent',
  teacher: 'Teacher',
  school: 'School',
  ngo: 'NGO',
};

const ACCOUNT_TYPE_EMOJIS: Record<AccountType, string> = {
  parent: '👨‍👩‍👧',
  teacher: '🧑‍🏫',
  school: '🏫',
  ngo: '🌍',
};

export function LoginScreen() {
  const { account, login } = useAuthContext();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const typeLabel = account?.type ? ACCOUNT_TYPE_LABELS[account.type] : 'account';
  const typeEmoji = account?.type ? ACCOUNT_TYPE_EMOJIS[account.type] : '👤';

  async function handleLogin() {
    const trimmed = password.trim();
    if (!trimmed) {
      setError('Enter your password to continue.');
      return;
    }

    setError('');
    setIsLoading(true);
    const success = await login(trimmed);
    setIsLoading(false);

    if (!success) {
      setError('Incorrect password. Please try again.');
      setPassword('');
    }
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.emoji}>{typeEmoji}</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          {account?.name
            ? `${account.name} · ${typeLabel}`
            : `Sign in to your ${typeLabel} account`}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Enter password"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isLoading}
          style={styles.input}
          onSubmitEditing={handleLogin}
          returnKeyType="done"
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Pressable
          onPress={handleLogin}
          disabled={isLoading}
          style={({ pressed }) => [
            styles.primaryBtn,
            (isLoading || pressed) && styles.primaryBtnPressed,
          ]}
        >
          <Text style={styles.primaryBtnText}>
            {isLoading ? 'Unlocking…' : 'Unlock'}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 8,
    paddingTop: 8,
    marginBottom: 4,
  },
  emoji: {
    fontSize: 40,
  },
  title: {
    fontSize: 32,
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
  errorText: {
    fontSize: 14,
    color: appTheme.danger,
    fontWeight: '700',
  },
  primaryBtn: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: appTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
