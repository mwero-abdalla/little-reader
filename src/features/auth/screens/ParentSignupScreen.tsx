import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

export function ParentSignupScreen() {
  const { signup } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSignup() {
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    const trimmedName = name.trim();

    if (!trimmedEmail || !trimmedPassword || !trimmedName || !passwordConfirm.trim()) {
      Alert.alert('Missing info', 'Please fill in all fields.');
      return;
    }

    if (trimmedPassword !== passwordConfirm.trim()) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    if (trimmedPassword.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      await signup(trimmedEmail, trimmedPassword, trimmedName);
    } catch (error) {
      Alert.alert('Signup failed', String(error));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>Welcome to Little Reader</Text>
        <Text style={styles.subtitle}>Create your parent account to start adding children.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Your name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Parent name"
          placeholderTextColor={appTheme.textMuted}
          editable={!isLoading}
          style={styles.input}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={appTheme.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!isLoading}
          style={styles.input}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Min 6 characters"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isLoading}
          style={styles.input}
        />

        <Text style={styles.label}>Confirm password</Text>
        <TextInput
          value={passwordConfirm}
          onChangeText={setPasswordConfirm}
          placeholder="Confirm password"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isLoading}
          style={styles.input}
        />

        <PrimaryButton
          label={isLoading ? 'Creating account...' : 'Create account'}
          onPress={handleSignup}
          disabled={isLoading}
        />
      </View>

      <View style={styles.note}>
        <Text style={styles.noteText}>
          Your account stores all your children's reading progress securely on this phone.
        </Text>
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
  note: {
    marginTop: 20,
    padding: 12,
    backgroundColor: '#F4FFF6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CFECD8',
  },
  noteText: {
    fontSize: 14,
    color: appTheme.textMuted,
    lineHeight: 20,
  },
});
