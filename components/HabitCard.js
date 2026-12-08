// Reusable HabitCard with Spring-Animated Icon & Check-Off Micro-Interactions
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CATEGORY_META } from '../constants/theme';
import { DIFFICULTIES } from '../constants/gameRules';
import { describeSchedule } from '../utils/dateHelpers';
import AnimatedPressable from './AnimatedPressable';
import IconRenderer from './IconRenderer';

export default function HabitCard({
  habit,
  completed = false,
  onToggleComplete,
  onEdit,
  onArchive,
  onDelete,
  showManageActions = false,
  scheduledToday = true,
  theme,
}) {
  const cat = CATEGORY_META[habit.category] || CATEGORY_META.Personal;
  const diff = DIFFICULTIES[habit.difficulty] || DIFFICULTIES.easy;
  const isArchived = habit.active === false;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: completed ? theme.successSoft : theme.bgElevated,
          borderColor: completed ? theme.secondary : theme.border,
          opacity: isArchived ? 0.68 : 1,
        },
      ]}
    >
      <View style={styles.mainRow}>
        {/* Tappable Spring-Bouncing Habit Icon */}
        <AnimatedPressable
          accessibilityLabel={`${habit.name} icon`}
          wiggle
          popScale={1.16}
          onPress={() => !isArchived && onToggleComplete && onToggleComplete(habit.id)}
          style={[
            styles.iconBox,
            {
              backgroundColor: theme.mode === 'dark' ? theme.bgSoft : cat.softBg,
            },
          ]}
        >
          <IconRenderer
            name={habit.icon || cat.icon}
            size={22}
            color={theme.mode === 'dark' ? theme.primary : cat.color}
          />
        </AnimatedPressable>

        {/* Title & Metadata Badges */}
        <View style={styles.infoCol}>
          <Text
            style={[
              styles.title,
              {
                color: theme.text,
                textDecorationLine: completed ? 'line-through' : 'none',
              },
            ]}
          >
            {habit.name}
          </Text>

          <View style={styles.badgesRow}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.mode === 'dark' ? theme.bgSubtle : cat.softBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  { color: theme.mode === 'dark' ? theme.textSecondary : cat.color },
                ]}
              >
                {habit.category}
              </Text>
            </View>

            <View
              style={[
                styles.badge,
                {
                  backgroundColor: theme.mode === 'dark' ? theme.accentGoldSoft : diff.badgeBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: theme.mode === 'dark' ? theme.accentGold : diff.badgeColor,
                  },
                ]}
              >
                +{habit.xp || diff.xp} XP · +15 🪙
              </Text>
            </View>

            <Text style={[styles.scheduleText, { color: theme.textMuted }]}>
              {describeSchedule(habit.schedule)}
            </Text>

            {isArchived ? (
              <View style={[styles.badge, { backgroundColor: theme.bgSubtle }]}>
                <Text style={[styles.badgeText, { color: theme.textMuted }]}>Archived</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Spring-Animated Check-off Pill Button */}
        {!isArchived && onToggleComplete ? (
          <AnimatedPressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: completed }}
            accessibilityLabel={`${completed ? 'Completed' : 'Mark complete'}: ${habit.name}`}
            scaleDown={0.88}
            popScale={1.12}
            wiggle
            onPress={() => onToggleComplete(habit.id)}
            style={[
              styles.checkBtn,
              {
                backgroundColor: completed ? theme.success : theme.bgSubtle,
                borderColor: completed ? theme.success : theme.borderStrong,
              },
            ]}
          >
            {completed ? (
              <View style={styles.doneRow}>
                <IconRenderer name="Check" size={18} color="#FFFFFF" strokeWidth={2.8} />
                <Text style={styles.doneLabel}>Done</Text>
              </View>
            ) : (
              <View style={styles.doneRow}>
                <View style={[styles.uncheckedCircle, { borderColor: theme.primary }]} />
                <Text style={[styles.todoLabel, { color: theme.primary }]}>
                  {scheduledToday ? 'Complete' : 'Bonus'}
                </Text>
              </View>
            )}
          </AnimatedPressable>
        ) : null}
      </View>

      {showManageActions ? (
        <View style={[styles.manageBar, { borderTopColor: theme.border }]}>
          {onEdit ? (
            <AnimatedPressable
              accessibilityLabel={`Edit habit ${habit.name}`}
              wiggle
              onPress={() => onEdit(habit)}
              style={styles.manageBtn}
            >
              <IconRenderer name="Edit3" size={15} color={theme.textSecondary} />
              <Text style={[styles.manageText, { color: theme.textSecondary }]}>Edit</Text>
            </AnimatedPressable>
          ) : null}

          {onArchive ? (
            <AnimatedPressable
              accessibilityLabel={`${isArchived ? 'Restore' : 'Archive'} habit ${habit.name}`}
              wiggle
              onPress={() => onArchive(habit.id)}
              style={styles.manageBtn}
            >
              <IconRenderer name="Archive" size={15} color={theme.textSecondary} />
              <Text style={[styles.manageText, { color: theme.textSecondary }]}>
                {isArchived ? 'Restore' : 'Archive'}
              </Text>
            </AnimatedPressable>
          ) : null}

          {onDelete ? (
            <AnimatedPressable
              accessibilityLabel={`Delete habit ${habit.name}`}
              wiggle
              onPress={() => onDelete(habit)}
              style={styles.manageBtn}
            >
              <IconRenderer name="Trash2" size={15} color={theme.danger} />
              <Text style={[styles.manageText, { color: theme.danger }]}>Delete</Text>
            </AnimatedPressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCol: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  scheduleText: {
    fontSize: 12,
    fontWeight: '500',
  },
  checkBtn: {
    minHeight: 46,
    minWidth: 104,
    paddingHorizontal: 14,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  uncheckedCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  doneLabel: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13.5,
  },
  todoLabel: {
    fontWeight: '800',
    fontSize: 13.5,
  },
  manageBar: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    minHeight: 36,
  },
  manageText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
