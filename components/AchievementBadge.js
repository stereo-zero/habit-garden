// Reusable AchievementBadge Card (Blueprint Section 6)
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import IconRenderer from './IconRenderer';

export default function AchievementBadge({ achievement, theme }) {
  const unlocked = achievement.unlocked;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: unlocked ? theme.bgElevated : theme.bgSubtle,
          borderColor: unlocked ? theme.borderStrong : theme.border,
        },
      ]}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.medal,
            {
              backgroundColor: unlocked ? theme.accentGoldSoft : theme.bgElevated,
              borderColor: unlocked ? theme.accentGold : theme.border,
            },
          ]}
        >
          <IconRenderer
            name={unlocked ? achievement.icon : 'Lock'}
            size={24}
            color={unlocked ? theme.accentGold : theme.textMuted}
          />
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: theme.text }]}>{achievement.title}</Text>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor: unlocked ? theme.successSoft : theme.bgElevated,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  { color: unlocked ? theme.success : theme.textMuted },
                ]}
              >
                {unlocked
                  ? '★ Earned'
                  : `${Math.min(achievement.currentValue, achievement.target)} / ${
                      achievement.target
                    }`}
              </Text>
            </View>
          </View>

          <Text style={[styles.desc, { color: theme.textSecondary }]}>
            {achievement.description}
          </Text>

          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.fill,
                {
                  width: `${achievement.progress}%`,
                  backgroundColor: unlocked ? theme.accentGold : theme.secondary,
                },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  medal: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  desc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  track: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
