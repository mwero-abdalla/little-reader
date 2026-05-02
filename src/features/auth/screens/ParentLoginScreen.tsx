import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

export function ParentLoginScreen() {
  const { parentAccount, login } = useAuthContext();
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          {parentAccount?.name}, enter your password to continue.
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
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <PrimaryButton
          label={isLoading ? 'Unlocking...' : 'Unlock'}
          onPress={handleLogin}
          disabled={isLoading}
        />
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
});
