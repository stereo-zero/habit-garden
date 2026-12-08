// Interactive Daily Cozy Widgets (Hydration Cups, Mood Check-in & Focus Garden Timer)
// Every icon features spring-bounce & wiggle micro-animations when tapped!
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useGarden } from '../features/GardenContext';
import AnimatedPressable from './AnimatedPressable';
import IconRenderer from './IconRenderer';

const MOODS = [
  { id: 'blooming', emoji: '🌸', label: 'Blooming', note: 'Radiant energy! Great day to tackle a hard habit.' },
  { id: 'calm', emoji: '🌿', label: 'Calm', note: 'Peaceful & steady—gentle routines grow the deepest roots.' },
  { id: 'sunny', emoji: '☀️', label: 'Motivated', note: 'Full sunshine! Your garden thrives on this momentum.' },
  { id: 'cozy', emoji: '🍵', label: 'Cozy', note: 'Take it easy—even one small check-in counts today.' },
  { id: 'sleepy', emoji: '🌙', label: 'Low Battery', note: 'Rest is part of growth too. Be kind to yourself today.' },
];

export default function DailyWidgetsRow() {
  const { width } = useWindowDimensions();
  const isThreeCol = width >= 920;
  const { user, theme, updateUserPreferences, waterGardenSparkle } = useGarden();

  const waterCups = user.waterCups ?? 3;
  const selectedMood = user.dailyMood || 'calm';

  // Cozy Focus Pomodoro Timer (15 min quick sanctuary focus)
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          waterGardenSparkle();
          return 15 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, waterGardenSparkle]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const activeMoodObj = MOODS.find((m) => m.id === selectedMood) || MOODS[1];

  return (
    <View style={[styles.grid, isThreeCol && styles.gridWide]}>
      {/* WIDGET 1: Interactive 8-Cup Hydration Dew Widget */}
      <View
        style={[
          styles.widgetCard,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <View style={styles.widgetHeader}>
          <View style={[styles.badgeIcon, { backgroundColor: '#E0F2FE' }]}>
            <IconRenderer name="Droplets" size={18} color="#0284C7" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.widgetTitle, { color: theme.text }]}>
              Hydration Dew
            </Text>
            <Text style={[styles.widgetSub, { color: theme.textSecondary }]}>
              {waterCups} / 8 glasses today
            </Text>
          </View>
          {waterCups >= 8 && <Text style={{ fontSize: 16 }}>✨</Text>}
        </View>

        <View style={styles.cupsRow}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((cup) => {
            const filled = cup <= waterCups;
            return (
              <AnimatedPressable
                key={cup}
                accessibilityLabel={`Water glass ${cup} of 8`}
                scaleDown={0.82}
                popScale={1.2}
                wiggle
                onPress={() => {
                  const next = cup === waterCups ? cup - 1 : cup;
                  updateUserPreferences({ waterCups: next });
                  if (next === 8) waterGardenSparkle();
                }}
                style={[
                  styles.cupPill,
                  {
                    backgroundColor: filled ? '#38BDF8' : theme.bgSubtle,
                    borderColor: filled ? '#0284C7' : theme.border,
                  },
                ]}
              >
                <IconRenderer
                  name="Droplets"
                  size={14}
                  color={filled ? '#FFFFFF' : theme.textMuted}
                />
              </AnimatedPressable>
            );
          })}
        </View>
      </View>

      {/* WIDGET 2: Garden Mood & Weather Check-in Widget */}
      <View
        style={[
          styles.widgetCard,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <View style={styles.widgetHeader}>
          <View style={[styles.badgeIcon, { backgroundColor: '#FEF3C7' }]}>
            <IconRenderer name="Smile" size={18} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.widgetTitle, { color: theme.text }]}>
              Daily Garden Vibe
            </Text>
            <Text style={[styles.widgetSub, { color: theme.textSecondary }]}>
              Feeling: {activeMoodObj.label}
            </Text>
          </View>
        </View>

        <View style={styles.moodRow}>
          {MOODS.map((m) => {
            const active = selectedMood === m.id;
            return (
              <AnimatedPressable
                key={m.id}
                accessibilityLabel={`Mood: ${m.label}`}
                scaleDown={0.82}
                popScale={1.22}
                wiggle
                onPress={() => updateUserPreferences({ dailyMood: m.id })}
                style={[
                  styles.moodBtn,
                  {
                    backgroundColor: active ? theme.bgSoft : theme.bgSubtle,
                    borderColor: active ? theme.primary : theme.border,
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
              </AnimatedPressable>
            );
          })}
        </View>
        <Text
          style={[styles.moodNote, { color: theme.textSecondary }]}
          numberOfLines={2}
        >
          {activeMoodObj.note}
        </Text>
      </View>

      {/* WIDGET 3: Cozy Focus Sanctuary Timer Widget */}
      <View
        style={[
          styles.widgetCard,
          { backgroundColor: theme.bgElevated, borderColor: theme.border },
        ]}
      >
        <View style={styles.widgetHeader}>
          <View style={[styles.badgeIcon, { backgroundColor: theme.bgSoft }]}>
            <IconRenderer name="Target" size={18} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.widgetTitle, { color: theme.text }]}>
              Cozy Focus Timer
            </Text>
            <Text style={[styles.widgetSub, { color: theme.textSecondary }]}>
              15-min mindful sprint
            </Text>
          </View>
          <Text style={[styles.timerReadout, { color: theme.primary }]}>
            {mins}:{secs}
          </Text>
        </View>

        <View style={styles.timerBtnsRow}>
          <AnimatedPressable
            accessibilityLabel={running ? 'Pause focus timer' : 'Start focus timer'}
            wiggle
            onPress={() => setRunning((r) => !r)}
            style={[
              styles.timerPrimaryBtn,
              { backgroundColor: running ? theme.accentGold : theme.primary },
            ]}
          >
            <Text
              style={[
                styles.timerBtnText,
                { color: running ? '#1E2A20' : theme.primaryText },
              ]}
            >
              {running ? '⏸ Pause Focus' : '▶ Start Focus'}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Reset focus timer"
            spin
            onPress={() => {
              setRunning(false);
              setSecondsLeft(15 * 60);
            }}
            style={[
              styles.timerResetBtn,
              { backgroundColor: theme.bgSubtle, borderColor: theme.border },
            ]}
          >
            <IconRenderer name="RotateCcw" size={16} color={theme.textSecondary} />
          </AnimatedPressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: 12,
    marginTop: 18,
    marginBottom: 22,
  },
  gridWide: {
    flexDirection: 'row',
  },
  widgetCard: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    padding: 15,
    justifyContent: 'space-between',
  },
  widgetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  badgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  widgetTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  widgetSub: {
    fontSize: 12,
    marginTop: 1,
  },
  cupsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  cupPill: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  moodBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodNote: {
    fontSize: 11.5,
    marginTop: 8,
  },
  timerReadout: {
    fontSize: 20,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  timerBtnsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  timerPrimaryBtn: {
    flex: 1,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  timerResetBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
