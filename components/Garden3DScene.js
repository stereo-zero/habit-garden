// Cross-Platform Cozy 3D Floating Sky Island Stage (Web Native Canvas + Offline Android WebView)
// Renders the exact same rich Three.js 3D Sky Island (cliffs, waterfall, clouds, red-roof cottage,
// oak tree rope swing, lotus pond bridge, "Grow Your Dreams" sign & golden-glowing garden plots)
// at 60fps on BOTH Web and standalone Android APK!
import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as THREE from 'three';
import { GARDEN_ITEMS } from '../constants/gameRules';
import { buildCozySkyIsland } from '../features/skyIslandEngine';
import { THREE_IIFE_SOURCE } from '../utils/threeOfflineBundle';
import AnimatedPressable from './AnimatedPressable';

function WebSkyIslandCanvas({
  gardenGrid,
  selectedTool,
  lighting,
  reducedMotion,
  compact,
  allowPageScroll,
  sparkleSignal,
  onTilePress,
  height,
}) {
  const hostRef = useRef(null);
  const engineRef = useRef(null);
  const onTilePressRef = useRef(onTilePress);
  onTilePressRef.current = onTilePress;

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const instance = buildCozySkyIsland(
      THREE,
      hostRef.current,
      {
        gardenGrid,
        selectedTool,
        lighting,
        reducedMotion,
        compact,
        allowPageScroll,
      },
      (row, col) => {
        if (onTilePressRef.current) {
          onTilePressRef.current(row, col);
        }
      }
    );
    engineRef.current = instance;
    return () => {
      instance.destroy();
      engineRef.current = null;
    };
  }, [height, compact]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.update({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
    });
  }, [gardenGrid, selectedTool, lighting, reducedMotion]);

  useEffect(() => {
    if (sparkleSignal > 0 && engineRef.current) {
      engineRef.current.triggerSparkle();
    }
  }, [sparkleSignal]);

  return (
    <View style={{ width: '100%', height }}>
      <div
        ref={hostRef}
        style={{
          width: '100%',
          height: '100%',
          overflow: 'hidden',
        }}
      />
    </View>
  );
}

function NativeOfflineWebViewSkyIsland({
  gardenGrid,
  selectedTool,
  lighting,
  reducedMotion,
  compact,
  allowPageScroll,
  sparkleSignal,
  onTilePress,
  height,
}) {
  const webviewRef = useRef(null);

  // Build self-contained offline HTML once; live updates stream via injectJavaScript!
  const htmlSource = useMemo(() => {
    const initPayload = JSON.stringify({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
      compact,
    });
    return `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  html, body, #stage { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #8ac8ff; touch-action: none; user-select: none; -webkit-user-select: none; }
</style>
</head>
<body>
<div id="stage"></div>
<script>${THREE_IIFE_SOURCE}</script>
<script>
(function() {
  var buildFn = ${buildCozySkyIsland.toString()};
  var stage = document.getElementById('stage');
  window.__SKY_ENGINE__ = buildFn(window.THREE, stage, ${initPayload}, function(row, col, key) {
    if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'plotClick', row: row, col: col, key: key }));
    }
  });
})();
</script>
</body>
</html>`;
  }, []);

  useEffect(() => {
    if (!webviewRef.current) return;
    const payload = JSON.stringify({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
    });
    webviewRef.current.injectJavaScript(
      `if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.update(${payload});}true;`
    );
  }, [gardenGrid, selectedTool, lighting, reducedMotion]);

  useEffect(() => {
    if (sparkleSignal > 0 && webviewRef.current) {
      webviewRef.current.injectJavaScript(
        `if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.triggerSparkle();}true;`
      );
    }
  }, [sparkleSignal]);

  return (
    <View style={{ width: '100%', height }}>
      <WebView
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html: htmlSource }}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        androidLayerType="hardware"
        onMessage={(event) => {
          try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg.type === 'plotClick' && onTilePress) {
              onTilePress(msg.row, msg.col);
            }
          } catch (_e) {}
        }}
        style={{ flex: 1, backgroundColor: '#8ac8ff' }}
      />
    </View>
  );
}

export default function Garden3DScene({
  gardenGrid,
  selectedTool = null,
  onTilePress,
  lighting = 'day',
  onChangeLighting,
  reducedMotion = false,
  sparkleSignal = 0,
  height = 460,
  compact = false,
  hudOverlay = null,
  showLightingControls = false,
  theme,
}) {
  return (
    <View
      style={[
        styles.wrapper,
        {
          borderColor: theme?.border || '#D6E4D6',
        },
      ]}
    >
      {Platform.OS === 'web' ? (
        <WebSkyIslandCanvas
          gardenGrid={gardenGrid}
          selectedTool={selectedTool}
          lighting={lighting}
          reducedMotion={reducedMotion}
          compact={compact}
          allowPageScroll={Boolean(hudOverlay)}
          sparkleSignal={sparkleSignal}
          onTilePress={onTilePress}
          height={height}
        />
      ) : (
        <NativeOfflineWebViewSkyIsland
          gardenGrid={gardenGrid}
          selectedTool={selectedTool}
          lighting={lighting}
          reducedMotion={reducedMotion}
          compact={compact}
          allowPageScroll={Boolean(hudOverlay)}
          sparkleSignal={sparkleSignal}
          onTilePress={onTilePress}
          height={height}
        />
      )}

      {/* Optional Floating Game HUD Overlay (Home Hero Mode!) */}
      {hudOverlay}

      {/* Lighting Ambiance Switcher (My Garden Editor Mode) */}
      {showLightingControls && onChangeLighting && (
        <View style={styles.lightingBar}>
          {[
            { id: 'day', label: '☀️ Day' },
            { id: 'sunset', label: '🌅 Sunset' },
            { id: 'night', label: '✨ Starry Night' },
          ].map((m) => {
            const active = lighting === m.id;
            return (
              <AnimatedPressable
                key={m.id}
                accessibilityLabel={`Switch sky lighting to ${m.label}`}
                wiggle
                onPress={() => onChangeLighting(m.id)}
                style={[
                  styles.pillBtn,
                  active && { backgroundColor: '#244B36', borderColor: '#244B36' },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: active ? '#F8F5E9' : '#244B36' },
                  ]}
                >
                  {m.label}
                </Text>
              </AnimatedPressable>
            );
          })}
        </View>
      )}

      {/* Subtle Bottom Helper Pill */}
      {!hudOverlay && (
        <View style={styles.bottomBar} pointerEvents="none">
          <Text style={styles.bottomHint} numberOfLines={1}>
            {onTilePress
              ? selectedTool === '__erase__'
                ? '🧹 Eraser active — tap any raised soil plot to clear'
                : selectedTool
                ? `🌱 Tap any raised soil bed to plant ${
                    GARDEN_ITEMS.find((g) => g.id === selectedTool)?.name || 'plant'
                  }`
                : '🖱️ Drag to orbit 360° sky island · Tap any soil bed to sparkle!'
              : '🌤️ Drag to rotate your 3D floating sky island'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1.5,
    position: 'relative',
    backgroundColor: '#88C8FC',
    shadowColor: '#193524',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  lightingBar: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  pillBtn: {
    backgroundColor: 'rgba(252, 249, 241, 0.92)',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(36, 75, 54, 0.15)',
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    alignItems: 'center',
  },
  bottomHint: {
    backgroundColor: 'rgba(22, 42, 31, 0.78)',
    color: '#F8F5E9',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
