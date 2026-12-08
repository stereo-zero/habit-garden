// Central State & Game Engine Context for Habit Garden
// Handles Habits CRUD, Daily Completion with Duplicate-Reward Protection, Sun Coins,
// Celebrations (XP + Coins toast, Level-Up, Unlocked Garden Items),
// 3D Sky Island Plot Placement, Theme, Demo Mode & JSON Export/Import.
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
  const [sparkleSignal, setSparkleSignal] = useState(0);
  const celebrationTimerRef = useRef(null);

  const todayStr = formatDateKey();

  const triggerCelebration = useCallback((payload) => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebration({ id: Date.now(), ...payload });
    celebrationTimerRef.current = setTimeout(() => {
      setCelebration(null);
    }, payload.type === 'level_up' || payload.type === 'unlock' ? 5200 : 2900);
  }, []);

  const dismissCelebration = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebration(null);
  }, []);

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
      } catch (_e) {}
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

  useEffect(() => {
    if (!hydrated) return;
    saveAppState(state);
  }, [state, hydrated]);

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
      setSparkleSignal((n) => n + 1);
      triggerCelebration({
        type: 'toast',
        title: 'Seed Planted!',
        subtitle: `"${trimmed}" added (+${diff.xp} XP per check-in)`,
      });
      return newHabit;
    },
    [todayStr, triggerCelebration]
  );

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

  const toggleHabitCompletion = useCallback(
    (habitId, dateStr = todayStr) => {
      setState((prev) => {
        const habit = prev.habits.find((h) => h.id === habitId);
        if (!habit) return prev;

        const existing = prev.completions.find(
          (c) => c.habitId === habitId && c.date === dateStr
        );

        if (existing) {
          const nextCompletions = prev.completions.filter((c) => c.id !== existing.id);
          const nextXP = Math.max(0, prev.totalXP - (existing.xpAwarded || habit.xp));
          const nextCoins = Math.max(0, (prev.user.coins || 0) - 15);
          return {
            ...prev,
            user: { ...prev.user, coins: nextCoins },
            completions: nextCompletions,
            totalXP: nextXP,
          };
        }

        const xpGain = habit.xp || DIFFICULTIES[habit.difficulty]?.xp || 10;
        const coinGain = 15;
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
        const nextCoins = (prev.user.coins || 120) + coinGain;
        const nextLevelInfo = calculateLevelInfo(nextTotalXP);
        const nextStreak = calculateStreakInfo(prev.habits, nextCompletions, dateStr);
        const newlyUnlocked = computeGardenUnlocks({
          totalXP: nextTotalXP,
          level: nextLevelInfo.level,
          totalCheckins: nextCompletions.length,
          longestStreak: nextStreak.longestStreak,
        }).filter((g) => g.unlocked && !prevUnlocks.has(g.id));

        let nextGrid = { ...(prev.gardenGrid || {}) };
        if (newlyUnlocked.length > 0) {
          const candidateSlots = [
            '1,1', '1,2', '1,0', '1,3',
            '0,1', '0,2', '2,1', '2,2',
            '0,0', '0,3', '2,0', '2,3',
          ];
          newlyUnlocked.forEach((unlockedItem) => {
            const freeKey = candidateSlots.find((k) => !nextGrid[k]);
            if (freeKey) {
              nextGrid[freeKey] = unlockedItem.id;
            }
          });
        }

        setTimeout(() => {
          setSparkleSignal((n) => n + 1);
          if (nextLevelInfo.level > prevLevel) {
            const unlockMsg =
              newlyUnlocked.length > 0
                ? `Unlocked ${newlyUnlocked.map((u) => u.name).join(' & ')}!`
                : `You are now a ${nextLevelInfo.title}!`;
            triggerCelebration({
              type: 'level_up',
              title: `Level ${nextLevelInfo.level} Reached!`,
              subtitle: `+${xpGain} XP · +${coinGain} Coins · ${unlockMsg}`,
              unlockedItem: newlyUnlocked[0] || null,
            });
          } else if (newlyUnlocked.length > 0) {
            triggerCelebration({
              type: 'unlock',
              title: `New Garden Reward: ${newlyUnlocked[0].name}!`,
              subtitle: `+${xpGain} XP · +${coinGain} Coins · Planted on your 3D island!`,
              unlockedItem: newlyUnlocked[0],
            });
          } else {
            triggerCelebration({
              type: 'xp',
              title: `+${xpGain} XP  ·  +${coinGain} Sun Coins!`,
              subtitle: `"${habit.name}" completed for today`,
            });
          }
        }, 10);

        return {
          ...prev,
          user: { ...prev.user, coins: nextCoins },
          completions: nextCompletions,
          totalXP: nextTotalXP,
          gardenGrid: nextGrid,
        };
      });
    },
    [todayStr, triggerCelebration]
  );

  // Interactive Sunshine Coin Bonus Widget action!
  const claimSunshineCoins = useCallback(() => {
    setSparkleSignal((n) => n + 1);
    setState((prev) => {
      if (prev.user.lastBonusDate === todayStr) {
        setTimeout(() => {
          triggerCelebration({
            type: 'toast',
            title: 'Garden Sparkle Shower! ✨',
            subtitle: 'Complete more habits today to earn +15 Sun Coins each!',
          });
        }, 10);
        return prev;
      }
      const nextCoins = (prev.user.coins || 120) + 25;
      setTimeout(() => {
        triggerCelebration({
          type: 'xp',
          title: '+25 Daily Sun Coins Claimed! ☀️',
          subtitle: 'Your cozy floating sky island is glowing with sunshine!',
        });
      }, 10);
      return {
        ...prev,
        user: {
          ...prev.user,
          coins: nextCoins,
          lastBonusDate: todayStr,
        },
      };
    });
  }, [todayStr, triggerCelebration]);

  const waterGardenSparkle = useCallback(() => {
    setSparkleSignal((n) => n + 1);
    triggerCelebration({
      type: 'toast',
      title: 'Watered Your Garden! 🌱',
      subtitle: 'Fresh mountain waterfall mist nourished every plot.',
    });
  }, [triggerCelebration]);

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
      gardenGrid: { '1,1': 'starter_seed' },
    }));
  }, []);

  const autoArrangeGarden = useCallback(() => {
    const unlocked = gardenItems.filter((g) => g.unlocked);
    if (unlocked.length === 0) return;
    const layoutOrder = [
      '1,1', '1,2', '1,0',
      '2,2', '2,1', '0,1',
      '0,2', '2,0', '0,0',
    ];
    const nextGrid = {};
    layoutOrder.forEach((slot, idx) => {
      nextGrid[slot] = unlocked[idx % unlocked.length].id;
    });
    setState((prev) => ({ ...prev, gardenGrid: nextGrid }));
    setSparkleSignal((n) => n + 1);
    triggerCelebration({
      type: 'toast',
      title: 'Sky Island Harmonized!',
      subtitle: 'All 12 raised timber beds were lovingly arranged.',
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
    setSparkleSignal((n) => n + 1);
    triggerCelebration({
      type: 'unlock',
      title: '3D Demo Sky Island Loaded!',
      subtitle: 'Explore 28 days of streaks, sunflowers, stone lanterns & 340 Sun Coins.',
      unlockedItem: GARDEN_ITEMS.find((g) => g.id === 'sunlit_flower'),
    });
  }, [triggerCelebration]);

  const resetAllProgress = useCallback(async () => {
    await clearAppState();
    const fresh = createInitialState();
    setState((prev) => ({
      ...fresh,
      user: {
        ...fresh.user,
        displayName: prev.user.displayName || 'Anfas',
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
      } catch (_err) {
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
      sparkleSignal,
      dismissCelebration,
      addHabit,
      updateHabit,
      toggleArchiveHabit,
      deleteHabit,
      toggleHabitCompletion,
      claimSunshineCoins,
      waterGardenSparkle,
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
      sparkleSignal,
      dismissCelebration,
      addHabit,
      updateHabit,
      toggleArchiveHabit,
      deleteHabit,
      toggleHabitCompletion,
      claimSunshineCoins,
      waterGardenSparkle,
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
