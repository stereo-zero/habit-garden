// Screen 5: Statistics (Blueprint Section 3E & 4)
// Daily completion %, Weekly 7-day bar chart, Monthly 28-day heatmap,
// Habit-wise completion history, Current & Longest streak, Total check-ins & XP earned.
import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AppShell from '../components/AppShell';
import IconRenderer from '../components/IconRenderer';
import ProgressCard from '../components/ProgressCard';
import { EmptyState, SectionHeader } from '../components/SectionHeader';
import { CATEGORY_META } from '../constants/theme';
import { useGarden } from '../features/GardenContext';

export default function StatisticsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const { habits, completions, totalXP, theme, streakInfo, analytics } = useGarden();

  const getHeatColor = (ratio) => {
    if (ratio <= 0) return theme.bgSubtle;
    if (ratio < 0.35) return theme.mode === 'dark' ? '#244A34' : '#CBE3CD';
    if (ratio < 0.7) return theme.mode === 'dark' ? '#367550' : '#8FAF91';
    if (ratio < 0.99) return theme.mode === 'dark' ? '#4DA16F' : '#4A8862';
    return theme.mode === 'dark' ? '#6AD194' : '#244B36';
  };

  return (
    <AppShell
      title="Statistics & Insights"
      subtitle="Review your daily, weekly, and monthly consistency without pressure"
    >
      {/* Top 4 KPI Cards */}
      <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
        <ProgressCard
          style={styles.kpiItem}
          icon="Sun"
          eyebrow="Today's Completion"
          value={`${analytics.todaysPercent}%`}
          subtitle={`${analytics.todaysCompletedCount} of ${analytics.todaysHabits.length} scheduled done`}
          progressPercent={analytics.todaysPercent}
          progressColor={theme.success}
          theme={theme}
        />

        <ProgressCard
          style={styles.kpiItem}
          icon="BarChart3"
          eyebrow="7-Day Average"
          value={`${analytics.weeklyAvg}%`}
          subtitle={`${analytics.activeDays28} active days in last 4 weeks`}
          progressPercent={analytics.weeklyAvg}
          progressColor={theme.secondary}
          theme={theme}
        />

        <ProgressCard
          style={styles.kpiItem}
          icon="Flame"
          iconColor={theme.accentGold}
          iconBg={theme.accentGoldSoft}
          eyebrow="Streaks"
          value={`${streakInfo.currentStreak}d Current`}
          subtitle={`Longest streak: ${streakInfo.longestStreak} days`}
          theme={theme}
        />

        <ProgressCard
          style={styles.kpiItem}
          icon="Sparkles"
          eyebrow="Lifetime Progress"
          value={`${completions.length} Check-ins`}
          subtitle={`${totalXP} total XP earned`}
          theme={theme}
        />
      </View>

      {/* Two-column Analytics Row: 7-Day Weekly Chart + 28-Day Monthly Garden Heatmap */}
      <View style={[styles.chartsRow, isWide && styles.chartsRowWide]}>
        {/* Weekly 7-Day Bar Chart */}
        <View
          style={[
            styles.panel,
            {
              flex: 1.1,
              backgroundColor: theme.bgElevated,
              borderColor: theme.border,
            },
          ]}
        >
          <SectionHeader
            title="Weekly Progress (Last 7 Days)"
            subtitle="Daily scheduled habit completion rate & XP"
            theme={theme}
          />

          <View style={styles.barsContainer}>
            {analytics.last7.map((day) => (
              <View key={day.date} style={styles.barCol}>
                <Text style={[styles.barPctLabel, { color: theme.textSecondary }]}>
                  {day.percent}%
                </Text>
                <View
                  style={[styles.barTrack, { backgroundColor: theme.bgSubtle }]}
                >
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(day.completedCount > 0 ? 10 : 3, day.percent)}%`,
                        backgroundColor: day.isToday
                          ? theme.primary
                          : theme.secondary,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.barDayLabel,
                    {
                      color: day.isToday ? theme.primary : theme.text,
                      fontWeight: day.isToday ? '800' : '600',
                    },
                  ]}
                >
                  {day.dayLabel}
                </Text>
                <Text style={[styles.barXpSub, { color: theme.textMuted }]}>
                  +{day.xpEarned}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Monthly 28-Day Consistency Heatmap */}
        <View
          style={[
            styles.panel,
            {
              flex: 0.9,
              backgroundColor: theme.bgElevated,
              borderColor: theme.border,
            },
          ]}
        >
          <SectionHeader
            title="28-Day Garden Consistency"
            subtitle={`${analytics.monthlyCheckins} check-ins over the past 4 weeks`}
            theme={theme}
          />

          <View style={styles.heatGrid}>
            {analytics.last28.map((cell) => (
              <View
                key={cell.date}
                accessibilityLabel={`${cell.shortDate}: ${cell.count} habits completed`}
                style={[
                  styles.heatCell,
                  {
                    backgroundColor: getHeatColor(cell.ratio),
                    borderColor: cell.isToday ? theme.accentGold : theme.border,
                    borderWidth: cell.isToday ? 2 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.heatCellText,
                    {
                      color:
                        cell.ratio >= 0.7 && theme.mode === 'light'
                          ? '#FFFFFF'
                          : theme.textSecondary,
                    },
                  ]}
                >
                  {cell.shortDate.split(' ')[1]}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.legendRow}>
            <Text style={[styles.legendLabel, { color: theme.textMuted }]}>Rest</Text>
            {[0, 0.25, 0.55, 0.85, 1].map((r) => (
              <View
                key={r}
                style={[
                  styles.legendSwatch,
                  { backgroundColor: getHeatColor(r), borderColor: theme.border },
                ]}
              />
            ))}
            <Text style={[styles.legendLabel, { color: theme.textMuted }]}>
              Full Bloom
            </Text>
          </View>
        </View>
      </View>

      {/* Habit-Wise Completion History */}
      <View style={{ marginTop: 24 }}>
        <SectionHeader
          title="Habit-Wise Completion History"
          subtitle="14-day timeline, total check-ins, and XP earned per habit"
          theme={theme}
        />

        {analytics.habitStats.length === 0 ? (
          <EmptyState
            icon="BarChart3"
            title="No habit history yet"
            message="Complete your habits to watch your weekly charts and 14-day habit timelines grow."
            theme={theme}
          />
        ) : (
          analytics.habitStats.map(({ habit, totalCheckins, xpTotal, last14, rate14 }) => {
            const cat = CATEGORY_META[habit.category] || CATEGORY_META.Personal;
            return (
              <View
                key={habit.id}
                style={[
                  styles.habitStatCard,
                  {
                    backgroundColor: theme.bgElevated,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.habitStatHeader}>
                  <View style={styles.habitStatTitleRow}>
                    <View
                      style={[
                        styles.miniIcon,
                        {
                          backgroundColor:
                            theme.mode === 'dark' ? theme.bgSoft : cat.softBg,
                        },
                      ]}
                    >
                      <IconRenderer
                        name={habit.icon || cat.icon}
                        size={18}
                        color={theme.mode === 'dark' ? theme.primary : cat.color}
                      />
                    </View>
                    <View>
                      <Text style={[styles.habitStatName, { color: theme.text }]}>
                        {habit.name}
                      </Text>
                      <Text
                        style={[styles.habitStatMeta, { color: theme.textSecondary }]}
                      >
                        {habit.category} · {totalCheckins} check-ins · {xpTotal} XP earned
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.rateBadge,
                      { backgroundColor: theme.bgSoft },
                    ]}
                  >
                    <Text style={[styles.rateBadgeText, { color: theme.primary }]}>
                      {rate14}% (14d)
                    </Text>
                  </View>
                </View>

                {/* 14-day dot timeline */}
                <View style={styles.dotsRow}>
                  {last14.map((d) => (
                    <View key={d.date} style={styles.dotItem}>
                      <View
                        style={[
                          styles.dotCircle,
                          {
                            backgroundColor: d.completed
                              ? theme.success
                              : d.scheduled
                              ? theme.bgSubtle
                              : 'transparent',
                            borderColor: d.completed
                              ? theme.success
                              : theme.borderStrong,
                          },
                        ]}
                      >
                        {d.completed ? (
                          <IconRenderer name="Check" size={11} color="#FFFFFF" />
                        ) : null}
                      </View>
                      <Text style={[styles.dotDayNum, { color: theme.textMuted }]}>
                        {Number(d.date.slice(-2))}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  kpiGrid: {
    gap: 12,
    marginBottom: 22,
  },
  kpiGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  kpiItem: {
    flex: 1,
    minWidth: 210,
  },
  chartsRow: {
    gap: 18,
  },
  chartsRowWide: {
    flexDirection: 'row',
  },
  panel: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 195,
    paddingTop: 12,
    gap: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
  },
  barPctLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  barTrack: {
    width: '72%',
    maxWidth: 36,
    height: 122,
    borderRadius: 10,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 10,
  },
  barDayLabel: {
    fontSize: 12.5,
    marginTop: 8,
  },
  barXpSub: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  heatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 4,
  },
  heatCell: {
    width: '12.2%',
    aspectRatio: 1,
    minWidth: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heatCellText: {
    fontSize: 11,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    marginTop: 14,
  },
  legendSwatch: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 1,
  },
  legendLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  habitStatCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  habitStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  habitStatTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  miniIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitStatName: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  habitStatMeta: {
    fontSize: 12.5,
    marginTop: 2,
  },
  rateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  rateBadgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
  },
  dotItem: {
    alignItems: 'center',
    gap: 4,
  },
  dotCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDayNum: {
    fontSize: 10,
    fontWeight: '600',
  },
});
