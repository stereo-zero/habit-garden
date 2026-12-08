// Reusable GardenItem Card (Blueprint Section 6)
// Displays plant/decoration illustration, unlock requirement, progress & "Select to Plant" control
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import GardenItemVisual from './GardenItemVisual';
import IconRenderer from './IconRenderer';

export default function GardenItemCard({
  item,
  selected = false,
  onSelect,
  placedCount = 0,
  theme,
}) {
  const unlocked = item.unlocked;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${
        unlocked ? 'unlocked, tap to select for planting' : `locked: ${item.unlockText}`
      }`}
      disabled={!unlocked || !onSelect}
      onPress={() => unlocked && onSelect && onSelect(item.id)}
      style={({ pressed, hovered }) => [
        styles.card,
        {
          backgroundColor: selected
            ? theme.bgSoft
            : unlocked
            ? theme.bgElevated
            : theme.bgSubtle,
          borderColor: selected
            ? theme.primary
            : hovered && unlocked
            ? theme.secondary
            : theme.border,
          borderWidth: selected ? 2 : 1,
          transform: [{ scale: pressed && unlocked ? 0.98 : 1 }],
        },
        Platform.OS === 'web' && unlocked && onSelect && { cursor: 'pointer' },
      ]}
    >
      <View style={styles.topRow}>
        <View
          style={[
            styles.artBox,
            {
              backgroundColor: unlocked ? theme.bgSoft : theme.bgElevated,
            },
          ]}
        >
          <GardenItemVisual itemId={item.id} size={58} locked={!unlocked} />
          {!unlocked ? (
            <View style={[styles.lockBadge, { backgroundColor: theme.bgElevated }]}>
              <IconRenderer name="Lock" size={13} color={theme.textMuted} />
            </View>
          ) : null}
        </View>

        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
          <Text style={[styles.typeBadge, { color: theme.accentBrown }]}>
            {item.type.toUpperCase()}
            {placedCount > 0 ? ` · ${placedCount} IN GARDEN` : ''}
          </Text>
          <Text
            style={[styles.desc, { color: theme.textSecondary }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        </View>
      </View>

      {unlocked ? (
        <View style={[styles.footerRow, { borderTopColor: theme.border }]}>
          <View style={styles.unlockedTag}>
            <IconRenderer name="Check" size={14} color={theme.success} />
            <Text style={[styles.unlockedText, { color: theme.success }]}>Unlocked</Text>
          </View>
          {onSelect ? (
            <Text
              style={[
                styles.selectCta,
                { color: selected ? theme.primary : theme.textSecondary },
              ]}
            >
              {selected ? '✓ Selected to Plant' : 'Tap to Plant'}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.lockedFooter}>
          <View style={styles.reqRow}>
            <Text style={[styles.reqText, { color: theme.textMuted }]} numberOfLines={1}>
              🔒 {item.unlockText}
            </Text>
            <Text style={[styles.pctText, { color: theme.textSecondary }]}>
              {item.progress}%
            </Text>
          </View>
          <View style={[styles.track, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.fill,
                { width: `${item.progress}%`, backgroundColor: theme.secondary },
              ]}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 14,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  artBox: {
    width: 68,
    height: 68,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lockBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15.5,
    fontWeight: '800',
  },
  typeBadge: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 2,
    marginBottom: 4,
  },
  desc: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  footerRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  unlockedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  unlockedText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  selectCta: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  lockedFooter: {
    marginTop: 12,
  },
  reqRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  reqText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  pctText: {
    fontSize: 12,
    fontWeight: '700',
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
