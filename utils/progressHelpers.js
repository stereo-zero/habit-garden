// Pure Derived State Helpers for XP, Levels, Streaks, Garden Unlocks & Analytics
import {
  ACHIEVEMENTS,
  CATEGORIES,
  GARDEN_ITEMS,
  LEVEL_THRESHOLDS,
} from '../constants/gameRules';
import {
  addDays,
  formatMonthDay,
  formatShortDay,
  getLastNDays,
  isHabitScheduledOnDate,
} from './dateHelpers';

/**
 * Dynamically calculates user's level from totalXP (Blueprint Page 6 rule)
 */
export function calculateLevelInfo(rawTotalXP = 0) {
  const totalXP = Math.max(0, Math.floor(rawTotalXP));
  let currentEntry = LEVEL_THRESHOLDS[0];
  let nextEntry = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i += 1) {
    if (totalXP >= LEVEL_THRESHOLDS[i].minXP) {
      currentEntry = LEVEL_THRESHOLDS[i];
      nextEntry = LEVEL_THRESHOLDS[i + 1] || null;
    } else {
      break;
    }
  }

  // Smooth infinite levels beyond Level 10 (+600 XP per prestige level)
  if (!nextEntry) {
    const extraXP = totalXP - currentEntry.minXP;
    const extraLevels = Math.floor(extraXP / 600);
    const level = currentEntry.level + extraLevels;
    const currentMin = currentEntry.minXP + extraLevels * 600;
    const nextMin = currentMin + 600;
    const xpIntoLevel = totalXP - currentMin;
    const xpSpan = 600;
    return {
      level,
      title: level > 10 ? `Master Gardener ${level - 9}` : currentEntry.title,
      totalXP,
      currentLevelMinXP: currentMin,
      nextLevelMinXP: nextMin,
      xpIntoLevel,
      xpNeededForNext: nextMin - totalXP,
      progressPercent: Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100)),
      nextRewardSummary: 'Prestige Garden Aura',
    };
  }

  const xpIntoLevel = totalXP - currentEntry.minXP;
  const xpSpan = Math.max(1, nextEntry.minXP - currentEntry.minXP);
  return {
    level: currentEntry.level,
    title: currentEntry.title,
    totalXP,
    currentLevelMinXP: currentEntry.minXP,
    nextLevelMinXP: nextEntry.minXP,
    xpIntoLevel,
    xpNeededForNext: Math.max(0, nextEntry.minXP - totalXP),
    progressPercent: Math.min(100, Math.round((xpIntoLevel / xpSpan) * 100)),
    nextRewardSummary: nextEntry.rewardSummary,
  };
}

/**
 * Calculates supportive streak metrics across scheduled days.
 * A day counts as active if the user completed at least 1 habit on that date.
 * Unscheduled rest days do not break a streak.
 */
export function calculateStreakInfo(habits, completions, todayStr) {
  const activeHabits = habits.filter((h) => h.active !== false);
  const completedDates = new Set(completions.map((c) => c.date));

  if (completions.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      supportiveMessage: 'Plant your first seed today — every garden begins with one small step.',
    };
  }

  const sortedDates = Array.from(completedDates).sort();
  const earliestDate = sortedDates[0];

  // Walk forward from earliest completion to today for longestStreak & currentStreak
  let longestStreak = 0;
  let runningStreak = 0;
  let cursor = earliestDate;

  while (cursor <= todayStr) {
    const didCompleteAny = completedDates.has(cursor);
    const anyScheduled =
      activeHabits.length === 0 ||
      activeHabits.some((h) => isHabitScheduledOnDate(h, cursor));

    if (didCompleteAny) {
      runningStreak += 1;
      if (runningStreak > longestStreak) longestStreak = runningStreak;
    } else if (cursor === todayStr) {
      // Today is still in progress; do not reset yesterday's streak yet!
    } else if (anyScheduled) {
      runningStreak = 0;
    }
    cursor = addDays(cursor, 1);
  }

  const currentStreak = runningStreak;

  let supportiveMessage = 'Your garden grows calmly with every small check-in.';
  if (currentStreak === 0) {
    supportiveMessage =
      'Fresh day, fresh soil! Your earned XP and plants are safe — check off one habit to spark a new streak.';
  } else if (currentStreak < 3) {
    supportiveMessage = `${currentStreak}-day rhythm started! Keep tending your routines gently.`;
  } else if (currentStreak < 7) {
    supportiveMessage = `${currentStreak} days of steady sunshine! Your garden roots are growing strong.`;
  } else {
    supportiveMessage = `Wonderful ${currentStreak}-day streak! Your steady care keeps the whole garden thriving.`;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    supportiveMessage,
  };
}

export function computeGardenUnlocks({ totalXP, level, totalCheckins, longestStreak }) {
  return GARDEN_ITEMS.map((item) => {
    let unlocked = false;
    let progress = 0;
    let currentVal = 0;

    switch (item.unlockType) {
      case 'starter':
        unlocked = true;
        progress = 100;
        currentVal = 1;
        break;
      case 'xp':
        currentVal = totalXP;
        unlocked = totalXP >= item.unlockValue;
        progress = Math.min(100, Math.round((totalXP / item.unlockValue) * 100));
        break;
      case 'level':
        currentVal = level;
        unlocked = level >= item.unlockValue;
        progress = Math.min(100, Math.round((level / item.unlockValue) * 100));
        break;
      case 'checkins':
        currentVal = totalCheckins;
        unlocked = totalCheckins >= item.unlockValue;
        progress = Math.min(100, Math.round((totalCheckins / item.unlockValue) * 100));
        break;
      case 'streak':
        currentVal = longestStreak;
        unlocked = longestStreak >= item.unlockValue;
        progress = Math.min(100, Math.round((longestStreak / item.unlockValue) * 100));
        break;
      default:
        break;
    }

    return {
      ...item,
      unlocked,
      progress,
      currentVal,
    };
  });
}

export function computeAchievementsStatus(metrics) {
  return ACHIEVEMENTS.map((ach) => {
    const val = metrics[ach.metric] || 0;
    const unlocked = val >= ach.target;
    const progress = Math.min(100, Math.round((val / ach.target) * 100));
    return {
      ...ach,
      currentValue: val,
      unlocked,
      progress,
    };
  });
}

export function computeAnalytics(habits, completions, todayStr) {
  const activeHabits = habits.filter((h) => h.active !== false);
  const completionSet = new Set(completions.map((c) => `${c.habitId}::${c.date}`));

  // Today's scheduled habits & progress
  const todaysHabits = activeHabits.filter((h) => isHabitScheduledOnDate(h, todayStr));
  const todaysCompletedCount = todaysHabits.filter((h) =>
    completionSet.has(`${h.id}::${todayStr}`)
  ).length;
  const todaysPercent =
    todaysHabits.length > 0
      ? Math.round((todaysCompletedCount / todaysHabits.length) * 100)
      : 0;

  // Weekly (last 7 days) bar data
  const last7 = getLastNDays(todayStr, 7).map((dateStr) => {
    const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, dateStr));
    const done = completions.filter((c) => c.date === dateStr);
    const scheduledDone = scheduled.filter((h) =>
      completionSet.has(`${h.id}::${dateStr}`)
    ).length;
    const pct =
      scheduled.length > 0
        ? Math.min(100, Math.round((scheduledDone / scheduled.length) * 100))
        : done.length > 0
        ? 100
        : 0;
    const xpEarned = done.reduce((sum, c) => sum + (c.xpAwarded || 0), 0);

    return {
      date: dateStr,
      dayLabel: formatShortDay(dateStr),
      shortDate: formatMonthDay(dateStr),
      scheduledCount: scheduled.length,
      completedCount: done.length,
      percent: pct,
      xpEarned,
      isToday: dateStr === todayStr,
    };
  });

  // Monthly (last 28 days) heatmap & summary
  const last28 = getLastNDays(todayStr, 28).map((dateStr) => {
    const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, dateStr));
    const done = completions.filter((c) => c.date === dateStr);
    const scheduledDone = scheduled.filter((h) =>
      completionSet.has(`${h.id}::${dateStr}`)
    ).length;
    const ratio =
      scheduled.length > 0
        ? scheduledDone / scheduled.length
        : done.length > 0
        ? 1
        : 0;
    return {
      date: dateStr,
      shortDate: formatMonthDay(dateStr),
      count: done.length,
      ratio: Math.min(1, ratio),
      isToday: dateStr === todayStr,
    };
  });

  const weeklyAvg = Math.round(
    last7.reduce((sum, d) => sum + d.percent, 0) / Math.max(1, last7.length)
  );
  const monthlyCheckins = last28.reduce((sum, d) => sum + d.count, 0);
  const activeDays28 = last28.filter((d) => d.count > 0).length;

  // Per-habit history & completion stats
  const habitStats = habits.map((habit) => {
    const habitCompletions = completions.filter((c) => c.habitId === habit.id);
    const xpTotal = habitCompletions.reduce((s, c) => s + (c.xpAwarded || 0), 0);
    const last14 = getLastNDays(todayStr, 14).map((d) => ({
      date: d,
      completed: completionSet.has(`${habit.id}::${d}`),
      scheduled: isHabitScheduledOnDate(habit, d),
    }));
    const scheduled14 = last14.filter((d) => d.scheduled).length;
    const done14 = last14.filter((d) => d.completed).length;
    const rate14 =
      scheduled14 > 0 ? Math.round((done14 / scheduled14) * 100) : done14 > 0 ? 100 : 0;

    return {
      habit,
      totalCheckins: habitCompletions.length,
      xpTotal,
      last14,
      rate14,
    };
  });

  // Category distribution
  const categoryBreakdown = CATEGORIES.map((cat) => {
    const catHabits = habits.filter((h) => h.category === cat);
    const catHabitIds = new Set(catHabits.map((h) => h.id));
    const catCheckins = completions.filter((c) => catHabitIds.has(c.habitId)).length;
    return {
      category: cat,
      habitCount: catHabits.filter((h) => h.active !== false).length,
      checkins: catCheckins,
    };
  }).filter((c) => c.habitCount > 0 || c.checkins > 0);

  return {
    todaysHabits,
    todaysCompletedCount,
    todaysPercent,
    last7,
    last28,
    weeklyAvg,
    monthlyCheckins,
    activeDays28,
    habitStats,
    categoryBreakdown,
  };
}
