import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Exercise } from '@/shared/types/models';
import { appTheme } from '@/shared/constants/theme';
import { PrimaryButton } from '@/shared/components/PrimaryButton';

interface ExerciseQuizCardProps {
  exercise: Exercise;
  completed: boolean;
  onComplete: () => void;
}

export function ExerciseQuizCard({
  exercise,
  completed,
  onComplete,
}: ExerciseQuizCardProps) {
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);

  const isCorrect = userAnswer.toLowerCase().trim() === exercise.answer.toLowerCase().trim();

  function handleSubmit() {
    setHasAttempted(true);
    if (isCorrect || exercise.type === 'pronunciation') {
      // For pronunciation, user just needs to attempt
      onComplete();
      setUserAnswer('');
      setShowAnswer(false);
      setHasAttempted(false);
    }
  }

  function handleReveal() {
    setShowAnswer(true);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.type}>{exercise.type.replace('_', ' ').toUpperCase()}</Text>
      <Text style={styles.question}>{exercise.question}</Text>

      {exercise.type === 'pronunciation' ? (
        <View style={styles.pronunciationBox}>
          <Text style={styles.pronunciationText}>Say this word aloud 3 times</Text>
          <PrimaryButton
            label={completed ? 'Done ✓' : 'I said it!'}
            onPress={handleSubmit}
            tone={completed ? 'ghost' : 'secondary'}
            disabled={completed}
          />
        </View>
      ) : (
        <>
          <TextInput
            value={userAnswer}
            onChangeText={setUserAnswer}
            placeholder={
              exercise.type === 'fill_blank'
                ? 'Fill in the blank...'
                : 'Your answer...'
            }
            placeholderTextColor={appTheme.textMuted}
            style={[
              styles.input,
              hasAttempted && {
                borderColor: isCorrect ? appTheme.primary : '#FF6B6B',
              },
            ]}
            editable={!completed}
          />

          {hasAttempted && !isCorrect && (
            <View style={styles.feedback}>
              <Text style={styles.feedbackText}>Not quite right, try again!</Text>
            </View>
          )}

          {hasAttempted && isCorrect && (
            <View style={[styles.feedback, styles.successFeedback]}>
              <Text style={styles.successText}>Great job! ✓</Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <PrimaryButton
              label={isCorrect || completed ? 'Next' : 'Check answer'}
              onPress={handleSubmit}
              disabled={completed}
            />
            {!showAnswer && !isCorrect && (
              <PrimaryButton
                label="Show answer"
                tone="ghost"
                onPress={handleReveal}
              />
            )}
          </View>

          {showAnswer && (
            <View style={styles.answerBox}>
              <Text style={styles.answerLabel}>Answer:</Text>
              <Text style={styles.answer}>{exercise.answer}</Text>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF7F2',
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  type: {
    fontSize: 11,
    fontWeight: '800',
    color: appTheme.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  question: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
    lineHeight: 22,
  },
  input: {
    borderWidth: 2,
    borderColor: appTheme.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: appTheme.text,
    backgroundColor: '#FFF',
  },
  feedback: {
    backgroundColor: '#FFE5E5',
    borderRadius: 10,
    padding: 12,
  },
  feedbackText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  successFeedback: {
    backgroundColor: '#E5FFE5',
  },
  successText: {
    fontSize: 14,
    fontWeight: '600',
    color: appTheme.primary,
  },
  buttonRow: {
    gap: 10,
  },
  answerBox: {
    backgroundColor: appTheme.surface,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: appTheme.primary,
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: appTheme.textMuted,
  },
  answer: {
    fontSize: 16,
    fontWeight: '700',
    color: appTheme.text,
    marginTop: 6,
  },
  pronunciationBox: {
    backgroundColor: appTheme.surface,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    alignItems: 'center',
  },
  pronunciationText: {
    fontSize: 15,
    fontWeight: '600',
    color: appTheme.text,
  },
});
