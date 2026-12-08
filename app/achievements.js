// Screen 4: Achievements & Level Roadmap (Blueprint Section 3D, 4 & 5)
import React, { useMemo } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AchievementBadge from '../components/AchievementBadge';
import AppShell from '../components/AppShell';
import IconRenderer from '../components/IconRenderer';
import ProgressCard from '../components/ProgressCard';
import { SectionHeader } from '../components/SectionHeader';
import { LEVEL_THRESHOLDS } from '../constants/gameRules';
import { useGarden } from '../features/GardenContext';

export default function AchievementsScreen() {
  const { width } = useWindowDimensions();
  const isTwoCol = width >= 760;
  const { theme, levelInfo, streakInfo, achievements, completions } = useGarden();

  const unlockedBadges = useMemo(
    () => achievements.filter((a) => a.unlocked).length,
    [achievements]
  );

  const badgePct = Math.round((unlockedBadges / achievements.length) * 100);

  return (
    <AppShell
      title="Achievements & Levels"
      subtitle="Celebrate steady milestones on your path to Master Gardener"
    >
      {/* Top Progress Overview */}
      <View style={[styles.summaryRow, isTwoCol && styles.summaryRowWide]}>
        <ProgressCard
          style={{ flex: 1 }}
          icon="Trophy"
          iconColor={theme.accentGold}
          iconBg={theme.accentGoldSoft}
          eyebrow="Milestones Earned"
          value={`${unlockedBadges} of ${achievements.length} Badges`}
          subtitle={`${badgePct}% of all achievements unlocked`}
          progressPercent={badgePct}
          progressColor={theme.accentGold}
          theme={theme}
        />

        <ProgressCard
          style={{ flex: 1 }}
          icon="Crown"
          eyebrow="Current Gardener Rank"
          value={`Level ${levelInfo.level} · ${levelInfo.title}`}
          subtitle={`${levelInfo.totalXP} total XP · ${completions.length} check-ins · ${streakInfo.longestStreak}d best streak`}
          progressPercent={levelInfo.progressPercent}
          progressColor={theme.primary}
          theme={theme}
        />
      </View>

      {/* Achievement Badges Grid */}
      <SectionHeader
        title="Achievement Badges"
        subtitle="Milestones unlock automatically as your habits and garden flourish"
        theme={theme}
      />

      <View style={[styles.badgesGrid, isTwoCol && styles.badgesGridWide]}>
        {achievements.map((ach) => (
          <View
            key={ach.id}
            style={[styles.badgeCell, isTwoCol && { width: '48.8%' }]}
          >
            <AchievementBadge achievement={ach} theme={theme} />
          </View>
        ))}
      </View>

      {/* Level Progression Roadmap (Blueprint Page 6 Thresholds) */}
      <View style={{ marginTop: 28 }}>
        <SectionHeader
          title="Gardener Level Thresholds"
          subtitle="Levels are calculated directly from your earned XP"
          theme={theme}
        />

        <View
          style={[
            styles.roadmapCard,
            {
              backgroundColor: theme.bgElevated,
              borderColor: theme.border,
            },
          ]}
        >
          {LEVEL_THRESHOLDS.map((lvl, idx) => {
            const reached = levelInfo.totalXP >= lvl.minXP;
            const isCurrent = levelInfo.level === lvl.level;
            return (
              <View
                key={lvl.level}
                style={[
                  styles.levelRow,
                  idx < LEVEL_THRESHOLDS.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                  },
                  isCurrent && { backgroundColor: theme.bgSoft },
                ]}
              >
                <View
                  style={[
                    styles.lvlBubble,
                    {
                      backgroundColor: reached ? theme.primary : theme.bgSubtle,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.lvlNum,
                      { color: reached ? theme.primaryText : theme.textMuted },
                    ]}
                  >
                    {lvl.level}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[styles.lvlTitle, { color: theme.text }]}>
                    {lvl.title}{' '}
                    {isCurrent ? (
                      <Text style={{ color: theme.primary }}>(Current)</Text>
                    ) : null}
                  </Text>
                  <Text style={[styles.lvlReward, { color: theme.textSecondary }]}>
                    Reward: {lvl.rewardSummary}
                  </Text>
                </View>

                <View style={styles.xpRight}>
                  <Text
                    style={[
                      styles.xpReqText,
                      { color: reached ? theme.success : theme.textMuted },
                    ]}
                  >
                    {lvl.minXP} XP
                  </Text>
                  {reached ? (
                    <IconRenderer name="Check" size={16} color={theme.success} />
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    gap: 12,
    marginBottom: 24,
  },
  summaryRowWide: {
    flexDirection: 'row',
  },
  badgesGrid: {
    gap: 12,
  },
  badgesGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeCell: {
    width: '100%',
  },
  roadmapCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 18,
    paddingVertical: 13,
  },
  lvlBubble: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lvlNum: {
    fontSize: 14,
    fontWeight: '800',
  },
  lvlTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  lvlReward: {
    fontSize: 12.5,
    marginTop: 2,
  },
  xpRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  xpReqText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
