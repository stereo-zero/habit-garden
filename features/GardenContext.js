// Central State & Game Engine Context for Habit Garden
// Handles Habits CRUD, Daily Completion with Duplicate-Reward Protection,
// Celebrations (XP toast, Level-Up, Unlocked Garden Items & Achievements),
// 3D Garden Grid Placement, Theme, Demo Mode & JSON Export/Import.
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { DARK_THEME, LIGHT_THEME } from '../constants/theme';
import { DIFFICULTIES, GARDEN_ITEMS } from '../constants/gameRules';
import {
  clearAppState,
  createInitialState,
  loadAppState,
  sanitizeState,
  saveAppState,
} from '../services/storage';
import { formatDateKey } from '../utils/dateHelpers';
import {
  calculateLevelInfo,
  calculateStreakInfo,
  computeAchievementsStatus,
  computeAnalytics,
  computeGardenUnlocks,
} from '../utils/progressHelpers';
import { buildDemoGardenState } from './demoData';

const GardenContext = createContext(null);

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function GardenProvider({ children }) {
  const [state, setState] = useState(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);
  const [celebration, setCelebration] = useState(null);
  const celebrationTimerRef = useRef(null);

  const todayStr = formatDateKey();

  const triggerCelebration = useCallback((payload) => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebration({ id: Date.now(), ...payload });
    celebrationTimerRef.current = setTimeout(() => {
      setCelebration(null);
    }, payload.type === 'level_up' || payload.type === 'unlock' ? 5200 : 2800);
  }, []);

  const dismissCelebration = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebration(null);
  }, []);

  // Hydrate saved state + detect system reduced-motion preference
  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadAppState();
      let osReducedMotion = false;
      try {
        if (Platform.OS === 'web' && typeof window !== 'undefined' && window.matchMedia) {
          osReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        } else if (AccessibilityInfo?.isReduceMotionEnabled) {
          osReducedMotion = await AccessibilityInfo.isReduceMotionEnabled();
        }
      } catch (_e) {
        // ignore
      }
      if (mounted) {
        setState({
          ...loaded,
          user: {
            ...loaded.user,
            reducedMotion: Boolean(loaded.user.reducedMotion || osReducedMotion),
          },
        });
        setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
      if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);
    };
  }, []);

  // Persist whenever state changes after initial hydration
  useEffect(() => {
    if (!hydrated) return;
    saveAppState(state);
  }, [state, hydrated]);

  // Derived metrics
  const levelInfo = useMemo(() => calculateLevelInfo(state.totalXP), [state.totalXP]);

  const streakInfo = useMemo(
    () => calculateStreakInfo(state.habits, state.completions, todayStr),
    [state.habits, state.completions, todayStr]
  );

  const analytics = useMemo(
    () => computeAnalytics(state.habits, state.completions, todayStr),
    [state.habits, state.completions, todayStr]
  );

  const placedCount = useMemo(
    () => Object.values(state.gardenGrid || {}).filter(Boolean).length,
    [state.gardenGrid]
  );

  const activeCategoryCount = useMemo(() => {
    const cats = new Set(
      state.habits.filter((h) => h.active !== false).map((h) => h.category)
    );
    return cats.size;
  }, [state.habits]);

  const gardenItems = useMemo(
    () =>
      computeGardenUnlocks({
        totalXP: state.totalXP,
        level: levelInfo.level,
        totalCheckins: state.completions.length,
        longestStreak: streakInfo.longestStreak,
      }),
    [state.totalXP, levelInfo.level, state.completions.length, streakInfo.longestStreak]
  );

  const achievements = useMemo(
    () =>
      computeAchievementsStatus({
        totalCheckins: state.completions.length,
        longestStreak: streakInfo.longestStreak,
        totalXP: state.totalXP,
        level: levelInfo.level,
        placedCount,
        categoryCount: activeCategoryCount,
      }),
    [
      state.completions.length,
      streakInfo.longestStreak,
      state.totalXP,
      levelInfo.level,
      placedCount,
      activeCategoryCount,
    ]
  );

  const completedTodayMap = useMemo(() => {
    const map = {};
    state.completions.forEach((c) => {
      if (c.date === todayStr) {
        map[c.habitId] = c;
      }
    });
    return map;
  }, [state.completions, todayStr]);

  const theme = state.user.theme === 'dark' ? DARK_THEME : LIGHT_THEME;

  // Actions
  const addHabit = useCallback(
    ({ name, category, icon, difficulty, schedule }) => {
      const trimmed = (name || '').trim();
      if (!trimmed) return null;
      const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.easy;
      const newHabit = {
        id: makeId('hab'),
        name: trimmed,
        category: category || 'Personal',
        icon: icon || 'Leaf',
        difficulty: diff.id,
        xp: diff.xp,
        schedule: schedule || { type: 'daily' },
        createdAt: todayStr,
        active: true,
      };
      setState((prev) => ({
        ...prev,
        habits: [newHabit, ...prev.habits],
      }));
      triggerCelebration({
        type: 'toast',
        title: 'Seed Planted!',
        subtitle: `"${trimmed}" added (${diff.xp} XP per check-in)`,
      });
      return newHabit;
    },
    [todayStr, triggerCelebration]
  );

  // Blueprint rule: Keep completion history when editing a habit
  const updateHabit = useCallback((habitId, updates) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextDiff = updates.difficulty
          ? DIFFICULTIES[updates.difficulty] || DIFFICULTIES[h.difficulty]
          : DIFFICULTIES[h.difficulty] || DIFFICULTIES.easy;
        return {
          ...h,
          ...updates,
          name: updates.name !== undefined ? updates.name.trim() || h.name : h.name,
          difficulty: nextDiff.id,
          xp: nextDiff.xp,
        };
      }),
    }));
  }, []);

  const toggleArchiveHabit = useCallback((habitId) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId ? { ...h, active: h.active === false } : h
      ),
    }));
  }, []);

  const deleteHabit = useCallback((habitId) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
      completions: prev.completions.filter((c) => c.habitId !== habitId),
    }));
  }, []);

  /**
   * Toggle or complete a habit for today with strict duplicate-reward protection!
   * Blueprint Page 6 & 10: "Check for an existing completion record before awarding XP.
   * The same habit should not grant duplicate XP for the same date."
   */
  const toggleHabitCompletion = useCallback(
    (habitId, dateStr = todayStr) => {
      setState((prev) => {
        const habit = prev.habits.find((h) => h.id === habitId);
        if (!habit) return prev;

        const existing = prev.completions.find(
          (c) => c.habitId === habitId && c.date === dateStr
        );

        // If already completed on this date, undo cleanly so user isn't stuck on accidental tap,
        // and subtract exact xpAwarded so duplicate XP can NEVER be farmed by toggling!
        if (existing) {
          const nextCompletions = prev.completions.filter((c) => c.id !== existing.id);
          const nextXP = Math.max(0, prev.totalXP - (existing.xpAwarded || habit.xp));
          return {
            ...prev,
            completions: nextCompletions,
            totalXP: nextXP,
          };
        }

        // Award XP once for (habitId, dateStr)
        const xpGain = habit.xp || DIFFICULTIES[habit.difficulty]?.xp || 10;
        const prevLevel = calculateLevelInfo(prev.totalXP).level;
        const prevStreak = calculateStreakInfo(prev.habits, prev.completions, dateStr);
        const prevUnlocks = new Set(
          computeGardenUnlocks({
            totalXP: prev.totalXP,
            level: prevLevel,
            totalCheckins: prev.completions.length,
            longestStreak: prevStreak.longestStreak,
          })
            .filter((g) => g.unlocked)
            .map((g) => g.id)
        );

        const record = {
          id: makeId('cmp'),
          habitId,
          date: dateStr,
          xpAwarded: xpGain,
        };
        const nextCompletions = [...prev.completions, record];
        const nextTotalXP = prev.totalXP + xpGain;
        const nextLevelInfo = calculateLevelInfo(nextTotalXP);
        const nextStreak = calculateStreakInfo(prev.habits, nextCompletions, dateStr);
        const newlyUnlocked = computeGardenUnlocks({
          totalXP: nextTotalXP,
          level: nextLevelInfo.level,
          totalCheckins: nextCompletions.length,
          longestStreak: nextStreak.longestStreak,
        }).filter((g) => g.unlocked && !prevUnlocks.has(g.id));

        // Auto-place newly unlocked item onto an empty garden tile if space exists!
        let nextGrid = { ...(prev.gardenGrid || {}) };
        if (newlyUnlocked.length > 0) {
          const candidateSlots = [
            '2,1', '1,2', '2,3', '3,2', '1,1', '1,3', '3,1', '3,3',
            '0,2', '2,0', '2,4', '4,2', '0,0', '0,4', '4,0', '4,4',
            '0,1', '0,3', '1,0', '1,4', '3,0', '3,4', '4,1', '4,3',
          ];
          newlyUnlocked.forEach((unlockedItem) => {
            const freeKey = candidateSlots.find((k) => !nextGrid[k]);
            if (freeKey) {
              nextGrid[freeKey] = unlockedItem.id;
            }
          });
        }

        // Queue celebratory feedback
        setTimeout(() => {
          if (nextLevelInfo.level > prevLevel) {
            const unlockMsg =
              newlyUnlocked.length > 0
                ? `Unlocked ${newlyUnlocked.map((u) => u.name).join(' & ')}!`
                : `You are now a ${nextLevelInfo.title}!`;
            triggerCelebration({
              type: 'level_up',
              title: `Level ${nextLevelInfo.level} Reached!`,
              subtitle: `+${xpGain} XP · ${unlockMsg}`,
              unlockedItem: newlyUnlocked[0] || null,
            });
          } else if (newlyUnlocked.length > 0) {
            triggerCelebration({
              type: 'unlock',
              title: `New Garden Reward: ${newlyUnlocked[0].name}!`,
              subtitle: `+${xpGain} XP · Added to your cozy garden!`,
              unlockedItem: newlyUnlocked[0],
            });
          } else {
            triggerCelebration({
              type: 'xp',
              title: `+${xpGain} XP Earned!`,
              subtitle: `"${habit.name}" completed for today`,
            });
          }
        }, 10);

        return {
          ...prev,
          completions: nextCompletions,
          totalXP: nextTotalXP,
          gardenGrid: nextGrid,
        };
      });
    },
    [todayStr, triggerCelebration]
  );

  // Interactive 3D / 2.5D Garden Grid placement
  const placeGardenItem = useCallback((row, col, itemId) => {
    const key = `${row},${col}`;
    setState((prev) => {
      const nextGrid = { ...(prev.gardenGrid || {}) };
      if (!itemId) {
        delete nextGrid[key];
      } else {
        nextGrid[key] = itemId;
      }
      return {
        ...prev,
        gardenGrid: nextGrid,
      };
    });
  }, []);

  const clearGardenGrid = useCallback(() => {
    setState((prev) => ({
      ...prev,
      gardenGrid: { '2,2': 'starter_meadow' },
    }));
  }, []);

  const autoArrangeGarden = useCallback(() => {
    const unlocked = gardenItems.filter((g) => g.unlocked);
    if (unlocked.length === 0) return;
    const layoutOrder = [
      '2,2', '1,2', '2,1', '2,3', '3,2',
      '1,1', '1,3', '3,1', '3,3',
      '0,0', '0,4', '4,0', '4,4',
      '0,2', '2,0', '2,4', '4,2',
    ];
    const nextGrid = {};
    layoutOrder.slice(0, Math.min(layoutOrder.length, Math.max(unlocked.length, 6))).forEach((slot, idx) => {
      nextGrid[slot] = unlocked[idx % unlocked.length].id;
    });
    setState((prev) => ({ ...prev, gardenGrid: nextGrid }));
    triggerCelebration({
      type: 'toast',
      title: 'Garden Harmonized!',
      subtitle: 'Your unlocked plants and decorations were neatly arranged.',
    });
  }, [gardenItems, triggerCelebration]);

  const updateUserPreferences = useCallback((updates) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        ...updates,
      },
    }));
  }, []);

  const loadDemoGarden = useCallback(() => {
    setState((prev) => buildDemoGardenState(prev.user));
    triggerCelebration({
      type: 'unlock',
      title: 'Demo Garden Loaded!',
      subtitle: 'Explore 28 days of progress, unlocked 3D trees, streaks & analytics.',
      unlockedItem: GARDEN_ITEMS.find((g) => g.id === 'small_tree'),
    });
  }, [triggerCelebration]);

  const resetAllProgress = useCallback(async () => {
    await clearAppState();
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      user: {
        ...fresh.user,
        theme: prev.user.theme,
      },
    }));
    triggerCelebration({
      type: 'toast',
      title: 'Garden Reset',
      subtitle: 'Fresh soil ready for your new habits.',
    });
  }, [triggerCelebration]);

  const importBackupJson = useCallback(
    (jsonText) => {
      try {
        const parsed = JSON.parse(jsonText);
        if (!parsed || (!Array.isArray(parsed.habits) && typeof parsed.totalXP !== 'number')) {
          return { ok: false, error: 'Invalid Habit Garden backup file.' };
        }
        const clean = sanitizeState(parsed);
        setState(clean);
        triggerCelebration({
          type: 'toast',
          title: 'Backup Restored!',
          subtitle: `Loaded ${clean.habits.length} habits and ${clean.totalXP} XP.`,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: 'Could not parse JSON backup.' };
      }
    },
    [triggerCelebration]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        ...state,
        exportedAt: new Date().toISOString(),
        app: 'Habit Garden',
      },
      null,
      2
    );
  }, [state]);

  const value = useMemo(
    () => ({
      hydrated,
      state,
      user: state.user,
      habits: state.habits,
      completions: state.completions,
      totalXP: state.totalXP,
      gardenGrid: state.gardenGrid,
      todayStr,
      theme,
      levelInfo,
      streakInfo,
      analytics,
      gardenItems,
      achievements,
      completedTodayMap,
      celebration,
      dismissCelebration,
      addHabit,
      updateHabit,
      toggleArchiveHabit,
      deleteHabit,
      toggleHabitCompletion,
      placeGardenItem,
      clearGardenGrid,
      autoArrangeGarden,
      updateUserPreferences,
      loadDemoGarden,
      resetAllProgress,
      importBackupJson,
      exportBackupJson,
    }),
    [
      hydrated,
      state,
      todayStr,
      theme,
      levelInfo,
      streakInfo,
      analytics,
      gardenItems,
      achievements,
      completedTodayMap,
      celebration,
      dismissCelebration,
      addHabit,
      updateHabit,
      toggleArchiveHabit,
      deleteHabit,
      toggleHabitCompletion,
      placeGardenItem,
      clearGardenGrid,
      autoArrangeGarden,
      updateUserPreferences,
      loadDemoGarden,
      resetAllProgress,
      importBackupJson,
      exportBackupJson,
    ]
  );

  return <GardenContext.Provider value={value}>{children}</GardenContext.Provider>;
}

export function useGarden() {
  const ctx = useContext(GardenContext);
  if (!ctx) {
    throw new Error('useGarden must be used inside a GardenProvider');
  }
  return ctx;
}
