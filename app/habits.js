// Screen 2: My Habits (Blueprint Section 3B & 4)
// Create, edit, archive and delete habits (with confirmation), filter by category,
// set difficulty & schedule, and mark habits complete with duplicate-reward protection.
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppShell from '../components/AppShell';
import { ConfirmModal } from '../components/CelebrationOverlays';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import PrimaryButton from '../components/PrimaryButton';
import { EmptyState } from '../components/SectionHeader';
import { CATEGORIES } from '../constants/gameRules';
import { useGarden } from '../features/GardenContext';
import { isHabitScheduledOnDate } from '../utils/dateHelpers';

export default function MyHabitsScreen() {
  const {
    habits,
    todayStr,
    theme,
    completedTodayMap,
    addHabit,
    updateHabit,
    toggleArchiveHabit,
    deleteHabit,
    toggleHabitCompletion,
    loadDemoGarden,
  } = useGarden();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showArchived, setShowArchived] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitToDelete, setHabitToDelete] = useState(null);

  const archivedCount = useMemo(
    () => habits.filter((h) => h.active === false).length,
    [habits]
  );

  const filteredHabits = useMemo(() => {
    return habits.filter((h) => {
      const isArchived = h.active === false;
      if (!showArchived && isArchived) return false;
      if (showArchived && !isArchived) return false;
      if (selectedCategory !== 'All' && h.category !== selectedCategory) return false;
      return true;
    });
  }, [habits, selectedCategory, showArchived]);

  const openCreate = () => {
    setEditingHabit(null);
    setFormOpen(true);
  };

  const openEdit = (habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  };

  const handleFormSubmit = (payload) => {
    if (editingHabit) {
      updateHabit(editingHabit.id, payload);
    } else {
      addHabit(payload);
    }
  };

  return (
    <AppShell
      title="My Habits"
      subtitle="Create, customize, and tend your daily and weekly routines"
      headerRight={
        <PrimaryButton
          label="New Habit"
          icon="Plus"
          size="sm"
          onPress={openCreate}
          theme={theme}
        />
      }
    >
      {/* Category & Archive Filter Bar */}
      <View style={styles.filterWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filterRow}>
            {['All', ...CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Pressable
                  key={cat}
                  accessibilityRole="button"
                  accessibilityLabel={`Filter by ${cat}`}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? theme.primary : theme.bgElevated,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: active ? theme.primaryText : theme.textSecondary },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {archivedCount > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showArchived ? 'Show active habits' : 'Show archived habits'}
            onPress={() => setShowArchived((v) => !v)}
            style={[
              styles.archiveToggle,
              {
                backgroundColor: showArchived ? theme.bgSoft : theme.bgElevated,
                borderColor: theme.borderStrong,
              },
            ]}
          >
            <Text style={[styles.archiveToggleText, { color: theme.primary }]}>
              {showArchived
                ? '← Back to Active Habits'
                : `Archived (${archivedCount})`}
            </Text>
          </Pressable>
        )}
      </View>

      {/* Habits List */}
      {filteredHabits.length === 0 ? (
        <EmptyState
          icon="ListChecks"
          title={
            showArchived
              ? 'No archived habits'
              : selectedCategory === 'All'
              ? 'No habits planted yet'
              : `No ${selectedCategory} habits yet`
          }
          message={
            showArchived
              ? 'Habits you archive are safely stored here without deleting their earned XP.'
              : 'Plant a habit with a category, difficulty XP reward, and daily or weekday schedule.'
          }
          theme={theme}
        >
          {!showArchived && (
            <>
              <PrimaryButton
                label="Plant a New Habit"
                icon="Plus"
                onPress={openCreate}
                theme={theme}
              />
              {habits.length === 0 && (
                <PrimaryButton
                  label="Load Demo Habits"
                  variant="secondary"
                  icon="Wand2"
                  onPress={loadDemoGarden}
                  theme={theme}
                />
              )}
            </>
          )}
        </EmptyState>
      ) : (
        filteredHabits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            completed={Boolean(completedTodayMap[habit.id])}
            scheduledToday={isHabitScheduledOnDate(habit, todayStr)}
            onToggleComplete={toggleHabitCompletion}
            showManageActions
            onEdit={openEdit}
            onArchive={toggleArchiveHabit}
            onDelete={(h) => setHabitToDelete(h)}
            theme={theme}
          />
        ))
      )}

      <HabitFormModal
        visible={formOpen}
        initialHabit={editingHabit}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        theme={theme}
      />

      <ConfirmModal
        visible={Boolean(habitToDelete)}
        title="Delete this habit?"
        message={
          habitToDelete
            ? `Are you sure you want to permanently delete "${habitToDelete.name}" and its check-in history? Tip: You can Archive it instead to keep your earned XP!`
            : ''
        }
        confirmLabel="Delete Habit"
        danger
        onCancel={() => setHabitToDelete(null)}
        onConfirm={() => {
          if (habitToDelete) {
            deleteHabit(habitToDelete.id);
            setHabitToDelete(null);
          }
        }}
        theme={theme}
      />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  filterWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  archiveToggle: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  archiveToggleText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
});
