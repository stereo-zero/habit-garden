// Universal Spring-Animated Pressable & Icon Pop Wrapper (Android + Web)
// Guarantees every tapped icon/button always returns strictly to 0deg upright & scale 1!
import React, { useRef } from 'react';
import { Animated, Easing, Platform, Pressable } from 'react-native';

export default function AnimatedPressable({
  onPress,
  disabled = false,
  scaleDown = 0.92,
  popScale = 1.06,
  wiggle = false,
  spin = false,
  style,
  containerStyle,
  children,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityState,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    if (disabled) return;
    scaleAnim.stopAnimation();
    Animated.spring(scaleAnim, {
      toValue: scaleDown,
      speed: 40,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    scaleAnim.stopAnimation();
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: popScale,
        speed: 36,
        bounciness: 12,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 28,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) scaleAnim.setValue(1);
    });

    if (spin) {
      // Full 360-degree turn so the icon ALWAYS lands upright (0deg), never upside-down!
      rotateAnim.stopAnimation();
      rotateAnim.setValue(0);
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        rotateAnim.setValue(0);
      });
    } else if (wiggle) {
      rotateAnim.stopAnimation();
      rotateAnim.setValue(0);
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: -1,
          duration: 65,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 95,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 85,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
        rotateAnim.setValue(0);
      });
    }
  };

  const rotation = spin
    ? rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
      })
    : rotateAnim.interpolate({
        inputRange: [-1, 0, 1],
        outputRange: ['-6deg', '0deg', '6deg'],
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
        containerStyle,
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
