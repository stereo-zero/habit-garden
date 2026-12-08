// Universal Spring-Animated Pressable & Icon Pop Wrapper (works on Android + Web)
// Delivers tactile squish-on-press, bouncy overshoot release, and optional icon wiggle or spin!
import React, { useRef } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';

export default function AnimatedPressable({
  onPress,
  disabled = false,
  scaleDown = 0.91,
  popScale = 1.07,
  wiggle = false,
  spin = false,
  style,
  children,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityState,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scaleAnim, {
      toValue: scaleDown,
      speed: 36,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: popScale,
        speed: 34,
        bounciness: 14,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 26,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();

    if (spin) {
      rotateAnim.setValue(0);
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }).start();
    } else if (wiggle) {
      rotateAnim.setValue(0);
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: -1,
          duration: 75,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(rotateAnim, {
          toValue: 0,
          speed: 28,
          bounciness: 12,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const rotation = spin
    ? rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
      })
    : rotateAnim.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: ['-11deg', '0deg', '11deg'],
      });

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        Platform.OS === 'web' && { cursor: disabled ? 'not-allowed' : 'pointer' },
      ]}
    >
      <Animated.View
        style={[
          style,
          {
            opacity: disabled ? 0.5 : 1,
            transform: [{ scale: scaleAnim }, { rotate: rotation }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
