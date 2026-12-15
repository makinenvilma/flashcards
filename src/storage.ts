import AsyncStorage from '@react-native-async-storage/async-storage';
import type {CategoryId} from './types';

const PROGRESS_KEY = 'flashcards/progress';

export interface Progress {
  /** The selected category, or null for all words. */
  category: CategoryId | null;
  /** The Finnish word of the card that was showing. */
  word: string;
}

function isProgress(value: unknown): value is Progress {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const {category, word} = value as Record<string, unknown>;
  return (
    (category === null || typeof category === 'string') &&
    typeof word === 'string'
  );
}

/** Returns the saved progress, or null if there is none or it is unreadable. */
export async function loadProgress(): Promise<Progress | null> {
  try {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (raw === null) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return isProgress(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveProgress(progress: Progress): Promise<void> {
  try {
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Saving is best effort: the app keeps working without it.
  }
}

const KNOWN_KEY = 'flashcards/known';

/** Returns the Finnish words marked as known, or an empty list. */
export async function loadKnown(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KNOWN_KEY);
    if (raw === null) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((word): word is string => typeof word === 'string')
      : [];
  } catch {
    return [];
  }
}

export async function saveKnown(known: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KNOWN_KEY, JSON.stringify(known));
  } catch {
    // Saving is best effort: the app keeps working without it.
  }
}
