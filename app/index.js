// Screen 1: Home / Sky Island Sanctuary
// Desktop (>= 760px): Panoramic 3D Floating Sky Island with floating corner HUD widgets
// Mobile / Android (< 760px): Organized Top Profile Card + Unobstructed 3D Sky Island + 2-Col Bento Stats
// Tapping the 3D Garden opens Full-Screen 3D View & Edit with soothing BGM, birds & waterfall sounds!
import React, { useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import AnimatedPressable from '../components/AnimatedPressable';
import AppShell from '../components/AppShell';
import DailyWidgetsRow from '../components/DailyWidgetsRow';
import Garden3DScene from '../components/Garden3DScene';
import GardenHudWidgets, {
  MobileBentoStatsRow,
  MobileTopProfileBar,
} from '../components/GardenHudWidgets';
import GardenItemVisual from '../components/GardenItemVisual';
import HabitCard from '../components/HabitCard';
import HabitFormModal from '../components/HabitFormModal';
import IconRenderer from '../components/IconRenderer';
import PrimaryButton from '../components/PrimaryButton';
import { EmptyState, SectionHeader } from '../components/SectionHeader';
import { useGarden } from '../features/GardenContext';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isDesktopHud = width >= 760;
  const isTwoColLower = width >= 880;
  const router = useRouter();
  const scrollRef = useRef(null);

  const {
    user,
    habits,
    gardenGrid,
    theme,
    streakInfo,
    analytics,
    gardenItems,
    completedTodayMap,
    sparkleSignal,
    addHabit,
    toggleHabitCompletion,
    loadDemoGarden,
  } = useGarden();

  const [modalOpen, setModalOpen] = useState(false);

  const activeHabits = useMemo(
    () => habits.filter((h) => h.active !== false),
    [habits]
  );

  const nextLockedItem = useMemo(
    () => gardenItems.find((g) => !g.unlocked) || null,
    [gardenItems]
  );

  const allDoneToday =
    analytics.todaysHabits.length > 0 &&
    analytics.todaysCompletedCount === analytics.todaysHabits.length;

  const heroHeight = width >= 960 ? 505 : isDesktopHud ? 460 : 330;

  const openFullGardenView = () => {
    router.push('/garden?full=1');
  };

  const scrollToHabits = () => {
    if (scrollRef.current && scrollRef.current.scrollTo) {
      scrollRef.current.scrollTo({ y: heroHeight + 160, animated: true });
    }
  };

  return (
    <AppShell hideHeader scrollRef={scrollRef}>
      {/* MOBILE ORGANIZED PROFILE & COINS HEADER (Portrait Android & Mobile Web) */}
      {!isDesktopHud && <MobileTopProfileBar />}

      {/* PANORAMIC COZY 3D FLOATING SKY ISLAND (Tap anywhere on island -> Full 3D View & Edit!) */}
      <Garden3DScene
        gardenGrid={gardenGrid}
        lighting={user.gardenLighting || 'day'}
        reducedMotion={user.reducedMotion}
        sparkleSignal={sparkleSignal}
        onTilePress={openFullGardenView}
        onIslandTap={openFullGardenView}
        homeTapBanner
        height={heroHeight}
        compact={!isDesktopHud}
        theme={theme}
        hudOverlay={
          isDesktopHud ? (
            <GardenHudWidgets
              onPressProgress={scrollToHabits}
              onOpenFullGarden={openFullGardenView}
              activePlantId={gardenGrid?.['1,1'] || 'starter_seed'}
            />
          ) : null
        }
      />

      {/* MOBILE ORGANIZED 2-COLUMN BENTO STATS ROW (Today's Progress + Current Streak) */}
      {!isDesktopHud && <MobileBentoStatsRow onPressProgress={scrollToHabits} />}

      {/* Quick Action Bar */}
      <View style={styles.quickActionsBar}>
        <View style={{ flex: 1, minWidth: 200 }}>
          <Text style={[styles.supportiveLine, { color: theme.textSecondary }]}>
            ✨ {streakInfo.supportiveMessage}
          </Text>
        </View>
        <View style={styles.quickBtns}>
          {activeHabits.length === 0 && (
            <PrimaryButton
              label="✨ Load 3D Demo"
              variant="gold"
              size="sm"
              onPress={loadDemoGarden}
              theme={theme}
            />
          )}
          <PrimaryButton
            label="Full 3D Garden"
            icon="Trees"
            variant="secondary"
            size="sm"
            onPress={openFullGardenView}
            theme={theme}
          />
          <PrimaryButton
            label="Plant Habit"
            icon="Plus"
            size="sm"
            onPress={() => setModalOpen(true)}
            theme={theme}
          />
        </View>
      </View>

      {/* INTERACTIVE DAILY WIDGETS ROW (Hydration Dew, Daily Garden Vibe, Cozy Focus Timer) */}
      <DailyWidgetsRow />

      {/* TODAY'S HABITS + NEXT UNLOCK REWARD */}
      <View style={[styles.lowerGrid, isTwoColLower && styles.lowerGridWide]}>
        <View style={{ flex: 1 }}>
          <SectionHeader
            title="Today's Garden Routines"
            subtitle="Tap any habit icon or Complete button to earn XP & Sun Coins"
            actionLabel="All Habits"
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
                  All scheduled habits complete for today!
                </Text>
                <Text style={[styles.allDoneSub, { color: theme.textSecondary }]}>
                  Your floating sky island is basking in golden sunshine.
                </Text>
              </View>
            </View>
          )}

          {analytics.todaysHabits.length === 0 ? (
            <EmptyState
              icon="Sprout"
              title={
                activeHabits.length === 0
                  ? 'Ready to grow your first habit?'
                  : 'No habits scheduled for today'
              }
              message={
                activeHabits.length === 0
                  ? 'Plant a daily routine like "Read 15 pages" or tap "Load 3D Demo" to fill your sky island with sunflowers, lanterns, and 28 days of streaks!'
                  : 'Enjoy your peaceful rest day, or plant a new daily habit anytime.'
              }
              theme={theme}
            >
              <PrimaryButton
                label="Plant My First Habit"
                icon="Plus"
                onPress={() => setModalOpen(true)}
                theme={theme}
              />
              {activeHabits.length === 0 && (
                <PrimaryButton
                  label="✨ Load Rich 3D Demo"
                  variant="gold"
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

        {nextLockedItem && (
          <View style={isTwoColLower ? { width: 320 } : { width: '100%' }}>
            <SectionHeader
              title="Next Botanical Unlock"
              subtitle="Keep checking off habits to bloom"
              theme={theme}
            />
            <AnimatedPressable
              accessibilityLabel={`Next unlock: ${nextLockedItem.name}`}
              wiggle
              onPress={() => router.push('/garden')}
              style={[
                styles.nextCard,
                {
                  backgroundColor: theme.bgElevated,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={[styles.nextArtCircle, { backgroundColor: theme.bgSoft }]}>
                <GardenItemVisual itemId={nextLockedItem.id} size={64} />
              </View>
              <Text style={[styles.nextName, { color: theme.text }]}>
                {nextLockedItem.name}
              </Text>
              <Text style={[styles.nextDesc, { color: theme.textSecondary }]}>
                {nextLockedItem.description}
              </Text>
              <View style={[styles.nextBarTrack, { backgroundColor: theme.bgSubtle }]}>
                <View
                  style={[
                    styles.nextBarFill,
                    {
                      width: `${nextLockedItem.progress}%`,
                      backgroundColor: theme.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.nextRule, { color: theme.primary }]}>
                {nextLockedItem.unlockText} ({nextLockedItem.progress}%)
              </Text>
            </AnimatedPressable>
          </View>
        )}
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
  quickActionsBar: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  supportiveLine: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  quickBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  lowerGrid: {
    gap: 22,
  },
  lowerGridWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  allDoneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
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
  nextCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  nextArtCircle: {
    width: 84,
    height: 84,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  nextName: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  nextDesc: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 14,
  },
  nextBarTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginBottom: 8,
  },
  nextBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  nextRule: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});
