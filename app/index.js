// Screen 1: Dashboard (Blueprint Section 3A & 4)
// Welcome message, Level & XP, Today's completion count/percentage, Streak summary,
// Today's scheduled habits with completion controls, 3D Garden preview & next reward progress.
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import AppShell from '../components/AppShell';
import Garden3DScene from '../components/Garden3DScene';
import GardenItemVisual from '../components/GardenItemVisual';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import IconRenderer from '../components/IconRenderer';
import PrimaryButton from '../components/PrimaryButton';
import ProgressCard from '../components/ProgressCard';
import { EmptyState, SectionHeader } from '../components/SectionHeader';
import { useGarden } from '../features/GardenContext';
import { formatFriendlyDate, getGreeting } from '../utils/dateHelpers';

export default function DashboardScreen() {
  const { width } = useWindowDimensions();
  const isTwoCol = width >= 1120;
  const router = useRouter();
  const {
    user,
    habits,
    gardenGrid,
    todayStr,
    theme,
    levelInfo,
    streakInfo,
    analytics,
    gardenItems,
    completedTodayMap,
    addHabit,
    toggleHabitCompletion,
    loadDemoGarden,
  } = useGarden();

  const [modalOpen, setModalOpen] = useState(false);

  const activeHabits = useMemo(
    () => habits.filter((h) => h.active !== false),
    [habits]
  );

  const unlockedCount = useMemo(
    () => gardenItems.filter((g) => g.unlocked).length,
    [gardenItems]
  );

  const nextLockedItem = useMemo(
    () => gardenItems.find((g) => !g.unlocked) || null,
    [gardenItems]
  );

  const greeting = `${getGreeting()}, ${user.displayName || 'Gardener'}`;
  const allDoneToday =
    analytics.todaysHabits.length > 0 &&
    analytics.todaysCompletedCount === analytics.todaysHabits.length;

  return (
    <AppShell
      title={greeting}
      subtitle={`${formatFriendlyDate(todayStr)} · Level ${levelInfo.level} ${levelInfo.title}`}
      headerRight={
        <PrimaryButton
          label={width >= 540 ? 'New Habit' : 'New'}
          icon="Plus"
          size="sm"
          onPress={() => setModalOpen(true)}
          theme={theme}
        />
      }
    >
      {/* First-Time / Empty Sanctuary Onboarding Hero with 1-Click Demo Option */}
      {activeHabits.length === 0 && (
        <View
          style={[
            styles.onboardingHero,
            {
              backgroundColor: theme.bgSoft,
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <View style={{ flex: 1 }}>
            <View style={styles.welcomeBadge}>
              <IconRenderer name="Sprout" size={15} color={theme.primary} />
              <Text style={[styles.welcomeBadgeText, { color: theme.primary }]}>
                WELCOME TO HABIT GARDEN
              </Text>
            </View>
            <Text style={[styles.heroHeadline, { color: theme.text }]}>
              Grow better daily habits. Watch your cozy 3D garden bloom.
            </Text>
            <Text style={[styles.heroDesc, { color: theme.textSecondary }]}>
              Start fresh by planting your first daily routine, or load a full 28-day demo
              garden with streaks, analytics, and unlocked 3D trees to explore everything right away.
            </Text>
            <View style={styles.heroActions}>
              <PrimaryButton
                label="Plant My First Habit"
                icon="Plus"
                onPress={() => setModalOpen(true)}
                theme={theme}
              />
              <PrimaryButton
                label="✨ Load Rich Demo Garden"
                variant="gold"
                onPress={loadDemoGarden}
                theme={theme}
              />
            </View>
          </View>
        </View>
      )}

      {/* Top Summary Strip (Blueprint Example: Level 4 · 450 XP · 3 of 5 habits completed · 7-day streak) */}
      <View style={[styles.statsGrid, isTwoCol && styles.statsGridWide]}>
        <ProgressCard
          style={styles.statCardItem}
          icon="ListChecks"
          eyebrow="Today's Habits"
          value={
            analytics.todaysHabits.length > 0
              ? `${analytics.todaysCompletedCount} of ${analytics.todaysHabits.length} done`
              : '0 scheduled'
          }
          subtitle={
            analytics.todaysHabits.length > 0
              ? `${analytics.todaysPercent}% completed today`
              : 'Add a habit scheduled for today'
          }
          progressPercent={analytics.todaysPercent}
          progressColor={theme.success}
          highlight={allDoneToday}
          theme={theme}
        />

        <ProgressCard
          style={styles.statCardItem}
          icon="Sparkles"
          eyebrow={`Level ${levelInfo.level} · ${levelInfo.title}`}
          value={`${levelInfo.totalXP} XP`}
          subtitle={`${levelInfo.xpNeededForNext} XP until Level ${levelInfo.level + 1} (${levelInfo.nextRewardSummary})`}
          progressPercent={levelInfo.progressPercent}
          progressColor={theme.primary}
          theme={theme}
        />

        <ProgressCard
          style={styles.statCardItem}
          icon="Flame"
          iconColor={theme.accentGold}
          iconBg={theme.accentGoldSoft}
          eyebrow="Current Streak"
          value={`${streakInfo.currentStreak} ${
            streakInfo.currentStreak === 1 ? 'day' : 'days'
          }`}
          subtitle={`Best streak: ${streakInfo.longestStreak}d · ${unlockedCount}/${gardenItems.length} garden items unlocked`}
          theme={theme}
        />
      </View>

      {/* Main Responsive Two-Column Area (Habits Left + 3D Garden Preview Right on Web) */}
      <View style={[styles.mainColumns, isTwoCol && styles.mainColumnsWide]}>
        {/* LEFT COLUMN: Today's Scheduled Habits */}
        <View style={styles.leftCol}>
          <SectionHeader
            title="Today's Garden Care"
            subtitle={streakInfo.supportiveMessage}
            actionLabel="Manage All"
            onAction={() => router.push('/habits')}
            theme={theme}
          />

          {allDoneToday && (
            <View
              style={[
                styles.allDoneBanner,
                {
                  backgroundColor: theme.successSoft,
                  borderColor: theme.secondary,
                },
              ]}
            >
              <IconRenderer name="Sun" size={22} color={theme.success} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.allDoneTitle, { color: theme.text }]}>
                  Every scheduled habit is complete for today!
                </Text>
                <Text style={[styles.allDoneSub, { color: theme.textSecondary }]}>
                  Your garden soaked up today's sunshine. Enjoy a restful evening!
                </Text>
              </View>
            </View>
          )}

          {analytics.todaysHabits.length === 0 ? (
            <EmptyState
              icon="Sprout"
              title={
                activeHabits.length === 0
                  ? 'Your habit checklist is empty'
                  : 'No habits scheduled for today'
              }
              message={
                activeHabits.length === 0
                  ? 'Create a gentle daily habit like "Read 10 pages" or "Drink water" to earn XP and unlock plants.'
                  : 'Enjoy your rest day, or plant a new daily habit if you want to tend your garden today.'
              }
              theme={theme}
            >
              <PrimaryButton
                label="Create a Habit"
                icon="Plus"
                onPress={() => setModalOpen(true)}
                theme={theme}
              />
              {activeHabits.length === 0 && (
                <PrimaryButton
                  label="Load Demo Garden"
                  variant="secondary"
                  icon="Wand2"
                  onPress={loadDemoGarden}
                  theme={theme}
                />
              )}
            </EmptyState>
          ) : (
            analytics.todaysHabits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                completed={Boolean(completedTodayMap[habit.id])}
                onToggleComplete={toggleHabitCompletion}
                theme={theme}
              />
            ))
          )}
        </View>

        {/* RIGHT COLUMN: Live 3D Cozy Garden Preview + Next Reward Progress */}
        <View style={[styles.rightCol, isTwoCol && { width: 375 }]}>
          <SectionHeader
            title="My Cozy Garden"
            subtitle={`${unlockedCount} plants & decorations unlocked`}
            actionLabel="Decorate 3D"
            onAction={() => router.push('/garden')}
            theme={theme}
          />

          <Garden3DScene
            gardenGrid={gardenGrid}
            lighting={user.gardenLighting || 'day'}
            viewMode={user.gardenViewMode || '3d'}
            reducedMotion={user.reducedMotion}
            height={285}
            compact
            theme={theme}
          />

          {/* Next Garden Reward Progress Card */}
          {nextLockedItem ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next garden reward: ${nextLockedItem.name}`}
              onPress={() => router.push('/garden')}
              style={[
                styles.nextRewardCard,
                {
                  backgroundColor: theme.bgElevated,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={[styles.nextArtBox, { backgroundColor: theme.bgSoft }]}>
                <GardenItemVisual itemId={nextLockedItem.id} size={52} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.nextEyebrow, { color: theme.accentBrown }]}>
                  NEXT GARDEN UNLOCK
                </Text>
                <Text style={[styles.nextTitle, { color: theme.text }]}>
                  {nextLockedItem.name}
                </Text>
                <Text style={[styles.nextRule, { color: theme.textSecondary }]}>
                  {nextLockedItem.unlockText}
                </Text>
                <View style={[styles.nextTrack, { backgroundColor: theme.bgSubtle }]}>
                  <View
                    style={[
                      styles.nextFill,
                      {
                        width: `${nextLockedItem.progress}%`,
                        backgroundColor: theme.secondary,
                      },
                    ]}
                  />
                </View>
              </View>
              <Text style={[styles.nextPct, { color: theme.primary }]}>
                {nextLockedItem.progress}%
              </Text>
            </Pressable>
          ) : (
            <View
              style={[
                styles.nextRewardCard,
                {
                  backgroundColor: theme.bgSoft,
                  borderColor: theme.borderStrong,
                },
              ]}
            >
              <IconRenderer name="Crown" size={28} color={theme.accentGold} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.nextTitle, { color: theme.text }]}>
                  All Garden Treasures Unlocked!
                </Text>
                <Text style={[styles.nextRule, { color: theme.textSecondary }]}>
                  You have reached Master Gardener mastery.
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>

      <HabitFormModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={addHabit}
        theme={theme}
      />
    </AppShell>
  );
}

const styles = StyleSheet.create({
  onboardingHero: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 22,
    marginBottom: 20,
  },
  welcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  welcomeBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroHeadline: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  heroDesc: {
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 700,
    marginBottom: 16,
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statsGrid: {
    gap: 12,
    marginBottom: 24,
  },
  statsGridWide: {
    flexDirection: 'row',
  },
  statCardItem: {
    flex: 1,
  },
  mainColumns: {
    gap: 24,
  },
  mainColumnsWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  leftCol: {
    flex: 1,
  },
  rightCol: {
    width: '100%',
    gap: 12,
  },
  allDoneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 14,
  },
  allDoneTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  allDoneSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  nextRewardCard: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nextArtBox: {
    width: 60,
    height: 60,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextEyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  nextTitle: {
    fontSize: 15.5,
    fontWeight: '800',
    marginTop: 1,
  },
  nextRule: {
    fontSize: 12.5,
    marginTop: 2,
    marginBottom: 8,
  },
  nextTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  nextFill: {
    height: '100%',
    borderRadius: 999,
  },
  nextPct: {
    fontSize: 14,
    fontWeight: '800',
  },
});
