// Premium ~2.2-Second Blooming Fantasy Flower-Pot Launch Animation Screen
// Zero SVG <Defs> or transform-origin DOM warnings on React 19 Web & Android!
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';

// Compute rotated petal path around (60,60) mathematically so no SVG <G origin> prop is needed!
function makeRotatedPetalPath(deg, length, halfWidth) {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rot = (x, y) => {
    const dx = x - 60;
    const dy = y - 60;
    return `${(60 + dx * cos - dy * sin).toFixed(1)} ${(60 + dx * sin + dy * cos).toFixed(1)}`;
  };
  const tip = rot(60, 60 - length);
  const ctrlR1 = rot(60 + halfWidth, 60 - length * 0.68);
  const ctrlR2 = rot(60 + halfWidth, 60 - length * 0.28);
  const base = rot(60, 60);
  const ctrlL2 = rot(60 - halfWidth, 60 - length * 0.28);
  const ctrlL1 = rot(60 - halfWidth, 60 - length * 0.68);
  return `M ${tip} C ${ctrlR1}, ${ctrlR2}, ${base} C ${ctrlL2}, ${ctrlL1}, ${tip} Z`;
}

const OUTER_PETALS = [0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => ({
  deg,
  d: makeRotatedPetalPath(deg, 46, 13),
  fill: idx % 2 === 0 ? '#F46B96' : '#FF89B0',
}));

const INNER_PETALS = [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(
  (deg, idx) => ({
    deg,
    d: makeRotatedPetalPath(deg, 34, 9.5),
    fill: idx % 2 === 0 ? '#FFC845' : '#FFE07D',
  })
);

export default function SplashLoadingScreen({ onFinish }) {
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const containerScale = useRef(new Animated.Value(1)).current;

  const potScale = useRef(new Animated.Value(0.3)).current;
  const potTranslateY = useRef(new Animated.Value(28)).current;
  const stemScale = useRef(new Animated.Value(0)).current;
  const bloomScale = useRef(new Animated.Value(0)).current;
  const bloomRotate = useRef(new Animated.Value(0)).current;
  const haloScale = useRef(new Animated.Value(0.6)).current;
  const haloOpacity = useRef(new Animated.Value(0)).current;
  const sparkleScale = useRef(new Animated.Value(0)).current;
  const barProgress = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(potScale, {
        toValue: 1,
        speed: 14,
        bounciness: 12,
        useNativeDriver: true,
      }),
      Animated.spring(potTranslateY, {
        toValue: 0,
        speed: 14,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 480,
        delay: 140,
        useNativeDriver: true,
      }),
      Animated.timing(titleY, {
        toValue: 0,
        duration: 480,
        delay: 140,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    Animated.spring(stemScale, {
      toValue: 1,
      delay: 280,
      speed: 12,
      bounciness: 11,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.spring(bloomScale, {
        toValue: 1,
        delay: 680,
        speed: 11,
        bounciness: 15,
        useNativeDriver: true,
      }),
      Animated.timing(bloomRotate, {
        toValue: 1,
        delay: 680,
        duration: 1150,
        easing: Easing.out(Easing.back(1.3)),
        useNativeDriver: true,
      }),
      Animated.timing(haloOpacity, {
        toValue: 0.92,
        delay: 720,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(haloScale, {
        toValue: 1.15,
        delay: 720,
        speed: 8,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(880),
        Animated.spring(sparkleScale, {
          toValue: 1,
          speed: 14,
          bounciness: 16,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    Animated.timing(barProgress, {
      toValue: 1,
      duration: 1950,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: false,
    }).start(() => {
      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 340,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(containerScale, {
          toValue: 1.05,
          duration: 340,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (onFinish) onFinish();
      });
    });
  }, [
    barProgress,
    bloomRotate,
    bloomScale,
    containerOpacity,
    containerScale,
    haloOpacity,
    haloScale,
    onFinish,
    potScale,
    potTranslateY,
    sparkleScale,
    stemScale,
    titleOpacity,
    titleY,
  ]);

  const flowerSpin = bloomRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['-32deg', '0deg'],
  });

  const barWidth = barProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['8%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: containerOpacity,
          transform: [{ scale: containerScale }],
        },
      ]}
    >
      <View style={styles.stage}>
        {/* Warm Breathing Sunburst Halo */}
        <Animated.View
          style={[
            styles.haloCircle,
            {
              opacity: haloOpacity,
              transform: [{ scale: haloScale }],
            },
          ]}
        />

        {/* Twinkling Floating Star Sparkles */}
        <Animated.View
          style={[
            styles.sparklesLayer,
            {
              transform: [{ scale: sparkleScale }],
            },
          ]}
        >
          <Svg width={220} height={220} viewBox="0 0 220 220">
            {[
              [42, 56, 10, '#FFC107'],
              [176, 52, 12, '#FFB300'],
              [32, 118, 8, '#66BB6A'],
              [186, 114, 9, '#FF7043'],
              [110, 20, 11, '#FFD54F'],
            ].map(([cx, cy, r, col], idx) => (
              <Path
                key={idx}
                d={`M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${
                  cy + r
                } Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z`}
                fill={col}
              />
            ))}
          </Svg>
        </Animated.View>

        {/* Unfurling Luminous Fantasy Lotus Blossom */}
        <Animated.View
          style={[
            styles.bloomWrap,
            {
              transform: [{ scale: bloomScale }, { rotate: flowerSpin }],
            },
          ]}
        >
          <Svg width={124} height={124} viewBox="0 0 120 120">
            {OUTER_PETALS.map((p) => (
              <Path key={`o-${p.deg}`} d={p.d} fill={p.fill} />
            ))}
            {INNER_PETALS.map((p) => (
              <Path key={`i-${p.deg}`} d={p.d} fill={p.fill} />
            ))}
            <Circle cx="60" cy="60" r="15" fill="#F59E0B" />
            <Circle cx="60" cy="60" r="11" fill="#FDE047" />
            <Circle cx="56" cy="56" r="4" fill="#FFFFFF" />
          </Svg>
        </Animated.View>

        {/* Sprouting Emerald Stem & Twin Leaves */}
        <Animated.View
          style={[
            styles.stemWrap,
            {
              transform: [{ scale: stemScale }],
            },
          ]}
        >
          <Svg width={120} height={86} viewBox="0 0 120 86">
            <Path
              d="M60 80 C60 58, 60 32, 60 8"
              stroke="#46A32E"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <Path
              d="M60 56 C34 54, 20 34, 34 24 C47 16, 58 38, 60 56 Z"
              fill="#6FD143"
            />
            <Path
              d="M60 48 C86 46, 100 26, 86 16 C73 8, 62 30, 60 48 Z"
              fill="#55B832"
            />
          </Svg>
        </Animated.View>

        {/* Cute 3D-Shaded Terracotta Flower Pot */}
        <Animated.View
          style={[
            styles.potWrap,
            {
              transform: [{ translateY: potTranslateY }, { scale: potScale }],
            },
          ]}
        >
          <Svg width={130} height={96} viewBox="0 0 130 96">
            <Ellipse cx="65" cy="86" rx="44" ry="8" fill="rgba(36, 75, 54, 0.16)" />
            <Polygon points="28,24 102,24 91,82 39,82" fill="#C96F44" />
            <Polygon points="28,24 66,24 60,82 39,82" fill="#DC8256" />
            <Ellipse cx="65" cy="22" rx="37" ry="8" fill="#5D371E" />
            <Rect x="21" y="15" width="88" height="14" rx="7" fill="#E38B60" />

            {/* Happy Cozy Face on Pot */}
            <Circle cx="53" cy="51" r="3.2" fill="#4A2511" />
            <Circle cx="52" cy="50" r="1.1" fill="#FFFFFF" />
            <Circle cx="77" cy="51" r="3.2" fill="#4A2511" />
            <Circle cx="76" cy="50" r="1.1" fill="#FFFFFF" />
            <Ellipse cx="46" cy="56" rx="4" ry="2.2" fill="#F48FB1" opacity="0.6" />
            <Ellipse cx="84" cy="56" rx="4" ry="2.2" fill="#F48FB1" opacity="0.6" />
            <Path
              d="M59 56 Q65 62 71 56"
              stroke="#4A2511"
              strokeWidth="2.6"
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      </View>

      <Animated.View
        style={[
          styles.textBlock,
          {
            opacity: titleOpacity,
            transform: [{ translateY: titleY }],
          },
        ]}
      >
        <Text style={styles.appName}>Habit Garden</Text>
        <Text style={styles.tagline}>Growing your cozy 3D sanctuary...</Text>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: barWidth }]} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    backgroundColor: '#EEF7EC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  stage: {
    width: 220,
    height: 240,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  haloCircle: {
    position: 'absolute',
    top: 12,
    width: 156,
    height: 156,
    borderRadius: 78,
    backgroundColor: '#FFF0B8',
  },
  sparklesLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bloomWrap: {
    position: 'absolute',
    top: 10,
    zIndex: 4,
  },
  stemWrap: {
    position: 'absolute',
    bottom: 66,
    zIndex: 2,
  },
  potWrap: {
    zIndex: 3,
  },
  textBlock: {
    alignItems: 'center',
    marginTop: 22,
    width: '100%',
    maxWidth: 260,
  },
  appName: {
    fontSize: 28,
    fontWeight: '900',
    color: '#244B36',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#5C7A67',
    marginTop: 5,
    marginBottom: 18,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 999,
    backgroundColor: '#D6E8D5',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#4BA64F',
  },
});
