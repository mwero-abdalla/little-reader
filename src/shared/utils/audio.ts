import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

interface AudioOptions {
  /** If true, the system will stop any currently playing audio before starting this one. */
  interrupt?: boolean;
  /** Pitch multiplier. 1.0 is normal. */
  pitch?: number;
  /** Speaking rate multiplier. 1.0 is normal. Lower is slower (good for kids). */
  rate?: number;
  onDone?: () => void;
  onError?: (error: Error) => void;
}

export const playAudio = async (text: string, options?: AudioOptions) => {
  try {
    if (options?.interrupt) {
      await Speech.stop();
    }
    
    // We slow down the speech slightly for children
    const defaultRate = Platform.OS === 'ios' ? 0.85 : 0.9;
    
    Speech.speak(text, {
      pitch: options?.pitch ?? 1.1, // slightly higher pitch sounds friendlier
      rate: options?.rate ?? defaultRate,
      onDone: options?.onDone,
      onError: options?.onError,
    });
  } catch (err) {
    if (options?.onError) {
      options.onError(err as Error);
    }
  }
};

export const stopAudio = async () => {
  await Speech.stop();
};
