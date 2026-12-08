// Date & Schedule Utilities - Consistent YYYY-MM-DD local dates (Blueprint Section 8)

export function formatDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function addDays(dateStr, deltaDays) {
  const dt = parseDateKey(dateStr);
  dt.setDate(dt.getDate() + deltaDays);
  return formatDateKey(dt);
}

export function getLastNDays(endDateStr, count) {
  const days = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(addDays(endDateStr, -i));
  }
  return days;
}

export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatFriendlyDate(dateStr) {
  const dt = parseDateKey(dateStr);
  return dt.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDay(dateStr) {
  const dt = parseDateKey(dateStr);
  return dt.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatMonthDay(dateStr) {
  const dt = parseDateKey(dateStr);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Checks if a habit is scheduled for a given YYYY-MM-DD date.
 * Supports schedule: { type: 'daily' } or { type: 'weekdays', days: [1,2,3,4,5] }
 */
export function isHabitScheduledOnDate(habit, dateStr) {
  if (!habit || habit.active === false) return false;
  if (habit.createdAt && habit.createdAt > dateStr) return false;

  const schedule = habit.schedule || { type: 'daily' };
  if (schedule.type === 'daily') return true;
  if (schedule.type === 'weekdays' && Array.isArray(schedule.days)) {
    const dayOfWeek = parseDateKey(dateStr).getDay();
    return schedule.days.includes(dayOfWeek);
  }
  return true;
}

export function describeSchedule(schedule) {
  if (!schedule || schedule.type === 'daily') return 'Every day';
  const days = Array.isArray(schedule.days) ? schedule.days : [];
  if (days.length === 7) return 'Every day';
  if (days.length === 5 && [1, 2, 3, 4, 5].every((d) => days.includes(d))) {
    return 'Weekdays (Mon–Fri)';
  }
  if (days.length === 2 && [0, 6].every((d) => days.includes(d))) {
    return 'Weekends';
  }
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const ordered = [1, 2, 3, 4, 5, 6, 0].filter((d) => days.includes(d));
  return ordered.map((d) => names[d]).join(', ');
}
