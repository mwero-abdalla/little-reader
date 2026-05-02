import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, ScrollView, Image } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { demoStories } from '@/features/curriculum/data/stories';
import { markUnitCompleted } from '@/features/curriculum/services/curriculumStorage';
import { useProfile } from '@/features/profiles/hooks/useProfile';
import { Screen } from '@/shared/components/Screen';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { playAudio } from '@/shared/utils/audio';

export function StoryReaderScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { activeProfile } = useProfile();
  
  const storyId = route.params?.storyId;
  const story = demoStories.find(s => s.id === storyId);

  const [completed, setCompleted] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizSuccess, setQuizSuccess] = useState(false);

  if (!story || !activeProfile) {
    return (
      <Screen>
        <Text>Story not found.</Text>
      </Screen>
    );
  }

  function handleTapWord(word: string) {
    // Basic cleaned word for audio
    const cleanWord = word.replace(/[.,!?;]/g, '').toLowerCase();
    playAudio(cleanWord, { interrupt: true });
  }

  function handleNarrate() {
    if (!story) return;
    const fullText = story.content.join(' ');
    playAudio(fullText, { interrupt: true, rate: 0.75 }); // Slower for full narration
  }

  function handleReadFinish() {
    if (story?.comprehensionQuestion) {
      setShowQuiz(true);
    } else {
      handleCompleteStory();
    }
  }

  async function handleCompleteStory() {
    setCompleted(true);
    await markUnitCompleted(activeProfile!.id, 'reading', story!.id);
  }

  function handleQuizAnswer(index: number) {
    setQuizAnswered(true);
    if (index === story!.comprehensionQuestion!.correctIndex) {
      setQuizSuccess(true);
      setTimeout(() => {
         handleCompleteStory();
         setShowQuiz(false);
      }, 1500);
    } else {
      setQuizSuccess(false);
      setTimeout(() => setQuizAnswered(false), 2000); // Reset to try again
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>←</Text>
        </Pressable>
        <Text style={styles.title}>{story.title}</Text>
        <Pressable onPress={handleNarrate} style={styles.narrateBtn}>
           <Text style={styles.narrateEmoji}>🔊</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.storyContainer}>
        {story.image && (
          <View style={styles.imageContainer}>
            <Image source={story.image} style={styles.storyImage} />
          </View>
        )}
        <View style={styles.wordCloud}>
          {story.content.map((word, index) => {
             const isPunctuation = /^[.,!?;]$/.test(word);
             return (
               <Pressable 
                 key={index} 
                 onPress={() => !isPunctuation && handleTapWord(word)}
                 style={[styles.wordChip, isPunctuation && styles.punctuationChip]}
               >
                 <Text style={styles.wordText}>{word}</Text>
               </Pressable>
             );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {!completed && !showQuiz ? (
          <PrimaryButton label="I finished reading!" onPress={handleReadFinish} />
        ) : showQuiz ? (
          <View style={styles.quizCard}>
            <Text style={styles.quizTitle}>Quick Quiz!</Text>
            <Text style={styles.quizQuestion}>{story.comprehensionQuestion!.question}</Text>
            <View style={styles.quizOptions}>
              {story.comprehensionQuestion!.options.map((opt, i) => (
                <Pressable 
                  key={i} 
                  style={[styles.quizOptionBtn, quizAnswered && (i === story.comprehensionQuestion!.correctIndex ? styles.quizOptionCorrect : styles.quizOptionWrong)]}
                  onPress={() => !quizAnswered && handleQuizAnswer(i)}
                >
                  <Text style={styles.quizOptionText}>{opt}</Text>
                </Pressable>
              ))}
            </View>
            {quizAnswered && (
              <Text style={quizSuccess ? styles.quizFeedbackSuccess : styles.quizFeedbackError}>
                {quizSuccess ? '🎉 Correct!' : 'Oops, try again!'}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.doneCard}>
             <Text style={styles.doneText}>🎉 Amazing Reading!</Text>
             <PrimaryButton label="Back to Hub" onPress={() => navigation.goBack()} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
    marginLeft: -8,
  },
  backBtnText: {
    fontSize: 24,
    color: appTheme.primary,
    fontWeight: '800',
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '900',
    color: appTheme.text,
  },
  narrateBtn: {
    backgroundColor: '#EEF2FF',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D8E7F5',
  },
  narrateEmoji: {
    fontSize: 20,
  },
  storyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  imageContainer: {
    marginBottom: 32,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    backgroundColor: '#fff',
    padding: 8,
  },
  storyImage: {
    width: 280,
    height: 280,
    borderRadius: 16,
    resizeMode: 'cover',
  },
  wordCloud: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    maxWidth: '90%',
  },
  wordChip: {
    backgroundColor: '#FFF7F2',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F7E9DE',
  },
  punctuationChip: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    paddingHorizontal: 4,
  },
  wordText: {
    fontSize: 28,
    fontWeight: '800',
    color: appTheme.text,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  doneCard: {
    alignItems: 'center',
    gap: 16,
  },
  doneText: {
    fontSize: 22,
    fontWeight: '900',
    color: '#2A7A3F',
    marginBottom: 8,
  },
  quizCard: {
    backgroundColor: '#F8FAFC',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: '100%',
  },
  quizTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: appTheme.primary,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  quizQuestion: {
    fontSize: 20,
    fontWeight: '800',
    color: appTheme.text,
    marginBottom: 16,
  },
  quizOptions: {
    gap: 12,
  },
  quizOptionBtn: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: appTheme.border,
    padding: 16,
    borderRadius: 16,
  },
  quizOptionCorrect: {
    backgroundColor: '#D1FAE5',
    borderColor: '#10B981',
  },
  quizOptionWrong: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
  },
  quizOptionText: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
    textAlign: 'center',
  },
  quizFeedbackSuccess: {
    fontSize: 18,
    fontWeight: '900',
    color: '#10B981',
    textAlign: 'center',
    marginTop: 16,
  },
  quizFeedbackError: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 16,
  }
});
