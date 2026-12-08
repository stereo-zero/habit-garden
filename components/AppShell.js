// Responsive Platform-Adaptive AppShell (Blueprint Section 2 & 4)
// Web Desktop (>= 860px): Dark Forest Left Sidebar + Top Status Bar + Multi-column Content Area
// Android & Narrow Web (< 860px): Compact Mobile Header + Scrollable Content + One-hand Bottom Navigation Bar
import React from 'react';
import {
  Platform,
  Pressable,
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
import { CelebrationBanner } from './CelebrationOverlays';
import IconRenderer from './IconRenderer';

const NAV_ITEMS = [
  {
    route: '/',
    webLabel: 'Dashboard',
    mobileLabel: 'Home',
    icon: 'Home',
  },
  {
    route: '/habits',
    webLabel: 'My Habits',
    mobileLabel: 'Habits',
    icon: 'ListChecks',
  },
  {
    route: '/garden',
    webLabel: 'My Garden',
    mobileLabel: 'Garden',
    icon: 'Flower2',
  },
  {
    route: '/achievements',
    webLabel: 'Achievements',
    mobileLabel: 'Rewards',
    icon: 'Trophy',
  },
  {
    route: '/statistics',
    webLabel: 'Statistics',
    mobileLabel: 'Stats',
    icon: 'BarChart3',
  },
  {
    route: '/settings',
    webLabel: 'Settings',
    mobileLabel: 'Settings',
    icon: 'Settings',
  },
];

export default function AppShell({ title, subtitle, headerRight, children }) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    theme,
    todayStr,
    levelInfo,
    streakInfo,
    celebration,
    dismissCelebration,
    updateUserPreferences,
  } = useGarden();

  const isRouteActive = (route) => {
    if (route === '/') return pathname === '/' || pathname === '/index';
    return pathname.startsWith(route);
  };

  const toggleTheme = () => {
    updateUserPreferences({ theme: user.theme === 'dark' ? 'light' : 'dark' });
  };

  return (
    <SafeAreaView
      style={[styles.safeRoot, { backgroundColor: theme.bg }]}
      edges={['top', 'left', 'right', 'bottom']}
    >
      <View style={styles.rootRow}>
        {/* DESKTOP LEFT SIDEBAR (Blueprint Web Navigation) */}
        {isDesktop && (
          <View style={[styles.sidebar, { backgroundColor: theme.sidebarBg }]}>
            {/* Brand Logo */}
            <View style={styles.brandRow}>
              <View style={styles.logoBadge}>
                <IconRenderer name="Sprout" size={24} color="#244B36" />
              </View>
              <View>
                <Text style={[styles.brandName, { color: theme.sidebarText }]}>
                  Habit Garden
                </Text>
                <Text style={[styles.brandTagline, { color: theme.sidebarMuted }]}>
                  Grow a little every day
                </Text>
              </View>
            </View>

            {/* Navigation Links */}
            <View style={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.route);
                return (
                  <Pressable
                    key={item.route}
                    accessibilityRole="link"
                    accessibilityLabel={item.webLabel}
                    onPress={() => router.push(item.route)}
                    style={({ hovered }) => [
                      styles.sidebarLink,
                      {
                        backgroundColor: active
                          ? theme.sidebarActiveBg
                          : hovered
                          ? 'rgba(255,255,255,0.06)'
                          : 'transparent',
                      },
                      Platform.OS === 'web' && { cursor: 'pointer' },
                    ]}
                  >
                    <IconRenderer
                      name={item.icon}
                      size={20}
                      color={active ? '#DCEBDD' : theme.sidebarMuted}
                    />
                    <Text
                      style={[
                        styles.sidebarLinkText,
                        {
                          color: active ? '#FFFFFF' : theme.sidebarMuted,
                          fontWeight: active ? '800' : '600',
                        },
                      ]}
                    >
                      {item.webLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Sidebar Level Mini-Card */}
            <View style={styles.sidebarProgressBox}>
              <View style={styles.sidebarLevelHeader}>
                <Text style={styles.sidebarLevelBadge}>
                  LEVEL {levelInfo.level}
                </Text>
                <Text style={styles.sidebarXPText}>{levelInfo.totalXP} XP</Text>
              </View>
              <Text style={styles.sidebarRankTitle}>{levelInfo.title}</Text>
              <View style={styles.sidebarBarTrack}>
                <View
                  style={[
                    styles.sidebarBarFill,
                    { width: `${levelInfo.progressPercent}%` },
                  ]}
                />
              </View>
              <Text style={styles.sidebarNextHint}>
                {levelInfo.xpNeededForNext} XP to next reward
              </Text>
            </View>
          </View>
        )}

        {/* MAIN CONTENT COLUMN */}
        <View style={styles.mainCol}>
          {/* Top Bar */}
          <View
            style={[
              styles.topBar,
              {
                backgroundColor: theme.bg,
                borderBottomColor: theme.border,
                paddingHorizontal: isDesktop ? 28 : 16,
              },
            ]}
          >
            <View style={{ flex: 1 }}>
              {!isDesktop && (
                <View style={styles.mobileBrandLine}>
                  <IconRenderer name="Sprout" size={16} color={theme.primary} />
                  <Text style={[styles.mobileBrandText, { color: theme.primary }]}>
                    HABIT GARDEN
                  </Text>
                </View>
              )}
              <Text
                style={[
                  styles.pageTitle,
                  { color: theme.text, fontSize: isDesktop ? 24 : 21 },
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

            {/* Status Pills + Theme Toggle */}
            <View style={styles.topActions}>
              <View
                style={[
                  styles.statPill,
                  {
                    backgroundColor: theme.accentGoldSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <IconRenderer name="Flame" size={15} color={theme.accentGold} />
                <Text style={[styles.statPillText, { color: theme.text }]}>
                  {streakInfo.currentStreak}d
                </Text>
              </View>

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

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Switch to ${
                  user.theme === 'dark' ? 'light' : 'dark'
                } theme`}
                onPress={toggleTheme}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: theme.bgElevated,
                    borderColor: theme.border,
                  },
                  Platform.OS === 'web' && { cursor: 'pointer' },
                ]}
              >
                <IconRenderer
                  name={user.theme === 'dark' ? 'Sun' : 'Moon'}
                  size={18}
                  color={theme.text}
                />
              </Pressable>

              {headerRight}
            </View>
          </View>

          {/* Scrollable Page Content */}
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingHorizontal: isDesktop ? 28 : 16,
                paddingBottom: isDesktop ? 40 : 92,
              },
            ]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.maxWidthWrap}>{children}</View>
          </ScrollView>

          {/* ANDROID / MOBILE BOTTOM NAVIGATION BAR */}
          {!isDesktop && (
            <View
              style={[
                styles.bottomNav,
                {
                  backgroundColor: theme.bgElevated,
                  borderTopColor: theme.border,
                },
              ]}
            >
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(item.route);
                return (
                  <Pressable
                    key={item.route}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={item.mobileLabel}
                    onPress={() => router.push(item.route)}
                    style={styles.bottomTab}
                  >
                    <View
                      style={[
                        styles.bottomIconPill,
                        active && { backgroundColor: theme.bgSoft },
                      ]}
                    >
                      <IconRenderer
                        name={item.icon}
                        size={19}
                        color={active ? theme.primary : theme.textMuted}
                      />
                    </View>
                    <Text
                      style={[
                        styles.bottomTabText,
                        {
                          color: active ? theme.primary : theme.textMuted,
                          fontWeight: active ? '800' : '600',
                        },
                      ]}
                      numberOfLines={1}
                    >
                      {item.mobileLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* Global Celebratory XP / Level-up / Plant Unlock Toast */}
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
  rootRow: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 252,
    paddingHorizontal: 18,
    paddingVertical: 22,
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 6,
    marginBottom: 24,
  },
  logoBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#DCEBDD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 12,
    marginTop: 1,
  },
  navList: {
    flex: 1,
    gap: 6,
  },
  sidebarLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  sidebarLinkText: {
    fontSize: 14.5,
  },
  sidebarProgressBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(220, 235, 221, 0.14)',
  },
  sidebarLevelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sidebarLevelBadge: {
    color: '#DCEBDD',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  sidebarXPText: {
    color: '#F0B849',
    fontSize: 12.5,
    fontWeight: '800',
  },
  sidebarRankTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 10,
  },
  sidebarBarTrack: {
    height: 7,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    overflow: 'hidden',
  },
  sidebarBarFill: {
    height: '100%',
    backgroundColor: '#8FAF91',
    borderRadius: 999,
  },
  sidebarNextHint: {
    color: '#A8C4AE',
    fontSize: 11.5,
    marginTop: 8,
  },
  mainCol: {
    flex: 1,
  },
  topBar: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  mobileBrandLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
  },
  mobileBrandText: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  pageTitle: {
    fontWeight: '800',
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
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  statPillText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
  },
  maxWidthWrap: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
  },
  bottomNav: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  bottomTab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  bottomIconPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bottomTabText: {
    fontSize: 10.5,
  },
});
