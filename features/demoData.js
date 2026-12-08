// Rich 1-Click Demo Garden Generator for Presentations, Testing & Showcases
import { addDays, formatDateKey, isHabitScheduledOnDate } from '../utils/dateHelpers';

export function buildDemoGardenState(existingUser = {}) {
  const today = formatDateKey();
  const startDay = addDays(today, -27);

  const habits = [
    {
      id: 'hab_demo_water',
      name: 'Drink 8 glasses of water',
      category: 'Health',
      icon: 'Droplets',
      difficulty: 'easy',
      xp: 10,
      schedule: { type: 'daily' },
      createdAt: startDay,
      active: true,
    },
    {
      id: 'hab_demo_read',
      name: 'Read 15 pages before bed',
      category: 'Reading',
      icon: 'BookOpen',
      difficulty: 'medium',
      xp: 20,
      schedule: { type: 'daily' },
      createdAt: startDay,
      active: true,
    },
    {
      id: 'hab_demo_focus',
      name: '45-min focused study session',
      category: 'Learning',
      icon: 'Brain',
      difficulty: 'hard',
      xp: 30,
      schedule: { type: 'weekdays', days: [1, 2, 3, 4, 5] },
      createdAt: startDay,
      active: true,
    },
    {
      id: 'hab_demo_workout',
      name: 'Morning workout or brisk walk',
      category: 'Fitness',
      icon: 'Dumbbell',
      difficulty: 'hard',
      xp: 30,
      schedule: { type: 'weekdays', days: [1, 3, 5, 6] },
      createdAt: startDay,
      active: true,
    },
    {
      id: 'hab_demo_mindful',
      name: '5-minute mindful breathing',
      category: 'Mindfulness',
      icon: 'Sparkles',
      difficulty: 'easy',
      xp: 10,
      schedule: { type: 'daily' },
      createdAt: startDay,
      active: true,
    },
    {
      id: 'hab_demo_journal',
      name: 'Evening gratitude & desk reset',
      category: 'Personal',
      icon: 'Sun',
      difficulty: 'medium',
      xp: 20,
      schedule: { type: 'daily' },
      createdAt: startDay,
      active: true,
    },
  ];

  const completions = [];
  let seq = 1;

  // Generate 27 past days with realistic consistency + uninterrupted 8-day recent streak
  for (let offset = -27; offset <= -1; offset += 1) {
    const dateStr = addDays(today, offset);
    // Keep a couple missed days early on (~15 and ~10 days ago), solid 9-day streak leading to today
    if (offset === -16 || offset === -10) {
      continue;
    }

    habits.forEach((h, idx) => {
      if (!isHabitScheduledOnDate(h, dateStr)) return;
      // Deterministic realistic completion rate (~78% overall, ~92% in recent week)
      const hash = Math.abs(offset * 7 + idx * 13);
      const threshold = offset >= -7 ? 1 : 2; // higher consistency in last 7 days
      if (hash % 9 >= threshold) {
        completions.push({
          id: `cmp_demo_${seq++}`,
          habitId: h.id,
          date: dateStr,
          xpAwarded: h.xp,
        });
      }
    });
  }

  // Complete 3 of today's scheduled habits so the dashboard looks active and leaves 2-3 to check off live!
  const todaysScheduled = habits.filter((h) => isHabitScheduledOnDate(h, today));
  todaysScheduled.slice(0, Math.min(3, Math.max(1, todaysScheduled.length - 2))).forEach((h) => {
    completions.push({
      id: `cmp_demo_${seq++}`,
      habitId: h.id,
      date: today,
      xpAwarded: h.xp,
    });
  });

  const totalXP = completions.reduce((sum, c) => sum + c.xpAwarded, 0);

  // Arrange unlocked plants, trees, stones, flowers & decorations on the 5x5 3D Island
  const gardenGrid = {
    '0,0': 'small_tree',
    '0,4': 'small_tree',
    '1,1': 'sunlit_flower',
    '1,2': 'garden_stone',
    '1,3': 'small_plant',
    '2,1': 'mushroom_ring',
    '2,2': 'starter_meadow',
    '2,3': 'garden_stone',
    '3,1': 'small_plant',
    '3,2': 'garden_stone',
    '3,3': 'sunlit_flower',
    '4,0': 'starter_seed',
    '4,2': 'watering_can',
    '4,4': totalXP >= 1000 ? 'stone_lantern' : 'sunlit_flower',
  };

  return {
    version: 1,
    user: {
      displayName: existingUser.displayName && existingUser.displayName !== 'Gardener'
        ? existingUser.displayName
        : 'Aria',
      theme: existingUser.theme || 'light',
      gardenLighting: existingUser.gardenLighting || 'day',
      gardenViewMode: existingUser.gardenViewMode || '3d',
      reducedMotion: Boolean(existingUser.reducedMotion),
      createdAt: startDay,
    },
    habits,
    completions,
    totalXP,
    gardenGrid,
  };
}
