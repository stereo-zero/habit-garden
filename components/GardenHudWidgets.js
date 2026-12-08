// Adaptive Cozy Game HUD Widgets for Desktop (Floating Corner Overlays) & Mobile (Clean Bento Cards)
// Fixes every Android portrait layout issue:
// - Explicit absolute positioning on Desktop corner stacks (never pushes down!)
// - Dedicated full-width MobileTopProfileBar + 2-col MobileBentoStatsRow on phones (zero text truncation,
//   zero progress-bar overflow, and 100% unobstructed 3D Floating Sky Island view!)
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useGarden } from '../features/GardenContext';
import { getGreeting } from '../utils/dateHelpers';
import AnimatedPressable from './AnimatedPressable';
import {
  Coin3DIcon,
  Flame3DIcon,
  GardenerAvatar,
  Sprout3DIcon,
} from './GardenerAvatar';
import GardenItemVisual from './GardenItemVisual';
import IconRenderer from './IconRenderer';

export function MobileTopProfileBar() {
  const router = useRouter();
  const {
    user,
    theme,
    levelInfo,
    claimSunshineCoins,
    updateUserPreferences,
  } = useGarden();

  const cycleLighting = () => {
    const order = ['day', 'sunset', 'night'];
    const cur = user.gardenLighting || 'day';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    updateUserPreferences({ gardenLighting: next });
  };

  return (
    <View
      style={[
        styles.mobileProfileCard,
        {
          backgroundColor: theme.bgElevated,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.mobileTopRow}>
        <AnimatedPressable
          accessibilityLabel="Gardener Profile"
          wiggle
          onPress={() => router.push('/achievements')}
          containerStyle={{ flex: 1 }}
          style={styles.mobileIdentityRow}
        >
          <GardenerAvatar size={46} />
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.greetingText, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {getGreeting()}!
            </Text>
            <Text
              style={[styles.mobileNameText, { color: theme.text }]}
              numberOfLines={1}
            >
              {user.displayName || 'Anfas'} 🌿
            </Text>
          </View>
        </AnimatedPressable>

        <View style={styles.mobileActionsRow}>
          <AnimatedPressable
            accessibilityLabel={`Sun Coins: ${user.coins ?? 120}`}
            wiggle
            onPress={claimSunshineCoins}
            style={[
              styles.mobileCoinPill,
              { backgroundColor: theme.bgSubtle, borderColor: theme.border },
            ]}
          >
            <Coin3DIcon size={19} />
            <Text style={[styles.mobileCoinVal, { color: theme.text }]}>
              {user.coins ?? 120}
            </Text>
            <View style={styles.plusCircle}>
              <IconRenderer name="Plus" size={12} color={theme.text} strokeWidth={2.8} />
            </View>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Switch garden sky lighting"
            spin
            onPress={cycleLighting}
            style={[
              styles.mobileOrb,
              { backgroundColor: theme.bgSubtle, borderColor: theme.border },
            ]}
          >
            <Text style={{ fontSize: 15 }}>
              {user.gardenLighting === 'night'
                ? '🌙'
                : user.gardenLighting === 'sunset'
                ? '🌅'
                : '☀️'}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Open Settings"
            spin
            onPress={() => router.push('/settings')}
            style={[
              styles.mobileOrb,
              { backgroundColor: theme.bgSubtle, borderColor: theme.border },
            ]}
          >
            <IconRenderer name="Settings" size={17} color={theme.text} />
          </AnimatedPressable>
        </View>
      </View>

      <View style={styles.mobileXpRow}>
        <Text style={[styles.mobileLvlText, { color: theme.primary }]}>
          Level {levelInfo.level} · {levelInfo.title}
        </Text>
        <Text style={[styles.mobileXpText, { color: theme.textSecondary }]}>
          {levelInfo.totalXP} / {levelInfo.nextLevelMinXP} XP
        </Text>
      </View>
      <View style={[styles.xpTrack, { backgroundColor: theme.bgSubtle }]}>
        <View
          style={[
            styles.xpFill,
            { width: `${Math.max(8, levelInfo.progressPercent)}%` },
          ]}
        />
      </View>
    </View>
  );
}

export function MobileBentoStatsRow({ onPressProgress }) {
  const router = useRouter();
  const { theme, streakInfo, analytics } = useGarden();
  const doneCount = analytics.todaysCompletedCount;
  const totalToday = analytics.todaysHabits.length;

  return (
    <View style={styles.mobileBentoRow}>
      <AnimatedPressable
        accessibilityLabel="Today's Progress"
        wiggle
        onPress={onPressProgress || (() => router.push('/habits'))}
        containerStyle={{ flex: 1 }}
        style={[
          styles.mobileBentoCard,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <View style={styles.bentoTop}>
          <Sprout3DIcon size={26} />
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.widgetCaption, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              Today's Progress
            </Text>
            <Text style={[styles.widgetBigVal, { color: theme.text }]}>
              {doneCount} / {totalToday}
            </Text>
          </View>
        </View>
        <View style={[styles.bentoTrack, { backgroundColor: theme.bgSubtle }]}>
          <View
            style={[
              styles.xpFill,
              { width: `${Math.min(100, analytics.todaysPercent)}%` },
            ]}
          />
        </View>
      </AnimatedPressable>

      <AnimatedPressable
        accessibilityLabel="Current Streak"
        wiggle
        onPress={() => router.push('/statistics')}
        containerStyle={{ flex: 1 }}
        style={[
          styles.mobileBentoCard,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <View style={styles.bentoTop}>
          <Flame3DIcon size={26} />
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.widgetCaption, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              Current Streak
            </Text>
            <Text style={[styles.widgetBigVal, { color: theme.text }]}>
              {streakInfo.currentStreak}{' '}
              {streakInfo.currentStreak === 1 ? 'Day' : 'Days'}
            </Text>
          </View>
        </View>
        <Text
          style={[styles.bentoSubHint, { color: theme.textMuted }]}
          numberOfLines={1}
        >
          Best: {streakInfo.longestStreak} days
        </Text>
      </AnimatedPressable>
    </View>
  );
}

export default function GardenHudWidgets({
  onPressProgress,
  onOpenFullGarden,
  activePlantId = 'starter_seed',
}) {
  const router = useRouter();
  const {
    user,
    levelInfo,
    streakInfo,
    analytics,
    claimSunshineCoins,
    updateUserPreferences,
  } = useGarden();

  const isDark = user.theme === 'dark';
  const cardBg = isDark ? 'rgba(22, 38, 29, 0.91)' : 'rgba(252, 249, 241, 0.94)';
  const cardBorder = isDark ? 'rgba(143, 175, 145, 0.28)' : 'rgba(255, 255, 255, 0.90)';
  const primaryText = isDark ? '#F2F8F3' : '#233D2C';
  const subText = isDark ? '#A9C2AE' : '#5E7464';
  const trackBg = isDark ? 'rgba(255,255,255,0.14)' : '#E2E6DC';

  const doneCount = analytics.todaysCompletedCount;
  const totalToday = analytics.todaysHabits.length;

  const cycleLighting = () => {
    const order = ['day', 'sunset', 'night'];
    const cur = user.gardenLighting || 'day';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    updateUserPreferences({ gardenLighting: next });
  };

  return (
    <>
      {/* EXPLICIT TOP-LEFT FLOATING STACK (Never drops to bottom!) */}
      <View style={styles.leftAnchor} pointerEvents="box-none">
        <AnimatedPressable
          accessibilityLabel="Gardener Profile Card"
          wiggle
          onPress={() => router.push('/achievements')}
          style={[
            styles.profileCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
          ]}
        >
          <View style={styles.profileRow}>
            <GardenerAvatar size={54} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.greetingText, { color: subText }]} numberOfLines={1}>
                {getGreeting()}!
              </Text>
              <Text style={[styles.nameText, { color: primaryText }]} numberOfLines={1}>
                {user.displayName || 'Anfas'} 🌿
              </Text>
              <Text style={[styles.levelLabel, { color: primaryText }]}>
                Level {levelInfo.level}
              </Text>
            </View>
          </View>

          <View style={[styles.xpTrack, { backgroundColor: trackBg }]}>
            <View
              style={[
                styles.xpFill,
                { width: `${Math.max(8, levelInfo.progressPercent)}%` },
              ]}
            />
          </View>
          <Text style={[styles.xpReadout, { color: subText }]}>
            {levelInfo.totalXP} / {levelInfo.nextLevelMinXP} XP
          </Text>
        </AnimatedPressable>

        <AnimatedPressable
          accessibilityLabel="Today's Habit Progress Widget"
          wiggle
          onPress={onPressProgress || (() => router.push('/habits'))}
          style={[
            styles.statPillCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
          ]}
        >
          <Sprout3DIcon size={28} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.widgetCaption, { color: subText }]}>
              Today's Progress
            </Text>
            <Text style={[styles.widgetBigVal, { color: primaryText }]}>
              {doneCount} / {totalToday}
            </Text>
            <View style={[styles.bentoTrack, { backgroundColor: trackBg }]}>
              <View
                style={[
                  styles.xpFill,
                  { width: `${Math.min(100, analytics.todaysPercent)}%` },
                ]}
              />
            </View>
          </View>
        </AnimatedPressable>

        <AnimatedPressable
          accessibilityLabel="Current Streak Widget"
          wiggle
          onPress={() => router.push('/statistics')}
          style={[
            styles.statPillCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
          ]}
        >
          <Flame3DIcon size={28} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.widgetCaption, { color: subText }]}>
              Current Streak
            </Text>
            <Text style={[styles.widgetBigVal, { color: primaryText }]}>
              {streakInfo.currentStreak}{' '}
              {streakInfo.currentStreak === 1 ? 'Day' : 'Days'}
            </Text>
          </View>
        </AnimatedPressable>
      </View>

      {/* EXPLICIT TOP-RIGHT FLOATING STACK */}
      <View style={styles.rightAnchor} pointerEvents="box-none">
        <View style={styles.topRightBar} pointerEvents="box-none">
          <AnimatedPressable
            accessibilityLabel={`Sun Coins: ${user.coins || 120}. Tap to claim daily sunshine bonus`}
            wiggle
            onPress={claimSunshineCoins}
            style={[
              styles.coinPill,
              { backgroundColor: cardBg, borderColor: cardBorder },
            ]}
          >
            <Coin3DIcon size={22} />
            <Text style={[styles.coinVal, { color: primaryText }]}>
              {user.coins ?? 120}
            </Text>
            <View style={styles.plusCircle}>
              <IconRenderer name="Plus" size={13} color="#4E6455" strokeWidth={2.8} />
            </View>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Switch sky island time of day"
            spin
            onPress={cycleLighting}
            style={[
              styles.iconOrb,
              { backgroundColor: cardBg, borderColor: cardBorder },
            ]}
          >
            <Text style={{ fontSize: 16 }}>
              {user.gardenLighting === 'night'
                ? '🌙'
                : user.gardenLighting === 'sunset'
                ? '🌅'
                : '☀️'}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Open Settings"
            spin
            onPress={() => router.push('/settings')}
            style={[
              styles.iconOrb,
              { backgroundColor: cardBg, borderColor: cardBorder },
            ]}
          >
            <IconRenderer name="Settings" size={19} color={primaryText} />
          </AnimatedPressable>
        </View>

        <AnimatedPressable
          accessibilityLabel="Open Full 3D Sky Garden Editor with Nature Sounds"
          wiggle
          onPress={onOpenFullGarden || (() => router.push('/garden?full=1'))}
          style={[
            styles.yourGardenCard,
            { backgroundColor: cardBg, borderColor: cardBorder },
          ]}
        >
          <View style={styles.ygHeader}>
            <Sprout3DIcon size={18} />
            <Text style={[styles.ygTitle, { color: primaryText }]}>
              Your Garden
            </Text>
          </View>
          <Text style={[styles.ygSub, { color: subText }]}>
            A greener you!
          </Text>
          <View style={styles.ygPreviewWrap}>
            <GardenItemVisual itemId={activePlantId || 'starter_seed'} size={54} />
          </View>
          <Text style={[styles.ygTapHint, { color: '#3F8F42' }]}>
            ⛶ Full 3D & Sounds
          </Text>
        </AnimatedPressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  // Mobile Header & Bento Stats
  mobileProfileCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 13,
    marginBottom: 10,
  },
  mobileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  mobileIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileNameText: {
    fontSize: 17.5,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  mobileActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mobileCoinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  mobileCoinVal: {
    fontSize: 13.5,
    fontWeight: '900',
  },
  mobileOrb: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileXpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 5,
  },
  mobileLvlText: {
    fontSize: 12,
    fontWeight: '800',
  },
  mobileXpText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  mobileBentoRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  mobileBentoCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  bentoTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  bentoTrack: {
    width: '100%',
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 8,
  },
  bentoSubHint: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 7,
  },

  // Desktop Floating Corner Stacks
  leftAnchor: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 224,
    gap: 9,
  },
  rightAnchor: {
    position: 'absolute',
    top: 14,
    right: 14,
    alignItems: 'flex-end',
    gap: 10,
  },
  profileCard: {
    width: '100%',
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 13,
    shadowColor: '#132A1C',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  greetingText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  nameText: {
    fontSize: 18.5,
    fontWeight: '900',
    letterSpacing: -0.3,
    marginTop: 1,
  },
  levelLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  xpTrack: {
    width: '100%',
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#67BA54',
  },
  xpReadout: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
    marginTop: 4,
  },
  statPillCard: {
    width: '100%',
    borderRadius: 19,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#132A1C',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  widgetCaption: {
    fontSize: 11,
    fontWeight: '700',
  },
  widgetBigVal: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 1,
  },
  topRightBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingLeft: 8,
    paddingRight: 7,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
    shadowColor: '#132A1C',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  coinVal: {
    fontSize: 15,
    fontWeight: '900',
  },
  plusCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(130, 155, 136, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOrb: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#132A1C',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  yourGardenCard: {
    width: 150,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#132A1C',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  ygHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  ygTitle: {
    fontSize: 13,
    fontWeight: '800',
  },
  ygSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  ygPreviewWrap: {
    marginVertical: 4,
  },
  ygTapHint: {
    fontSize: 10.5,
    fontWeight: '800',
  },
});
