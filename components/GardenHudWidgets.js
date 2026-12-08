// Floating Cozy Game HUD Widgets (overlaid on the 3D Sky Island Stage)
// Matches the warm frosted-cream floating cards:
// Top-Left: 3D Gardener Profile Card ("Good Morning! Anfas 🌿 Level N XP"), Today's Progress, Current Streak
// Top-Right: Sun Coins Pill ("120 +"), Spinning Settings Gear, and "Your Garden — A greener you!" card
import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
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

export default function GardenHudWidgets({
  onPressProgress,
  showYourGardenCard = true,
  activePlantId = 'starter_seed',
}) {
  const { width } = useWindowDimensions();
  const isCompactPhone = width < 640;
  const router = useRouter();

  const {
    user,
    levelInfo,
    streakInfo,
    analytics,
    claimSunshineCoins,
    waterGardenSparkle,
    updateUserPreferences,
  } = useGarden();

  const isDark = user.theme === 'dark';
  const cardBg = isDark ? 'rgba(22, 38, 29, 0.90)' : 'rgba(252, 249, 241, 0.93)';
  const cardBorder = isDark ? 'rgba(143, 175, 145, 0.28)' : 'rgba(255, 255, 255, 0.88)';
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
    <View style={styles.hudContainer} pointerEvents="box-none">
      {/* TOP ROW: Left Profile Stack + Right Coins/Settings/Your Garden Stack */}
      <View style={styles.topRow} pointerEvents="box-none">
        {/* LEFT FLOATING WIDGET STACK */}
        <View style={[styles.leftStack, isCompactPhone && { maxWidth: 196 }]} pointerEvents="box-none">
          {/* 1. Gardener Profile Card */}
          <AnimatedPressable
            accessibilityLabel="Gardener Profile Card"
            wiggle
            onPress={() => router.push('/achievements')}
            style={[
              styles.profileCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                padding: isCompactPhone ? 10 : 13,
              },
            ]}
          >
            <View style={styles.profileRow}>
              <GardenerAvatar size={isCompactPhone ? 44 : 56} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.greetingText, { color: subText }]} numberOfLines={1}>
                  {getGreeting()}!
                </Text>
                <Text
                  style={[
                    styles.nameText,
                    { color: primaryText, fontSize: isCompactPhone ? 16 : 19 },
                  ]}
                  numberOfLines={1}
                >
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

          {/* 2. Today's Progress Widget Pill */}
          <AnimatedPressable
            accessibilityLabel="Today's Habit Progress Widget"
            wiggle
            onPress={onPressProgress || (() => router.push('/habits'))}
            style={[
              styles.statPillCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                paddingVertical: isCompactPhone ? 8 : 10,
                paddingHorizontal: isCompactPhone ? 10 : 13,
              },
            ]}
          >
            <Sprout3DIcon size={isCompactPhone ? 24 : 28} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.widgetCaption, { color: subText }]}>
                Today's Progress
              </Text>
              <Text style={[styles.widgetBigVal, { color: primaryText }]}>
                {doneCount} / {totalToday}
              </Text>
              <View style={[styles.miniTrack, { backgroundColor: trackBg }]}>
                <View
                  style={[
                    styles.xpFill,
                    { width: `${analytics.todaysPercent}%` },
                  ]}
                />
              </View>
            </View>
          </AnimatedPressable>

          {/* 3. Current Streak Widget Pill */}
          <AnimatedPressable
            accessibilityLabel="Current Streak Widget"
            wiggle
            onPress={() => router.push('/statistics')}
            style={[
              styles.statPillCard,
              {
                backgroundColor: cardBg,
                borderColor: cardBorder,
                paddingVertical: isCompactPhone ? 8 : 10,
                paddingHorizontal: isCompactPhone ? 10 : 13,
              },
            ]}
          >
            <Flame3DIcon size={isCompactPhone ? 24 : 28} />
            <View>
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

        {/* RIGHT FLOATING WIDGET STACK */}
        <View style={styles.rightStack} pointerEvents="box-none">
          <View style={styles.topRightBar} pointerEvents="box-none">
            {/* Sun Coins Pill ("🪙 120 +") */}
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

            {/* Sky Ambiance Cycle Button (Day / Sunset / Night) */}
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

            {/* Spinning Settings Gear Button */}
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

          {/* "Your Garden — A greener you!" Floating Mini-Card (Desktop & Tablet) */}
          {showYourGardenCard && !isCompactPhone && (
            <AnimatedPressable
              accessibilityLabel="Your Garden quick sparkle and customize widget"
              wiggle
              onPress={waterGardenSparkle}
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
              <Text style={[styles.ygTapHint, { color: '#4B9B48' }]}>
                ✨ Tap to nourish
              </Text>
            </AnimatedPressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hudContainer: {
    ...StyleSheet.absoluteFillObject,
    padding: 14,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  leftStack: {
    gap: 9,
    maxWidth: 235,
  },
  profileCard: {
    borderRadius: 22,
    borderWidth: 1.5,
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
    fontSize: 12,
    fontWeight: '700',
  },
  nameText: {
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
    height: 7,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 9,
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
    borderRadius: 19,
    borderWidth: 1.5,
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
  miniTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 5,
    minWidth: 96,
  },
  rightStack: {
    alignItems: 'flex-end',
    gap: 10,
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
    width: 22,
    height: 22,
    borderRadius: 11,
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
    width: 146,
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
