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

  for (let offset = -27; offset <= -1; offset += 1) {
    const dateStr = addDays(today, offset);
    if (offset === -16 || offset === -8) {
      continue;
    }

    habits.forEach((h, idx) => {
      if (!isHabitScheduledOnDate(h, dateStr)) return;
      const hash = Math.abs(offset * 7 + idx * 13);
      const threshold = offset >= -7 ? 1 : 2;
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

  // Lush arrangement across the 3x4 hero raised soil beds on the 3D Floating Sky Island!
  const gardenGrid = {
    '0,0': 'small_plant',
    '0,1': 'lavender_bush',
    '0,2': 'mushroom_ring',
    '0,3': 'small_tree',
    '1,0': 'small_plant',
    '1,1': 'starter_seed',
    '1,2': 'sunlit_flower',
    '1,3': 'sunlit_flower',
    '2,0': 'watering_can',
    '2,1': 'sunlit_flower',
    '2,2': 'lavender_bush',
    '2,3': 'stone_lantern',
  };

  return {
    version: 1,
    user: {
      displayName:
        existingUser.displayName &&
        existingUser.displayName !== 'Gardener' &&
        existingUser.displayName !== 'Aria'
          ? existingUser.displayName
          : 'Anfas',
      coins: 340,
      lastBonusDate: null,
      theme: existingUser.theme || 'light',
      gardenLighting: existingUser.gardenLighting || 'day',
      gardenViewMode: '3d',
      reducedMotion: Boolean(existingUser.reducedMotion),
      createdAt: startDay,
    },
    habits,
    completions,
    totalXP,
    gardenGrid,
  };
}
