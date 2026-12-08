// Screen 3: My Garden (Immersive Full-View 3D Sky Island Explorer, Editor & Nature Soundscape)
// - Automatically plays cozy music-box BGM + forest nature birds + light waterfall stream (with mute toggle!)
// - Supports Full-Screen 3D View (tapped from Home or toggled via "⛶ Full View") with floating Quick-Plant tray
//   so you can orbit 360°, pinch/button-zoom surroundings, and plant directly in full screen!
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import AnimatedPressable from '../components/AnimatedPressable';
import AppShell from '../components/AppShell';
import Garden3DScene from '../components/Garden3DScene';
import GardenItemCard from '../components/GardenItemCard';
import GardenItemVisual from '../components/GardenItemVisual';
import IconRenderer from '../components/IconRenderer';
import { SectionHeader } from '../components/SectionHeader';
import { useGarden } from '../features/GardenContext';

const HERO_PLOT_TOTAL = 9; // 3x3 prominent raised timber beds

export default function MyGardenScreen() {
  const { width, height: windowHeight } = useWindowDimensions();
  const isTwoColGrid = width >= 720;
  const params = useLocalSearchParams();

  const {
    user,
    gardenGrid,
    theme,
    levelInfo,
    gardenItems,
    sparkleSignal,
    placeGardenItem,
    clearGardenGrid,
    autoArrangeGarden,
    updateUserPreferences,
  } = useGarden();

  const [selectedTool, setSelectedTool] = useState('sunlit_flower');
  const [filterTab, setFilterTab] = useState('all');
  const [fullView, setFullView] = useState(params?.full === '1');
  const [audioMuted, setAudioMuted] = useState(false);

  useEffect(() => {
    if (params?.full === '1') {
      setFullView(true);
    }
  }, [params?.full]);

  const unlockedItems = useMemo(
    () => gardenItems.filter((g) => g.unlocked),
    [gardenItems]
  );
  const unlockedCount = unlockedItems.length;

  const placedCountsMap = useMemo(() => {
    const counts = {};
    Object.values(gardenGrid || {}).forEach((id) => {
      if (id) counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }, [gardenGrid]);

  const totalPlaced = useMemo(
    () => Math.min(HERO_PLOT_TOTAL, Object.values(gardenGrid || {}).filter(Boolean).length),
    [gardenGrid]
  );

  const visibleItems = useMemo(() => {
    if (filterTab === 'unlocked') return unlockedItems;
    if (filterTab === 'locked') return gardenItems.filter((g) => !g.unlocked);
    return gardenItems;
  }, [gardenItems, unlockedItems, filterTab]);

  const handleTilePress = (row, col) => {
    if (selectedTool === '__erase__') {
      placeGardenItem(row, col, null);
      return;
    }
    if (!selectedTool) return;
    const item = gardenItems.find((g) => g.id === selectedTool);
    if (item && item.unlocked) {
      placeGardenItem(row, col, item.id);
    }
  };

  // Full-view height fills viewport cleanly above the floating bottom dock
  const fullViewHeight = Math.max(420, windowHeight - 126);
  const normalHeight = width >= 860 ? 465 : 370;

  // Floating Quick-Plant Brush Tray shown inside Full-View 3D Mode!
  const fullViewTray = fullView ? (
    <View style={styles.fullTrayOuter} pointerEvents="box-none">
      <View style={styles.fullTrayCard}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.fullTrayScroll}
        >
          <AnimatedPressable
            accessibilityLabel="Auto-Arrange garden"
            onPress={autoArrangeGarden}
            style={styles.trayToolPill}
          >
            <IconRenderer name="Wand2" size={16} color="#244B36" />
            <Text style={styles.trayToolText}>Auto</Text>
          </AnimatedPressable>

          <AnimatedPressable
            accessibilityLabel="Eraser tool"
            onPress={() =>
              setSelectedTool((cur) => (cur === '__erase__' ? null : '__erase__'))
            }
            style={[
              styles.trayToolPill,
              selectedTool === '__erase__' && styles.trayToolActive,
            ]}
          >
            <IconRenderer
              name="Eraser"
              size={16}
              color={selectedTool === '__erase__' ? '#FFFFFF' : '#244B36'}
            />
            <Text
              style={[
                styles.trayToolText,
                selectedTool === '__erase__' && { color: '#FFFFFF' },
              ]}
            >
              Eraser
            </Text>
          </AnimatedPressable>

          {unlockedItems.map((item) => {
            const active = selectedTool === item.id;
            return (
              <AnimatedPressable
                key={item.id}
                accessibilityLabel={`Select ${item.name} to plant`}
                onPress={() => setSelectedTool(item.id)}
                style={[styles.trayPlantChip, active && styles.trayPlantChipActive]}
              >
                <GardenItemVisual itemId={item.id} size={28} />
                <Text
                  style={[
                    styles.trayPlantName,
                    active && { color: '#FFFFFF' },
                  ]}
                  numberOfLines={1}
                >
                  {item.name.split(' ')[0]}
                </Text>
              </AnimatedPressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  ) : null;

  return (
    <AppShell
      hideHeader={fullView}
      title="My 3D Sky Garden"
      subtitle={`Level ${levelInfo.level} ${levelInfo.title} · ${unlockedCount} of ${gardenItems.length} unlocked`}
    >
      {/* Interactive 3D Floating Sky Island Stage + Ambient BGM, Birds & Light Waterfall Sound */}
      <Garden3DScene
        gardenGrid={gardenGrid}
        selectedTool={selectedTool}
        onTilePress={handleTilePress}
        lighting={user.gardenLighting || 'day'}
        onChangeLighting={(mode) => updateUserPreferences({ gardenLighting: mode })}
        showLightingControls
        showZoomControls
        ambientAudioEnabled
        audioMuted={audioMuted}
        onToggleAudioMute={() => setAudioMuted((m) => !m)}
        fullView={fullView}
        onToggleFullView={() => setFullView((v) => !v)}
        bottomOverlay={fullViewTray}
        reducedMotion={user.reducedMotion}
        sparkleSignal={sparkleSignal}
        height={fullView ? fullViewHeight : normalHeight}
        theme={theme}
      />

      {/* Standard View: Brush Toolbar + Full Botanical & Decoration Catalog */}
      {!fullView && (
        <>
          <View
            style={[
              styles.toolbar,
              {
                backgroundColor: theme.bgElevated,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={styles.toolbarInfo}>
              <IconRenderer name="Sprout" size={18} color={theme.primary} />
              <Text style={[styles.toolbarText, { color: theme.text }]}>
                {selectedTool === '__erase__'
                  ? 'Active Tool: Plot Eraser (tap any soil bed to clear)'
                  : selectedTool
                  ? `Active Brush: ${
                      gardenItems.find((g) => g.id === selectedTool)?.name ||
                      'Sunlit Daisy Cluster'
                    }`
                  : 'Select an unlocked plant below and tap any soil bed'}
              </Text>
            </View>

            <View style={styles.toolbarBtns}>
              <AnimatedPressable
                accessibilityLabel="Auto-Arrange garden plots"
                wiggle
                onPress={autoArrangeGarden}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: theme.bgSoft,
                    borderColor: theme.borderStrong,
                  },
                ]}
              >
                <IconRenderer name="Wand2" size={15} color={theme.primary} />
                <Text style={[styles.toolChipText, { color: theme.primary }]}>
                  Auto-Arrange
                </Text>
              </AnimatedPressable>

              <AnimatedPressable
                accessibilityLabel="Eraser tool"
                wiggle
                onPress={() =>
                  setSelectedTool((cur) => (cur === '__erase__' ? null : '__erase__'))
                }
                style={[
                  styles.toolChip,
                  {
                    backgroundColor:
                      selectedTool === '__erase__' ? theme.primary : theme.bgSubtle,
                    borderColor:
                      selectedTool === '__erase__' ? theme.primary : theme.border,
                  },
                ]}
              >
                <IconRenderer
                  name="Eraser"
                  size={15}
                  color={selectedTool === '__erase__' ? theme.primaryText : theme.text}
                />
                <Text
                  style={[
                    styles.toolChipText,
                    {
                      color:
                        selectedTool === '__erase__' ? theme.primaryText : theme.text,
                    },
                  ]}
                >
                  Eraser
                </Text>
              </AnimatedPressable>

              <AnimatedPressable
                accessibilityLabel="Reset island soil beds"
                onPress={clearGardenGrid}
                style={[
                  styles.toolChip,
                  {
                    backgroundColor: theme.bgSubtle,
                    borderColor: theme.border,
                  },
                ]}
              >
                <IconRenderer name="RotateCcw" size={15} color={theme.textSecondary} />
                <Text style={[styles.toolChipText, { color: theme.textSecondary }]}>
                  Clear ({totalPlaced}/{HERO_PLOT_TOTAL})
                </Text>
              </AnimatedPressable>
            </View>
          </View>

          <View style={{ marginTop: 24 }}>
            <SectionHeader
              title="Botanical & Decoration Catalog"
              subtitle="Tap any unlocked plant, flower, tree, or stone lantern to plant it onto your 3D floating sky island"
              theme={theme}
            />

            <View style={styles.filterTabs}>
              {[
                { id: 'all', label: `All (${gardenItems.length})` },
                { id: 'unlocked', label: `Unlocked (${unlockedCount})` },
                {
                  id: 'locked',
                  label: `Locked (${gardenItems.length - unlockedCount})`,
                },
              ].map((t) => {
                const active = filterTab === t.id;
                return (
                  <AnimatedPressable
                    key={t.id}
                    accessibilityLabel={t.label}
                    onPress={() => setFilterTab(t.id)}
                    style={[
                      styles.filterTab,
                      {
                        backgroundColor: active ? theme.primary : theme.bgElevated,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterTabText,
                        { color: active ? theme.primaryText : theme.textSecondary },
                      ]}
                    >
                      {t.label}
                    </Text>
                  </AnimatedPressable>
                );
              })}
            </View>

            <View style={[styles.catalogGrid, isTwoColGrid && styles.catalogGridWide]}>
              {visibleItems.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.catalogCell,
                    isTwoColGrid && { width: '48.8%' },
                  ]}
                >
                  <GardenItemCard
                    item={item}
                    selected={selectedTool === item.id}
                    onSelect={(id) => setSelectedTool(id)}
                    placedCount={placedCountsMap[item.id] || 0}
                    theme={theme}
                  />
                </View>
              ))}
            </View>
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  fullTrayOuter: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
    overflow: 'hidden',
  },
  fullTrayCard: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: 'rgba(252, 249, 241, 0.94)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  fullTrayScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  trayToolPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#E7EFE5',
  },
  trayToolActive: {
    backgroundColor: '#244B36',
  },
  trayToolText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#244B36',
  },
  trayPlantChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 6,
    paddingRight: 11,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5DA',
  },
  trayPlantChipActive: {
    backgroundColor: '#244B36',
    borderColor: '#244B36',
  },
  trayPlantName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#233D2C',
  },
  toolbar: {
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  toolbarInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 210,
  },
  toolbarText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  toolbarBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  toolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  toolChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  filterTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  catalogGrid: {
    gap: 12,
  },
  catalogGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  catalogCell: {
    width: '100%',
  },
});
