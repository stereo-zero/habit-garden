// Screen 3: My Garden (Blueprint Section 3C, 4 & 5)
// Interactive 3D Floating Garden Island + 5x5 Placement Editor + Unlocked/Locked Collection Catalog
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import AppShell from '../components/AppShell';
import Garden3DScene from '../components/Garden3DScene';
import GardenItemCard from '../components/GardenItemCard';
import IconRenderer from '../components/IconRenderer';
import PrimaryButton from '../components/PrimaryButton';
import { SectionHeader } from '../components/SectionHeader';
import { GARDEN_GRID_SIZE } from '../constants/gameRules';
import { useGarden } from '../features/GardenContext';

export default function MyGardenScreen() {
  const { width } = useWindowDimensions();
  const isTwoColGrid = width >= 720;
  const {
    user,
    gardenGrid,
    theme,
    levelInfo,
    gardenItems,
    placeGardenItem,
    clearGardenGrid,
    autoArrangeGarden,
    updateUserPreferences,
  } = useGarden();

  const [selectedTool, setSelectedTool] = useState('starter_meadow');
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'unlocked' | 'locked'

  const unlockedCount = useMemo(
    () => gardenItems.filter((g) => g.unlocked).length,
    [gardenItems]
  );

  const placedCountsMap = useMemo(() => {
    const counts = {};
    Object.values(gardenGrid || {}).forEach((id) => {
      if (id) counts[id] = (counts[id] || 0) + 1;
    });
    return counts;
  }, [gardenGrid]);

  const totalPlaced = useMemo(
    () => Object.values(gardenGrid || {}).filter(Boolean).length,
    [gardenGrid]
  );

  const visibleItems = useMemo(() => {
    if (filterTab === 'unlocked') return gardenItems.filter((g) => g.unlocked);
    if (filterTab === 'locked') return gardenItems.filter((g) => !g.unlocked);
    return gardenItems;
  }, [gardenItems, filterTab]);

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

  return (
    <AppShell
      title="My Garden"
      subtitle={`Level ${levelInfo.level} ${levelInfo.title} · ${unlockedCount} of ${gardenItems.length} botanical rewards unlocked`}
      headerRight={
        <PrimaryButton
          label="Auto-Arrange"
          icon="Wand2"
          variant="secondary"
          size="sm"
          onPress={autoArrangeGarden}
          theme={theme}
        />
      }
    >
      {/* Interactive 3D Floating Island Stage */}
      <Garden3DScene
        gardenGrid={gardenGrid}
        selectedTool={selectedTool}
        onTilePress={handleTilePress}
        lighting={user.gardenLighting || 'day'}
        onChangeLighting={(mode) => updateUserPreferences({ gardenLighting: mode })}
        viewMode={user.gardenViewMode || '3d'}
        onChangeViewMode={(mode) => updateUserPreferences({ gardenViewMode: mode })}
        reducedMotion={user.reducedMotion}
        height={width >= 860 ? 430 : 350}
        theme={theme}
      />

      {/* Garden Designer Toolbar */}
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
              ? 'Active Tool: Plot Eraser (tap any tile above to clear)'
              : selectedTool
              ? `Active Brush: ${
                  gardenItems.find((g) => g.id === selectedTool)?.name || 'Clover Patch'
                }`
              : 'Select an unlocked plant below to decorate your 5×5 island'}
          </Text>
        </View>

        <View style={styles.toolbarBtns}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Eraser tool"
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
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Reset island layout"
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
              Clear ({totalPlaced}/{GARDEN_GRID_SIZE * GARDEN_GRID_SIZE})
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Botanical & Decoration Collection */}
      <View style={{ marginTop: 24 }}>
        <SectionHeader
          title="Botanical & Decoration Catalog"
          subtitle="Complete habits and level up to unlock seeds, flowers, woodland trees, lanterns, and ponds"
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
              <Pressable
                key={t.id}
                accessibilityRole="button"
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
              </Pressable>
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
    </AppShell>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    marginTop: 12,
    borderRadius: 16,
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
    minWidth: 220,
  },
  toolbarText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  toolbarBtns: {
    flexDirection: 'row',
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
