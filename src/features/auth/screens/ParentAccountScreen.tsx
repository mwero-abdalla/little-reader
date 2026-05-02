import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { Screen } from '@/shared/components/Screen';
import { appTheme } from '@/shared/constants/theme';

interface ParentAccountScreenProps {
  onBack: () => void;
}

export function ParentAccountScreen({ onBack }: ParentAccountScreenProps) {
  const { parentAccount, updateAccount, updatePassword } = useAuthContext();
  const [name, setName] = useState(parentAccount?.name ?? '');
  const [email, setEmail] = useState(parentAccount?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  async function handleSaveAccount() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      Alert.alert('Missing info', 'Please provide both parent name and email.');
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateAccount(trimmedName, undefined, trimmedEmail);
      Alert.alert('Saved', 'Parent account details updated.');
    } catch (error) {
      Alert.alert('Update failed', String(error));
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function handleChangePassword() {
    if (!currentPassword.trim() || !nextPassword.trim() || !confirmPassword.trim()) {
      Alert.alert('Missing info', 'Please fill all password fields.');
      return;
    }

    if (nextPassword.trim().length < 6) {
      Alert.alert('Weak password', 'New password must be at least 6 characters.');
      return;
    }

    if (nextPassword.trim() !== confirmPassword.trim()) {
      Alert.alert('Password mismatch', 'New password and confirmation do not match.');
      return;
    }

    setIsSavingPassword(true);
    const changed = await updatePassword(currentPassword.trim(), nextPassword.trim());
    setIsSavingPassword(false);

    if (!changed) {
      Alert.alert('Password not changed', 'Current password is incorrect.');
      return;
    }

    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
    Alert.alert('Success', 'Password updated successfully.');
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.title}>Parent account settings</Text>
        <Text style={styles.subtitle}>
          Manage parent details and password for this device.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account details</Text>
        <Text style={styles.label}>Parent name</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Parent name"
          placeholderTextColor={appTheme.textMuted}
          editable={!isSavingProfile}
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
          editable={!isSavingProfile}
          style={styles.input}
        />

        <PrimaryButton
          label={isSavingProfile ? 'Saving...' : 'Save account details'}
          onPress={handleSaveAccount}
          disabled={isSavingProfile}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Change password</Text>
        <Text style={styles.label}>Current password</Text>
        <TextInput
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Current password"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isSavingPassword}
          style={styles.input}
        />

        <Text style={styles.label}>New password</Text>
        <TextInput
          value={nextPassword}
          onChangeText={setNextPassword}
          placeholder="New password"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isSavingPassword}
          style={styles.input}
        />

        <Text style={styles.label}>Confirm new password</Text>
        <TextInput
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="Confirm new password"
          placeholderTextColor={appTheme.textMuted}
          secureTextEntry
          editable={!isSavingPassword}
          style={styles.input}
        />

        <PrimaryButton
          label={isSavingPassword ? 'Updating...' : 'Update password'}
          onPress={handleChangePassword}
          disabled={isSavingPassword}
        />
      </View>

      <PrimaryButton label="Back" tone="ghost" onPress={onBack} />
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
    fontSize: 15,
    lineHeight: 22,
    color: appTheme.textMuted,
  },
  card: {
    backgroundColor: appTheme.surface,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: appTheme.text,
    marginBottom: 2,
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
    paddingHorizontal: 14,
    fontSize: 15,
    color: appTheme.text,
  },
});
