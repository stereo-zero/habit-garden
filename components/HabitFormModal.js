// Accessible Add / Edit Habit Form Modal (Blueprint Section 3B & 12)
// Supports habit name, quick suggestions, category, icon, difficulty (Easy/Medium/Hard XP) & weekday schedule
import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  CATEGORIES,
  DIFFICULTIES,
  HABIT_ICONS,
  WEEKDAYS,
} from '../constants/gameRules';
import { CATEGORY_META } from '../constants/theme';
import IconRenderer from './IconRenderer';
import PrimaryButton from './PrimaryButton';

const QUICK_SUGGESTIONS = [
  { name: 'Drink 8 glasses of water', category: 'Health', icon: 'Droplets', difficulty: 'easy' },
  { name: 'Read 10 pages', category: 'Reading', icon: 'BookOpen', difficulty: 'medium' },
  { name: 'Complete a 30-min workout', category: 'Fitness', icon: 'Dumbbell', difficulty: 'hard' },
  { name: '5-minute mindful breathing', category: 'Mindfulness', icon: 'Sparkles', difficulty: 'easy' },
  { name: 'Focused study session', category: 'Learning', icon: 'Brain', difficulty: 'hard' },
];

export default function HabitFormModal({
  visible,
  initialHabit = null,
  onClose,
  onSubmit,
  theme,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Health');
  const [icon, setIcon] = useState('Leaf');
  const [difficulty, setDifficulty] = useState('easy');
  const [scheduleType, setScheduleType] = useState('daily');
  const [selectedDays, setSelectedDays] = useState([1, 2, 3, 4, 5]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      if (initialHabit) {
        setName(initialHabit.name || '');
        setCategory(initialHabit.category || 'Personal');
        setIcon(initialHabit.icon || 'Leaf');
        setDifficulty(initialHabit.difficulty || 'easy');
        const sched = initialHabit.schedule || { type: 'daily' };
        setScheduleType(sched.type === 'weekdays' ? 'weekdays' : 'daily');
        setSelectedDays(
          Array.isArray(sched.days) && sched.days.length > 0
            ? sched.days
            : [1, 2, 3, 4, 5]
        );
      } else {
        setName('');
        setCategory('Health');
        setIcon('Droplets');
        setDifficulty('easy');
        setScheduleType('daily');
        setSelectedDays([1, 2, 3, 4, 5]);
      }
      setError('');
    }
  }, [visible, initialHabit]);

  const toggleDay = (dayIdx) => {
    setSelectedDays((prev) =>
      prev.includes(dayIdx) ? prev.filter((d) => d !== dayIdx) : [...prev, dayIdx]
    );
  };

  const applySuggestion = (s) => {
    setName(s.name);
    setCategory(s.category);
    setIcon(s.icon);
    setDifficulty(s.difficulty);
    setError('');
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError('Please enter a habit name (for example, "Read 10 pages").');
      return;
    }
    if (scheduleType === 'weekdays' && selectedDays.length === 0) {
      setError('Please select at least one day of the week.');
      return;
    }
    const schedule =
      scheduleType === 'daily' || selectedDays.length === 7
        ? { type: 'daily' }
        : { type: 'weekdays', days: selectedDays };

    onSubmit({
      name: name.trim(),
      category,
      icon,
      difficulty,
      schedule,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: theme.bgElevated,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.headerTitle, { color: theme.text }]}>
                {initialHabit ? 'Edit Habit' : 'Plant a New Habit'}
              </Text>
              <Text style={[styles.headerSub, { color: theme.textSecondary }]}>
                {initialHabit
                  ? 'Your past completion history and earned XP will be preserved.'
                  : 'Every daily routine grows your cozy garden.'}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close habit form"
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.bgSubtle }]}
            >
              <IconRenderer name="X" size={18} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={{ paddingBottom: 16 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* Quick Inspiration Chips (new habit only) */}
            {!initialHabit && (
              <View style={{ marginBottom: 14 }}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>
                  Quick Starter Ideas
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.chipsRow}>
                    {QUICK_SUGGESTIONS.map((s) => (
                      <Pressable
                        key={s.name}
                        accessibilityRole="button"
                        accessibilityLabel={`Use template ${s.name}`}
                        onPress={() => applySuggestion(s)}
                        style={[
                          styles.suggestionChip,
                          {
                            backgroundColor: theme.bgSoft,
                            borderColor: theme.borderStrong,
                          },
                        ]}
                      >
                        <Text style={[styles.suggestionText, { color: theme.primary }]}>
                          + {s.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}

            {/* Habit Name Input */}
            <Text style={[styles.label, { color: theme.text }]}>Habit Name *</Text>
            <TextInput
              accessibilityLabel="Habit Name"
              placeholder="e.g., Read 10 pages, Drink water, Morning stretch..."
              placeholderTextColor={theme.textMuted}
              value={name}
              onChangeText={(txt) => {
                setName(txt);
                if (error) setError('');
              }}
              style={[
                styles.input,
                {
                  color: theme.text,
                  backgroundColor: theme.bgSubtle,
                  borderColor: error ? theme.danger : theme.borderStrong,
                },
              ]}
            />
            {error ? (
              <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
            ) : null}

            {/* Category Picker */}
            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Category
            </Text>
            <View style={styles.wrapRow}>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                const meta = CATEGORY_META[cat];
                return (
                  <Pressable
                    key={cat}
                    accessibilityRole="button"
                    accessibilityLabel={`Category ${cat}`}
                    onPress={() => {
                      setCategory(cat);
                      if (!initialHabit && meta?.icon) setIcon(meta.icon);
                    }}
                    style={[
                      styles.choicePill,
                      {
                        backgroundColor: active ? theme.primary : theme.bgSubtle,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <IconRenderer
                      name={meta.icon}
                      size={15}
                      color={active ? theme.primaryText : theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.choiceText,
                        { color: active ? theme.primaryText : theme.text },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Difficulty & XP Reward */}
            <Text style={[styles.label, { color: theme.text, marginTop: 16 }]}>
              Difficulty & XP Reward
            </Text>
            <View style={styles.diffRow}>
              {Object.values(DIFFICULTIES).map((d) => {
                const active = difficulty === d.id;
                return (
                  <Pressable
                    key={d.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${d.label}, ${d.xp} XP`}
                    onPress={() => setDifficulty(d.id)}
                    style={[
                      styles.diffCard,
                      {
                        backgroundColor: active ? theme.bgSoft : theme.bgSubtle,
                        borderColor: active ? theme.primary : theme.border,
                        borderWidth: active ? 2 : 1,
                      },
                    ]}
                  >
                    <Text style={[styles.diffTitle, { color: theme.text }]}>
                      {d.label}
                    </Text>
                    <Text style={[styles.diffXP, { color: theme.primary }]}>
                      +{d.xp} XP
                    </Text>
                    <Text
                      style={[styles.diffExample, { color: theme.textMuted }]}
                      numberOfLines={2}
                    >
                      {d.example}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Schedule Picker */}
            <Text style={[styles.label, { color: theme.text, marginTop: 16 }]}>
              Schedule
            </Text>
            <View style={styles.scheduleTabs}>
              {[
                { id: 'daily', label: 'Every Day' },
                { id: 'weekdays', label: 'Selected Weekdays' },
              ].map((tab) => {
                const active = scheduleType === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    accessibilityRole="button"
                    accessibilityLabel={tab.label}
                    onPress={() => setScheduleType(tab.id)}
                    style={[
                      styles.schedTab,
                      {
                        backgroundColor: active ? theme.primary : theme.bgSubtle,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.schedTabText,
                        { color: active ? theme.primaryText : theme.text },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {scheduleType === 'weekdays' && (
              <View style={styles.daysRow}>
                {WEEKDAYS.map((d) => {
                  const active = selectedDays.includes(d.index);
                  return (
                    <Pressable
                      key={d.index}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: active }}
                      accessibilityLabel={d.label}
                      onPress={() => toggleDay(d.index)}
                      style={[
                        styles.dayCircle,
                        {
                          backgroundColor: active ? theme.primary : theme.bgSubtle,
                          borderColor: active ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontWeight: '800',
                          fontSize: 13,
                          color: active ? theme.primaryText : theme.textSecondary,
                        }}
                      >
                        {d.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* Icon Picker */}
            <Text style={[styles.label, { color: theme.text, marginTop: 16 }]}>
              Icon
            </Text>
            <View style={styles.iconGrid}>
              {HABIT_ICONS.map((ic) => {
                const active = icon === ic;
                return (
                  <Pressable
                    key={ic}
                    accessibilityRole="button"
                    accessibilityLabel={`Icon ${ic}`}
                    onPress={() => setIcon(ic)}
                    style={[
                      styles.iconCell,
                      {
                        backgroundColor: active ? theme.bgSoft : theme.bgSubtle,
                        borderColor: active ? theme.primary : theme.border,
                        borderWidth: active ? 2 : 1,
                      },
                    ]}
                  >
                    <IconRenderer
                      name={ic}
                      size={20}
                      color={active ? theme.primary : theme.textSecondary}
                    />
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <PrimaryButton
              label="Cancel"
              variant="outline"
              onPress={onClose}
              theme={theme}
            />
            <PrimaryButton
              label={initialHabit ? 'Save Changes' : 'Plant Habit'}
              icon={initialHabit ? 'Check' : 'Sprout'}
              onPress={handleSave}
              theme={theme}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 28, 21, 0.58)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  dialog: {
    width: '100%',
    maxWidth: 560,
    maxHeight: Platform.OS === 'web' ? '90%' : '92%',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  headerSub: {
    fontSize: 13,
    marginTop: 2,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 22,
    paddingTop: 16,
  },
  label: {
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  suggestionChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  input: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    fontSize: 15,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 6,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choicePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  choiceText: {
    fontSize: 13,
    fontWeight: '700',
  },
  diffRow: {
    flexDirection: 'row',
    gap: 10,
  },
  diffCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  diffTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  diffXP: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
    marginBottom: 4,
  },
  diffExample: {
    fontSize: 11.5,
    lineHeight: 15,
  },
  scheduleTabs: {
    flexDirection: 'row',
    gap: 10,
  },
  schedTab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  schedTabText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  daysRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  dayCircle: {
    minWidth: 46,
    height: 42,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconCell: {
    width: 46,
    height: 46,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
});
