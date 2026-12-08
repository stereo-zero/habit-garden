// Reusable PrimaryButton with Spring Bounce & Icon Wiggle Micro-Animations
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import AnimatedPressable from './AnimatedPressable';
import IconRenderer from './IconRenderer';

export default function PrimaryButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  size = 'md',
  disabled = false,
  theme,
  style,
  accessibilityLabel,
}) {
  const getColors = () => {
    if (variant === 'secondary') {
      return {
        bg: theme.bgSoft,
        text: theme.text,
        border: theme.borderStrong,
      };
    }
    if (variant === 'outline') {
      return {
        bg: 'transparent',
        text: theme.text,
        border: theme.borderStrong,
      };
    }
    if (variant === 'danger') {
      return {
        bg: theme.danger,
        text: '#FFFFFF',
        border: theme.danger,
      };
    }
    if (variant === 'gold') {
      return {
        bg: theme.accentGold,
        text: '#1C281E',
        border: theme.accentGold,
      };
    }
    return {
      bg: theme.primary,
      text: theme.primaryText,
      border: theme.primary,
    };
  };

  const c = getColors();
  const padY = size === 'sm' ? 9 : size === 'lg' ? 15 : 12;
  const padX = size === 'sm' ? 14 : size === 'lg' ? 22 : 18;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 14.5;

  return (
    <AnimatedPressable
      accessibilityLabel={accessibilityLabel || label}
      disabled={disabled}
      wiggle={Boolean(icon)}
      onPress={onPress}
      style={[
        styles.btn,
        {
          backgroundColor: c.bg,
          borderColor: c.border,
          paddingVertical: padY,
          paddingHorizontal: padX,
        },
        style,
      ]}
    >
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
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 44,
    borderRadius: 15,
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
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
