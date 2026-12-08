// Cozy Game AppShell with Centered Floating Cream Capsule Navigation Dock
// Every navigation tab & header icon features tactile spring-bounce & wiggle/spin micro-animations!
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGarden } from '../features/GardenContext';
import { formatFriendlyDate } from '../utils/dateHelpers';
import AnimatedPressable from './AnimatedPressable';
import { CelebrationBanner } from './CelebrationOverlays';
import { Coin3DIcon } from './GardenerAvatar';
import IconRenderer from './IconRenderer';

const DOCK_ITEMS = [
  { route: '/', label: 'Home', icon: 'Home' },
  { route: '/habits', label: 'Habits', icon: 'Sprout' },
  { route: '/garden', label: 'My Garden', icon: 'Trees' },
  { route: '/achievements', label: 'Achievements', icon: 'Trophy' },
  { route: '/statistics', label: 'Statistics', icon: 'BarChart3' },
  { route: '/settings', label: 'Settings', icon: 'Settings' },
];

export default function AppShell({
  title,
  subtitle,
  headerRight,
  hideHeader = false,
  scrollRef,
  children,
}) {
  const { width } = useWindowDimensions();
  const isWide = width >= 780;
  const isCompactDock = width < 520;
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    theme,
    todayStr,
    levelInfo,
    celebration,
    dismissCelebration,
    claimSunshineCoins,
    updateUserPreferences,
  } = useGarden();

  const isRouteActive = (route) => {
    if (route === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(route);
  };

  const toggleTheme = () => {
    updateUserPreferences({ theme: user.theme === 'dark' ? 'light' : 'dark' });
  };

  const isDark = user.theme === 'dark';
  const dockBg = isDark ? 'rgba(22, 38, 29, 0.96)' : 'rgba(251, 247, 238, 0.96)';
  const dockBorder = isDark ? 'rgba(143, 175, 145, 0.28)' : 'rgba(255, 255, 255, 0.95)';
  const activeCapsuleBg = '#7EA97B';

  return (
    <SafeAreaView
      style={[styles.safeRoot, { backgroundColor: theme.bg }]}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <View style={styles.mainCol}>
        {/* Optional Compact Page Top Bar (hidden on Home where 3D Sky Island HUD shines) */}
        {!hideHeader && (
          <View
            style={[
              styles.topBar,
              {
                backgroundColor: theme.bg,
                borderBottomColor: theme.border,
                paddingHorizontal: isWide ? 28 : 16,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.pageTitle,
                  { color: theme.text, fontSize: isWide ? 24 : 20 },
                ]}
                numberOfLines={1}
              >
                {title}
              </Text>
              <Text
                style={[styles.pageSubtitle, { color: theme.textSecondary }]}
                numberOfLines={2}
              >
                {subtitle || formatFriendlyDate(todayStr)}
              </Text>
            </View>

            <View style={styles.topActions}>
              <AnimatedPressable
                accessibilityLabel={`Sun Coins: ${user.coins ?? 120}`}
                wiggle
                onPress={claimSunshineCoins}
                style={[
                  styles.statPill,
                  {
                    backgroundColor: theme.bgElevated,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Coin3DIcon size={18} />
                <Text style={[styles.statPillText, { color: theme.text }]}>
                  {user.coins ?? 120}
                </Text>
              </AnimatedPressable>

              {isWide && (
                <View
                  style={[
                    styles.statPill,
                    {
                      backgroundColor: theme.bgSoft,
                      borderColor: theme.borderStrong,
                    },
                  ]}
                >
                  <IconRenderer name="Sparkles" size={15} color={theme.primary} />
                  <Text style={[styles.statPillText, { color: theme.text }]}>
                    Lv {levelInfo.level} · {levelInfo.totalXP} XP
                  </Text>
                </View>
              )}

              <AnimatedPressable
                accessibilityLabel={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                spin
                onPress={toggleTheme}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: theme.bgElevated,
                    borderColor: theme.border,
                  },
                ]}
              >
                <IconRenderer
                  name={isDark ? 'Sun' : 'Moon'}
                  size={18}
                  color={theme.text}
                />
              </AnimatedPressable>

              {headerRight}
            </View>
          </View>
        )}

        {/* Scrollable Main Content */}
        <ScrollView
          ref={scrollRef}
          style={styles.scrollArea}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: isWide ? 24 : 12,
              paddingTop: hideHeader ? (isWide ? 14 : 8) : 18,
              paddingBottom: 112,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.maxWidthWrap}>{children}</View>
        </ScrollView>

        {/* FLOATING CREAM CAPSULE NAVIGATION DOCK (Matches Reference Image!) */}
        <View style={styles.dockOuterWrap} pointerEvents="box-none">
          <View
            style={[
              styles.dockCapsule,
              {
                backgroundColor: dockBg,
                borderColor: dockBorder,
                paddingHorizontal: isCompactDock ? 5 : 8,
                paddingVertical: isCompactDock ? 5 : 6,
              },
            ]}
          >
            {DOCK_ITEMS.map((item) => {
              const active = isRouteActive(item.route);
              const spinGear = item.icon === 'Settings';
              return (
                <AnimatedPressable
                  key={item.route}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={item.label}
                  scaleDown={0.88}
                  popScale={1.1}
                  wiggle={!spinGear}
                  spin={spinGear}
                  onPress={() => router.push(item.route)}
                  style={[
                    styles.dockTab,
                    {
                      backgroundColor: active ? activeCapsuleBg : 'transparent',
                      paddingHorizontal: isCompactDock ? 8 : isWide ? 18 : 11,
                      paddingVertical: isCompactDock ? 7 : 8,
                    },
                  ]}
                >
                  <IconRenderer
                    name={item.icon}
                    size={isCompactDock ? 18 : 20}
                    color={
                      active
                        ? '#FFFFFF'
                        : isDark
                        ? '#A8C2AE'
                        : '#4B6653'
                    }
                  />
                  <Text
                    style={[
                      styles.dockLabel,
                      {
                        fontSize: isCompactDock ? 9.5 : 11.5,
                        color: active
                          ? '#FFFFFF'
                          : isDark
                          ? '#B5CCB9'
                          : '#445C4B',
                        fontWeight: active ? '800' : '700',
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {isCompactDock && item.label === 'Achievements'
                      ? 'Awards'
                      : isCompactDock && item.label === 'Statistics'
                      ? 'Stats'
                      : isCompactDock && item.label === 'My Garden'
                      ? 'Garden'
                      : item.label}
                  </Text>
                </AnimatedPressable>
              );
            })}
          </View>
        </View>
      </View>

      {/* Celebratory XP / Coins / Level-Up / Plant Unlock Toast */}
      <CelebrationBanner
        celebration={celebration}
        onDismiss={dismissCelebration}
        theme={theme}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  mainCol: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  topBar: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  pageTitle: {
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  pageSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  statPillText: {
    fontSize: 13,
    fontWeight: '800',
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {},
  maxWidthWrap: {
    width: '100%',
    maxWidth: 1140,
    alignSelf: 'center',
  },
  dockOuterWrap: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
    alignItems: 'center',
    zIndex: 100,
  },
  dockCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 999,
    borderWidth: 1.5,
    width: '100%',
    maxWidth: 690,
    shadowColor: '#112619',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  dockTab: {
    flex: 1,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dockLabel: {
    letterSpacing: -0.1,
  },
});
