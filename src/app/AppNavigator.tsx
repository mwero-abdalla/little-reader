import React, { useEffect, useState } from 'react';
import { NavigationContainer, DefaultTheme, useNavigation } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthContext } from '@/features/auth/context/AuthContext';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { SignupScreen } from '@/features/auth/screens/SignupScreen';
import { NgoRootScreen } from '@/features/ngo/screens/NgoRootScreen';
import { PracticeScreen } from '@/features/practice/screens/PracticeScreen';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { CreateProfileScreen } from '@/features/profiles/screens/CreateProfileScreen';
import { ProfileSelectionScreen } from '@/features/profiles/screens/ProfileSelectionScreen';
import { ProgressScreen } from '@/features/progress/screens/ProgressScreen';
import { PhonicsLessonScreen } from '@/features/curriculum/screens/PhonicsLessonScreen';
import { SightWordLessonScreen } from '@/features/curriculum/screens/SightWordLessonScreen';
import { StoryReaderScreen } from '@/features/curriculum/screens/StoryReaderScreen';
import { AwardsScreen } from '@/features/profiles/screens/AwardsScreen';
import { SchoolRootScreen } from '@/features/school/screens/SchoolRootScreen';
import { SchoolTeachersScreen } from '@/features/school/screens/SchoolTeachersScreen';
import { SchoolClassesScreen } from '@/features/school/screens/SchoolClassesScreen';
import { LibraryScreen } from '@/features/stories/screens/LibraryScreen';
import { ReadingScreen } from '@/features/stories/screens/ReadingScreen';
import { ClassDetailScreen } from '@/features/teacher/screens/ClassDetailScreen';
import { SearchKidScreen } from '@/features/teacher/screens/SearchKidScreen';
import { TeacherClassesScreen } from '@/features/teacher/screens/TeacherClassesScreen';
import { TeacherClassDashboardScreen } from '@/features/teacher/screens/TeacherClassDashboardScreen';
import { TeacherStudentDetailScreen } from '@/features/teacher/screens/TeacherStudentDetailScreen';
import { TeacherLeaderboardScreen } from '@/features/teacher/screens/TeacherLeaderboardScreen';
import { TeacherRootScreen } from '@/features/teacher/screens/TeacherRootScreen';
import { TeacherReviewQueueScreen } from '@/features/teacher/screens/TeacherReviewQueueScreen';
import { LoadingView } from '@/shared/components/LoadingView';
import { appTheme } from '@/shared/constants/theme';
import { Story } from '@/shared/types/models';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// ─── Shared nav theme ─────────────────────────────────────────────────────────

const NAV_THEME = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: appTheme.background,
    card: appTheme.background,
    text: appTheme.text,
    border: appTheme.border,
    primary: appTheme.primary,
  },
};

function NavigationWrapper({ children }: { children: React.ReactNode }) {
  return (
    <NavigationContainer theme={NAV_THEME}>
      {children}
    </NavigationContainer>
  );
}

// ─── Parent flow ──────────────────────────────────────────────────────────────

function HeaderActions({
  clearActiveProfile,
  avatar,
}: {
  clearActiveProfile: () => void;
  avatar?: string;
}) {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.headerActions}>
      <Pressable onPress={() => navigation.navigate('Progress')} style={styles.dashboardButton}>
        <Text style={styles.switchText}>Parent dashboard</Text>
      </Pressable>
      <Pressable onPress={clearActiveProfile} style={styles.switchButton}>
        <Text style={styles.switchText}>{avatar ?? '⭐'} Switch</Text>
      </Pressable>
    </View>
  );
}

function ParentMainTabs({ onOpenStory }: { onOpenStory: (story: Story) => void }) {
  const { activeProfile, clearActiveProfile } = useProfile();
  const insets = useSafeAreaInsets();

  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.background },
        headerTitleStyle: { fontWeight: '800', color: appTheme.text },
        tabBarStyle: {
          backgroundColor: '#FFF3EA',
          borderTopColor: appTheme.border,
          height: 72,
          paddingBottom: 10 + insets.bottom,
          paddingTop: 10,
        },
        headerRight: () => (
          <HeaderActions
            clearActiveProfile={clearActiveProfile}
            avatar={activeProfile?.avatar}
          />
        ),
      }}
    >
      <Tabs.Screen name="Library" options={{ title: '📚 Library' }}>
        {() => <LibraryScreen onOpenStory={onOpenStory} />}
      </Tabs.Screen>
      <Tabs.Screen name="Practice" options={{ title: '🎮 Practice' }} component={PracticeScreen} />
      <Tabs.Screen name="Progress" options={{ title: '📊 Progress' }} component={ProgressScreen} />
    </Tabs.Navigator>
  );
}

function ParentStack({ onOpenStory }: { onOpenStory: (story: Story) => void }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ParentMainTabs">
        {() => <ParentMainTabs onOpenStory={onOpenStory} />}
      </Stack.Screen>
      <Stack.Screen name="PhonicsLesson" component={PhonicsLessonScreen} />
      <Stack.Screen name="SightWordLesson" component={SightWordLessonScreen} />
      <Stack.Screen name="StoryReader" component={StoryReaderScreen} />
      <Stack.Screen name="Awards" component={AwardsScreen} />
    </Stack.Navigator>
  );
}

function ParentRootFlow() {
  const { profiles, activeProfile } = useProfile();
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  useEffect(() => {
    setSelectedStory(null);
  }, [activeProfile?.id]);

  if (!profiles.length) {
    return <CreateProfileScreen />;
  }

  if (!activeProfile) {
    return <ProfileSelectionScreen />;
  }

  if (selectedStory) {
    return <ReadingScreen story={selectedStory} onBack={() => setSelectedStory(null)} />;
  }

  return <ParentStack onOpenStory={setSelectedStory} />;
}

// ─── Teacher flow ─────────────────────────────────────────────────────────────

function TeacherClassesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TeacherClasses" component={TeacherClassesScreen} />
      <Stack.Screen name="ClassDetail" component={ClassDetailScreen} />
      <Stack.Screen name="TeacherClassDashboard" component={TeacherClassDashboardScreen} />
      <Stack.Screen name="TeacherStudentDetail" component={TeacherStudentDetailScreen} />
      <Stack.Screen name="TeacherLeaderboard" component={TeacherLeaderboardScreen} />
      <Stack.Screen name="SearchKid" component={SearchKidScreen} />
    </Stack.Navigator>
  );
}

function TeacherRootFlow() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.background },
        headerTitleStyle: { fontWeight: '800', color: appTheme.text },
        tabBarStyle: {
          backgroundColor: '#FFF3EA',
          borderTopColor: appTheme.border,
        },
      }}
    >
      <Tabs.Screen
        name="ClassesTab"
        component={TeacherClassesStack}
        options={{ title: '📚 Classes' }}
      />
      <Tabs.Screen
        name="TeacherHome"
        component={TeacherRootScreen}
        options={{ title: '📊 Dashboard' }}
      />
      <Tabs.Screen
        name="TeacherReview"
        component={TeacherReviewQueueScreen}
        options={{ title: '🎧 Review' }}
      />
    </Tabs.Navigator>
  );
}

// ─── School flow ──────────────────────────────────────────────────────────────

function SchoolRootFlow() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.background },
        headerTitleStyle: { fontWeight: '800', color: appTheme.text },
        tabBarStyle: {
          backgroundColor: '#FFF3EA',
          borderTopColor: appTheme.border,
        },
      }}
    >
      <Tabs.Screen
        name="SchoolHome"
        component={SchoolRootScreen}
        options={{ title: '🏫 Dashboard' }}
      />
      <Tabs.Screen
        name="SchoolTeachers"
        component={SchoolTeachersScreen}
        options={{ title: '👨‍🏫 Teachers' }}
      />
      <Tabs.Screen
        name="SchoolClasses"
        component={SchoolClassesScreen}
        options={{ title: '📚 Classes' }}
      />
    </Tabs.Navigator>
  );
}

// ─── NGO flow ─────────────────────────────────────────────────────────────────

function NgoRootFlow() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.background },
        headerTitleStyle: { fontWeight: '800', color: appTheme.text },
        tabBarStyle: {
          backgroundColor: '#FFF3EA',
          borderTopColor: appTheme.border,
        },
      }}
    >
      <Tabs.Screen
        name="NgoHome"
        component={NgoRootScreen}
        options={{ title: '🌍 Dashboard' }}
      />
    </Tabs.Navigator>
  );
}

// ─── Root navigator ───────────────────────────────────────────────────────────

export function AppNavigator() {
  const { isHydrating: isAuthHydrating, account, accountType, isLoggedIn } = useAuthContext();
  const { isHydrating: isProfileHydrating } = useProfile();

  if (isAuthHydrating || isProfileHydrating) {
    return <LoadingView />;
  }

  // ── No account on this device → signup ──────────────────────────────────────
  if (!account) {
    return (
      <NavigationWrapper>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Signup" component={SignupScreen} />
        </Stack.Navigator>
      </NavigationWrapper>
    );
  }

  // ── Account exists but not logged in → login ─────────────────────────────────
  if (!isLoggedIn) {
    return (
      <NavigationWrapper>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      </NavigationWrapper>
    );
  }

  // ── Logged in — branch by account type ───────────────────────────────────────
  return (
    <NavigationWrapper>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {accountType === 'teacher' ? (
          <Stack.Screen name="TeacherRoot" component={TeacherRootFlow} />
        ) : accountType === 'school' ? (
          <Stack.Screen name="SchoolRoot" component={SchoolRootFlow} />
        ) : accountType === 'ngo' ? (
          <Stack.Screen name="NgoRoot" component={NgoRootFlow} />
        ) : (
          // parent (default — preserves all existing behaviour)
          <Stack.Screen name="ParentRoot" component={ParentRootFlow} />
        )}
      </Stack.Navigator>
    </NavigationWrapper>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dashboardButton: {
    backgroundColor: '#F7E9DE',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: appTheme.border,
  },
  switchButton: {
    backgroundColor: '#FFF3EA',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: appTheme.border,
  },
  switchText: {
    fontSize: 13,
    fontWeight: '800',
    color: appTheme.text,
  },
});
