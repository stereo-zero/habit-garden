// Reusable SectionHeader & EmptyState (Blueprint Section 6)
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconRenderer from './IconRenderer';

export function SectionHeader({ title, subtitle, actionLabel, onAction, theme }) {
  return (
    <View style={styles.headerRow}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{subtitle}</Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={({ pressed, hovered }) => [
            styles.actionBtn,
            {
              backgroundColor: pressed || hovered ? theme.bgSoft : 'transparent',
              borderColor: theme.borderStrong,
            },
          ]}
        >
          <Text style={[styles.actionText, { color: theme.primary }]}>{actionLabel}</Text>
          <IconRenderer name="ChevronRight" size={15} color={theme.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({ icon = 'Sprout', title, message, children, theme }) {
  return (
    <View
      style={[
        styles.emptyCard,
        {
          backgroundColor: theme.bgElevated,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: theme.bgSoft }]}>
        <IconRenderer name={icon} size={28} color={theme.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.emptyMsg, { color: theme.textSecondary }]}>{message}</Text>
      {children ? <View style={styles.emptyActions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13.5,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptyMsg: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 420,
  },
  emptyActions: {
    marginTop: 18,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
  },
});
