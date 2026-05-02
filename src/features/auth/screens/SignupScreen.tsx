import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { appTheme } from '@/shared/constants/theme';
import { AccountType } from '@/shared/types/models';

// ─── Account type metadata ────────────────────────────────────────────────────

interface AccountTypeOption {
  type: AccountType;
  label: string;
  emoji: string;
  description: string;
}

const ACCOUNT_TYPES: AccountTypeOption[] = [
  {
    type: 'parent',
    label: 'Parent',
    emoji: '👨‍👩‍👧',
    description: 'Add your children and assign stories',
  },
  {
    type: 'teacher',
    label: 'Teacher',
    emoji: '🧑‍🏫',
    description: 'Create classes and manage students',
  },
  {
    type: 'school',
    label: 'School',
    emoji: '🏫',
    description: 'Manage teachers, classes and all students',
  },
  {
    type: 'ngo',
    label: 'NGO',
    emoji: '🌍',
    description: 'Oversee schools, teachers or individual kids',
  },
];

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepDots({ step }: { step: 1 | 2 }) {
  return (
    <View style={styles.dots}>
      <View style={[styles.dot, step >= 1 && styles.dotActive]} />
      <View style={[styles.dot, step >= 2 && styles.dotActive]} />
    </View>
  );
}

// ─── Step 1 — pick account type ───────────────────────────────────────────────

function AccountTypePicker({
  selected,
  onSelect,
}: {
  selected: AccountType | null;
  onSelect: (type: AccountType) => void;
}) {
  return (
    <View style={styles.typeGrid}>
      {ACCOUNT_TYPES.map((opt) => {
        const isSelected = selected === opt.type;
        return (
          <Pressable
            key={opt.type}
            onPress={() => onSelect(opt.type)}
            style={[styles.typeCard, isSelected && styles.typeCardSelected]}
          >
            <Text style={styles.typeEmoji}>{opt.emoji}</Text>
            <Text style={[styles.typeLabel, isSelected && styles.typeLabelSelected]}>
              {opt.label}
            </Text>
            <Text style={styles.typeDesc}>{opt.description}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────

export function SignupScreen() {
  const { signup } = useAuthContext();

  // Step 1
  const [selectedType, setSelectedType] = useState<AccountType | null>(null);
  const [step, setStep] = useState<1 | 2>(1);

  // Step 2
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  function handleNext() {
    if (!selectedType) {
      Alert.alert('Select a role', 'Choose what kind of account you need.');
      return;
    }
    setStep(2);
  }

  async function handleSignup() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedCountry = countryCode.trim().toUpperCase();
    const trimmedPassword = password.trim();

    if (!trimmedName) {
      Alert.alert('Name required', 'Please enter your name.');
      return;
    }
    if (!trimmedEmail && !trimmedPhone) {
      Alert.alert('Contact required', 'Enter either an email or phone number.');
      return;
    }
    if (!trimmedCountry || trimmedCountry.length !== 2) {
      Alert.alert('Country required', 'Enter your 2-letter country code (e.g. KE, TZ, NG).');
      return;
    }
    if (trimmedPassword.length < 6) {
      Alert.alert('Weak password', 'Password must be at least 6 characters.');
      return;
    }
    if (trimmedPassword !== passwordConfirm.trim()) {
      Alert.alert('Password mismatch', 'Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await signup(
        selectedType!,
        trimmedName,
        trimmedPassword,
        trimmedCountry,
        trimmedEmail || undefined,
        trimmedPhone || undefined,
      );
    } catch (error) {
      Alert.alert('Signup failed', String(error));
    } finally {
      setIsLoading(false);
    }
  }

  const selectedMeta = ACCOUNT_TYPES.find((o) => o.type === selectedType);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* ── Header ── */}
      <View style={styles.hero}>
        <Text style={styles.appName}>Little Reader</Text>
        <Text style={styles.title}>
          {step === 1 ? 'Who are you?' : `${selectedMeta?.emoji}  ${selectedMeta?.label} account`}
        </Text>
        <Text style={styles.subtitle}>
          {step === 1
            ? 'Choose your role to get started.'
            : 'Fill in your details below.'}
        </Text>
        <StepDots step={step} />
      </View>

      {/* ── Step 1 — account type picker ── */}
      {step === 1 && (
        <>
          <AccountTypePicker selected={selectedType} onSelect={setSelectedType} />
          <Pressable
            onPress={handleNext}
            style={[styles.primaryBtn, !selectedType && styles.primaryBtnDisabled]}
            disabled={!selectedType}
          >
            <Text style={styles.primaryBtnText}>Continue →</Text>
          </Pressable>
        </>
      )}

      {/* ── Step 2 — details form ── */}
      {step === 2 && (
        <View style={styles.card}>
          <Text style={styles.fieldLabel}>Full name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={selectedType === 'school' ? 'School name' : selectedType === 'ngo' ? 'Organisation name' : 'Your name'}
            placeholderTextColor={appTheme.textMuted}
            style={styles.input}
            editable={!isLoading}
          />

          <Text style={styles.fieldLabel}>Email (optional if phone provided)</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={appTheme.textMuted}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            editable={!isLoading}
          />

          <Text style={styles.fieldLabel}>Phone (optional if email provided)</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="+254 700 000 000"
            placeholderTextColor={appTheme.textMuted}
            keyboardType="phone-pad"
            style={styles.input}
            editable={!isLoading}
          />

          <Text style={styles.fieldLabel}>Country code</Text>
          <TextInput
            value={countryCode}
            onChangeText={(t) => setCountryCode(t.toUpperCase().slice(0, 2))}
            placeholder="e.g. KE, TZ, NG, UG"
            placeholderTextColor={appTheme.textMuted}
            autoCapitalize="characters"
            maxLength={2}
            style={styles.input}
            editable={!isLoading}
          />

          <Text style={styles.fieldLabel}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Min 6 characters"
            placeholderTextColor={appTheme.textMuted}
            secureTextEntry
            style={styles.input}
            editable={!isLoading}
          />

          <Text style={styles.fieldLabel}>Confirm password</Text>
          <TextInput
            value={passwordConfirm}
            onChangeText={setPasswordConfirm}
            placeholder="Repeat password"
            placeholderTextColor={appTheme.textMuted}
            secureTextEntry
            style={styles.input}
            editable={!isLoading}
          />

          <Pressable
            onPress={handleSignup}
            disabled={isLoading}
            style={[styles.primaryBtn, isLoading && styles.primaryBtnDisabled]}
          >
            <Text style={styles.primaryBtnText}>
              {isLoading ? 'Creating account…' : 'Create account'}
            </Text>
          </Pressable>

          <Pressable onPress={() => setStep(1)} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Change role</Text>
          </Pressable>
        </View>
      )}

      {/* ── Privacy note ── */}
      <View style={styles.note}>
        <Text style={styles.noteText}>
          All data is stored on this device. Nothing is sent online until you connect to a server.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: appTheme.background,
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 48,
  },
  hero: {
    gap: 8,
    paddingTop: 16,
  },
  appName: {
    fontSize: 13,
    fontWeight: '800',
    color: appTheme.primary,
    letterSpacing: 1,
    textTransform: 'uppercase',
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
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  dot: {
    width: 28,
    height: 6,
    borderRadius: 3,
    backgroundColor: appTheme.border,
  },
  dotActive: {
    backgroundColor: appTheme.primary,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  typeCard: {
    width: '47%',
    backgroundColor: appTheme.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 2,
    borderColor: appTheme.border,
    gap: 6,
  },
  typeCardSelected: {
    borderColor: appTheme.primary,
    backgroundColor: '#FFF3ED',
  },
  typeEmoji: {
    fontSize: 28,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.text,
  },
  typeLabelSelected: {
    color: appTheme.primary,
  },
  typeDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: appTheme.textMuted,
  },
  card: {
    backgroundColor: appTheme.surface,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: appTheme.border,
    gap: 12,
  },
  fieldLabel: {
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
    paddingHorizontal: 16,
    fontSize: 16,
    color: appTheme.text,
  },
  primaryBtn: {
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: appTheme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnDisabled: {
    opacity: 0.45,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  backBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: appTheme.textMuted,
  },
  note: {
    padding: 14,
    backgroundColor: '#F4FFF6',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CFECD8',
  },
  noteText: {
    fontSize: 13,
    color: appTheme.textMuted,
    lineHeight: 19,
  },
});
