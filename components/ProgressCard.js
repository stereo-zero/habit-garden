// Reusable ProgressCard (Blueprint Section 6)
// Displays Daily Progress, Level/XP, or Streak Summary with progress bar
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import IconRenderer from './IconRenderer';

export default function ProgressCard({
  icon = 'Sparkles',
  iconColor,
  iconBg,
  eyebrow,
  value,
  subtitle,
  progressPercent, // optional 0..100
  progressColor,
  highlight = false,
  theme,
  style,
}) {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: highlight ? theme.bgSoft : theme.bgElevated,
          borderColor: highlight ? theme.borderStrong : theme.border,
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: iconBg || theme.bgSoft,
            },
          ]}
        >
          <IconRenderer name={icon} size={20} color={iconColor || theme.primary} />
        </View>
        <Text style={[styles.eyebrow, { color: theme.textSecondary }]}>{eyebrow}</Text>
      </View>

      <Text style={[styles.value, { color: theme.text }]}>{value}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
      ) : null}

      {typeof progressPercent === 'number' ? (
        <View style={[styles.track, { backgroundColor: theme.bgSubtle }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${Math.max(0, Math.min(100, progressPercent))}%`,
                backgroundColor: progressColor || theme.primary,
              },
            ]}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 12,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
