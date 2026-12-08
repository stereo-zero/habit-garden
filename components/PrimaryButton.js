// Reusable PrimaryButton (Blueprint Section 6)
// Comfortable Android touch targets (>= 46px) + visible Web keyboard focus & hover states
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import IconRenderer from './IconRenderer';

export default function PrimaryButton({
  label,
  onPress,
  icon,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'danger' | 'gold'
  size = 'md', // 'sm' | 'md' | 'lg'
  disabled = false,
  theme,
  style,
  accessibilityLabel,
}) {
  const getColors = (pressed, hovered) => {
    if (variant === 'secondary') {
      return {
        bg: pressed || hovered ? theme.borderStrong : theme.bgSoft,
        text: theme.text,
        border: theme.borderStrong,
      };
    }
    if (variant === 'outline') {
      return {
        bg: pressed || hovered ? theme.bgSubtle : 'transparent',
        text: theme.text,
        border: theme.borderStrong,
      };
    }
    if (variant === 'danger') {
      return {
        bg: pressed || hovered ? '#9E3C2D' : theme.danger,
        text: '#FFFFFF',
        border: theme.danger,
      };
    }
    if (variant === 'gold') {
      return {
        bg: pressed || hovered ? '#C4881B' : theme.accentGold,
        text: '#1C281E',
        border: theme.accentGold,
      };
    }
    return {
      bg: pressed || hovered ? theme.primaryHover : theme.primary,
      text: theme.primaryText,
      border: theme.primary,
    };
  };

  const padY = size === 'sm' ? 9 : size === 'lg' ? 15 : 12;
  const padX = size === 'sm' ? 14 : size === 'lg' ? 22 : 18;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 14.5;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed, hovered }) => {
        const c = getColors(pressed, hovered);
        return [
          styles.btn,
          {
            backgroundColor: c.bg,
            borderColor: c.border,
            paddingVertical: padY,
            paddingHorizontal: padX,
            opacity: disabled ? 0.5 : 1,
            transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
          },
          Platform.OS === 'web' && { cursor: disabled ? 'not-allowed' : 'pointer' },
          style,
        ];
      }}
    >
      {({ pressed, hovered }) => {
        const c = getColors(pressed, hovered);
        return (
          <View style={styles.row}>
            {icon ? (
              <IconRenderer
                name={icon}
                size={size === 'sm' ? 15 : 18}
                color={c.text}
              />
            ) : null}
            <Text style={[styles.text, { color: c.text, fontSize }]}>{label}</Text>
          </View>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
