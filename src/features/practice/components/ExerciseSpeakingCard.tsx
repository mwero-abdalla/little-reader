import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Audio } from 'expo-av';

import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { appTheme } from '@/shared/constants/theme';
import { Exercise } from '@/shared/types/models';

export interface ExerciseCompletionResult {
  attempts: number;
  usedHint: boolean;
  elapsedMs: number;
  correct: boolean;
  recordingUri?: string;
}

interface Props {
  exercise: Exercise;
  completed: boolean;
  onComplete: (result: ExerciseCompletionResult) => void;
}

export function ExerciseSpeakingCard({ exercise, completed, onComplete }: Props) {
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [recordingUri, setRecordingUri] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [startedAt] = useState<number>(Date.now());
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [recording, sound]);

  async function startRecording() {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status === 'granted') {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });

        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        setRecording(recording);
        setIsRecording(true);
      } else {
        console.warn('Microphone permission not granted');
      }
    } catch (err) {
      console.error('Failed to start recording', err);
    }
  }

  async function stopRecording() {
    if (!recording) return;

    try {
      setIsRecording(false);
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecordingUri(uri);
      setRecording(null);
      setAttempts((a) => a + 1);
    } catch (err) {
      console.error('Failed to stop recording', err);
    }
  }

  async function playRecording() {
    if (!recordingUri) return;

    try {
      const { sound } = await Audio.Sound.createAsync({ uri: recordingUri });
      setSound(sound);
      setIsPlaying(true);
      await sound.playAsync();
      
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (err) {
      console.error('Failed to play recording', err);
    }
  }

  function handleSubmit() {
    onComplete({
      attempts,
      usedHint: false,
      elapsedMs: Date.now() - startedAt,
      correct: true, // We assume true, but teacher will review it.
      recordingUri: recordingUri || undefined,
    });
  }

  return (
    <View style={[styles.container, completed && styles.completedContainer]}>
      <Text style={styles.type}>SPEAKING CHALLENGE</Text>
      <Text style={styles.question}>{exercise.question}</Text>
      <Text style={styles.targetText}>"{exercise.answer}"</Text>

      <View style={styles.controls}>
        {!recordingUri ? (
          <Pressable 
            style={[styles.recordBtn, isRecording && styles.recordingActive]} 
            onPressIn={startRecording} 
            onPressOut={stopRecording}
            disabled={completed}
          >
            <Text style={styles.recordBtnText}>
              {isRecording ? '🎙️ Recording...' : 'Hold to Record'}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.reviewControls}>
            <Pressable style={styles.playBtn} onPress={playRecording} disabled={isPlaying || completed}>
              <Text style={styles.playBtnText}>{isPlaying ? '🔊 Playing...' : '▶️ Play Back'}</Text>
            </Pressable>
            <Pressable style={styles.retakeBtn} onPress={() => setRecordingUri(null)} disabled={completed}>
              <Text style={styles.retakeBtnText}>↺ Retake</Text>
            </Pressable>
          </View>
        )}
      </View>

      {recordingUri && !completed && (
        <PrimaryButton label="Submit Recording" onPress={handleSubmit} style={{ marginTop: 16 }} />
      )}

      {completed && (
        <View style={styles.successBox}>
          <Text style={styles.successEmoji}>✅</Text>
          <Text style={styles.successText}>Submitted for review!</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    marginBottom: 16,
  },
  completedContainer: {
    opacity: 0.7,
  },
  type: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  question: {
    fontSize: 18,
    fontWeight: '800',
    color: appTheme.text,
    textAlign: 'center',
    marginBottom: 16,
  },
  targetText: {
    fontSize: 32,
    fontWeight: '900',
    color: appTheme.primary,
    textAlign: 'center',
    marginBottom: 32,
  },
  controls: {
    width: '100%',
    alignItems: 'center',
  },
  recordBtn: {
    backgroundColor: '#EF4444',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 30,
    width: '80%',
    alignItems: 'center',
  },
  recordingActive: {
    backgroundColor: '#DC2626',
    transform: [{ scale: 0.95 }],
  },
  recordBtnText: {
    color: '#FFF',
    fontWeight: '900',
    fontSize: 18,
  },
  reviewControls: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  playBtn: {
    flex: 1,
    backgroundColor: '#EEF2FF',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    alignItems: 'center',
  },
  playBtnText: {
    color: '#4F46E5',
    fontWeight: '800',
    fontSize: 16,
  },
  retakeBtn: {
    flex: 1,
    backgroundColor: '#FFF1F2',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECDD3',
    alignItems: 'center',
  },
  retakeBtnText: {
    color: '#E11D48',
    fontWeight: '800',
    fontSize: 16,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 8,
  },
  successEmoji: {
    fontSize: 24,
  },
  successText: {
    color: '#2A7A3F',
    fontWeight: '900',
    fontSize: 18,
  },
});
