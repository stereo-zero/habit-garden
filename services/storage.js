// Cross-Platform Persistence Service (AsyncStorage on Android + localStorage on Web)
// Implements Blueprint Section 8 & 10 rules: safe fallbacks, validation, JSON export/import.
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { formatDateKey } from '../utils/dateHelpers';

const STORAGE_KEY = '@habit_garden_state_v1';

export function createInitialState() {
  const today = formatDateKey();
  return {
    version: 1,
    user: {
      displayName: 'Gardener',
      theme: 'light', // 'light' | 'dark'
      gardenLighting: 'day', // 'day' | 'sunset' | 'night'
      gardenViewMode: '3d', // '3d' | '2d'
      reducedMotion: false,
      createdAt: today,
    },
    habits: [],
    completions: [],
    totalXP: 0,
    // 5x5 grid placements keyed by "row,col" -> gardenItemId
    gardenGrid: {
      '2,2': 'starter_meadow',
    },
  };
}

export function sanitizeState(raw) {
  const fallback = createInitialState();
  if (!raw || typeof raw !== 'object') return fallback;

  const habits = Array.isArray(raw.habits)
    ? raw.habits.filter((h) => h && typeof h.id === 'string' && typeof h.name === 'string')
    : [];

  const completions = Array.isArray(raw.completions)
    ? raw.completions.filter(
        (c) =>
          c &&
          typeof c.id === 'string' &&
          typeof c.habitId === 'string' &&
          typeof c.date === 'string'
      )
    : [];

  const computedXP = completions.reduce((sum, c) => sum + (Number(c.xpAwarded) || 0), 0);
  const totalXP = Math.max(computedXP, Number(raw.totalXP) || 0);

  const gardenGrid =
    raw.gardenGrid && typeof raw.gardenGrid === 'object'
      ? raw.gardenGrid
      : fallback.gardenGrid;

  return {
    version: 1,
    user: {
      ...fallback.user,
      ...(raw.user && typeof raw.user === 'object' ? raw.user : {}),
    },
    habits,
    completions,
    totalXP,
    gardenGrid,
  };
}

export async function loadAppState() {
  try {
    let rawJson = null;
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      rawJson = window.localStorage.getItem(STORAGE_KEY);
    } else {
      rawJson = await AsyncStorage.getItem(STORAGE_KEY);
    }
    if (!rawJson) return createInitialState();
    const parsed = JSON.parse(rawJson);
    return sanitizeState(parsed);
  } catch (err) {
    console.warn('[HabitGarden] Storage load fallback triggered:', err);
    return createInitialState();
  }
}

export async function saveAppState(state) {
  try {
    const serialized = JSON.stringify(state);
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } else {
      await AsyncStorage.setItem(STORAGE_KEY, serialized);
    }
    return true;
  } catch (err) {
    console.warn('[HabitGarden] Storage save error:', err);
    return false;
  }
}

export async function clearAppState() {
  try {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
    return true;
  } catch (err) {
    console.warn('[HabitGarden] Storage clear error:', err);
    return false;
  }
}
