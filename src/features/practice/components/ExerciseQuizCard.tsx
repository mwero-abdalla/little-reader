import React, { useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { Exercise } from '@/shared/types/models';

export interface ExerciseCompletionResult {
  exerciseId: string;
  attempts: number;
  usedHint: boolean;
  elapsedMs: number;
  correct: boolean;
}

interface ExerciseQuizCardProps {
  exercise: Exercise;
  completed: boolean;
  onComplete: (result: ExerciseCompletionResult) => void;
}

export function ExerciseQuizCard({
  exercise,
  completed,
  onComplete,
}: ExerciseQuizCardProps) {
  const [userAnswer, setUserAnswer] = useState('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const startedAtRef = useRef(Date.now());

  const isCorrect = useMemo(
    () => userAnswer.toLowerCase().trim() === exercise.answer.toLowerCase().trim(),
    [exercise.answer, userAnswer],
  );

  function completeWithResult(nextAttempts: number, correct: boolean) {
    onComplete({
      exerciseId: exercise.id,
      attempts: nextAttempts,
      usedHint: showAnswer,
      elapsedMs: Date.now() - startedAtRef.current,
      correct,
    });
  }

  function handleSubmit() {
    if (completed) {
      return;
    }

    const nextAttempts = attemptCount + 1;
    setAttemptCount(nextAttempts);
    setHasAttempted(true);

    if (isCorrect || exercise.type === 'pronunciation' || exercise.type === 'sight_flash') {
      // Pronunciation/sight flash activities are confirmed by child self-report.
      completeWithResult(nextAttempts, true);
      setUserAnswer('');
      setShowAnswer(false);
      setHasAttempted(false);
      setAttemptCount(0);
    }
  }

  function handleReveal() {
    setShowAnswer(true);
  }

  return (
    <View style={styles.card}>
      <Text style={styles.type}>{exercise.type.replace('_', ' ').toUpperCase()}</Text>
      <Text style={styles.question}>{exercise.question}</Text>

      {exercise.type === 'pronunciation' || exercise.type === 'sight_flash' ? (
        <View style={styles.pronunciationBox}>
          <Text style={styles.pronunciationText}>Say this word aloud quickly!</Text>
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
