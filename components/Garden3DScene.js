// Cross-Platform Cozy 3D Floating Sky Island Stage (Web Native Canvas + Hermes-Safe Offline Android WebView)
// Supports:
// - 360° 1-finger orbit + 2-finger pinch-to-zoom + camera +/-/reset controls
// - Ambient Garden Soundscape (Cozy BGM + Nature Birds/Breeze + Light Waterfall Sound)
// - Immersive Full-View 3D Garden Explorer & Editor mode
import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import * as THREE from 'three';
import { GARDEN_ITEMS } from '../constants/gameRules';
import { createGardenSoundscape } from '../features/gardenAudioEngine';
import { buildCozySkyIsland } from '../features/skyIslandEngine';
import { SKY_ISLAND_WEBVIEW_JS } from '../utils/skyIslandWebViewBundle';
import AnimatedPressable from './AnimatedPressable';

function WebSkyIslandCanvas({
  gardenGrid,
  selectedTool,
  lighting,
  reducedMotion,
  compact,
  allowPageScroll,
  onIslandTap,
  sparkleSignal,
  onTilePress,
  ambientAudioEnabled,
  audioMuted,
  engineHandleRef,
  height,
}) {
  const hostRef = useRef(null);
  const engineRef = useRef(null);
  const audioRef = useRef(null);
  const onTilePressRef = useRef(onTilePress);
  const onIslandTapRef = useRef(onIslandTap);
  onTilePressRef.current = onTilePress;
  onIslandTapRef.current = onIslandTap;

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
        onIslandTap: Boolean(onIslandTapRef.current),
      },
      (row, col, key) => {
        if (audioRef.current) {
          audioRef.current.resumeOnTap();
        }
        if (key === '__island__') {
          if (onIslandTapRef.current) onIslandTapRef.current();
          return;
        }
        if (onTilePressRef.current) {
          onTilePressRef.current(row, col);
        }
      }
    );
    engineRef.current = instance;
    if (engineHandleRef) {
      engineHandleRef.current = {
        zoomIn: () => instance.zoomBy(-1.6),
        zoomOut: () => instance.zoomBy(1.6),
        resetCamera: () => instance.resetCamera(),
      };
    }
    return () => {
      instance.destroy();
      engineRef.current = null;
    };
  }, [compact]);

  // Smoothly resize existing WebGL canvas when switching between normal & Full-Screen 3D mode!
  useEffect(() => {
    if (engineRef.current && engineRef.current.resize) {
      const id = setTimeout(() => {
        if (engineRef.current) engineRef.current.resize();
      }, 30);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [height]);

  // Ambient Garden Soundscape lifecycle on Web
  useEffect(() => {
    if (!ambientAudioEnabled) {
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
      return undefined;
    }
    const sound = createGardenSoundscape();
    audioRef.current = sound;
    sound.setMuted(audioMuted);
    sound.start();

    const unlock = () => {
      if (audioRef.current) audioRef.current.resumeOnTap();
    };
    const host = hostRef.current;
    if (host) host.addEventListener('pointerdown', unlock);

    return () => {
      if (host) host.removeEventListener('pointerdown', unlock);
      sound.stop();
      audioRef.current = null;
    };
  }, [ambientAudioEnabled]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.setMuted(audioMuted);
    }
  }, [audioMuted]);

  useEffect(() => {
    if (!engineRef.current) return;
    engineRef.current.update({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
      onIslandTap: Boolean(onIslandTap),
    });
  }, [gardenGrid, selectedTool, lighting, reducedMotion, onIslandTap]);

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
  onIslandTap,
  sparkleSignal,
  onTilePress,
  ambientAudioEnabled,
  audioMuted,
  engineHandleRef,
  height,
}) {
  const webviewRef = useRef(null);

  // Build self-contained Hermes-safe offline HTML document (zero fn.toString() calls!)
  const htmlSource = useMemo(() => {
    const initPayload = JSON.stringify({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
      compact,
      allowPageScroll: false,
      onIslandTap: Boolean(onIslandTap),
    });
    const initAudio = JSON.stringify({
      enabled: Boolean(ambientAudioEnabled),
      muted: Boolean(audioMuted),
    });

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<style>
  html, body, #stage {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #7abcf8;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
  }
</style>
</head>
<body>
<div id="stage"></div>
<script>${SKY_ISLAND_WEBVIEW_JS}</script>
<script>
(function() {
  var stage = document.getElementById('stage');
  var audioCfg = ${initAudio};
  if (audioCfg.enabled && window.createGardenSoundscape) {
    window.__GARDEN_AUDIO__ = window.createGardenSoundscape();
    window.__GARDEN_AUDIO__.setMuted(audioCfg.muted);
    window.__GARDEN_AUDIO__.start();
    document.addEventListener('pointerdown', function() {
      if (window.__GARDEN_AUDIO__) window.__GARDEN_AUDIO__.resumeOnTap();
    });
  }
  if (window.buildCozySkyIsland && window.THREE) {
    window.__SKY_ENGINE__ = window.buildCozySkyIsland(
      window.THREE,
      stage,
      ${initPayload},
      function(row, col, key) {
        if (window.__GARDEN_AUDIO__) window.__GARDEN_AUDIO__.resumeOnTap();
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'plotClick', row: row, col: col, key: key }));
        }
      }
    );
  }
})();
</script>
</body>
</html>`;
  }, []);

  useEffect(() => {
    if (engineHandleRef) {
      engineHandleRef.current = {
        zoomIn: () =>
          webviewRef.current?.injectJavaScript(
            'if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.zoomBy(-1.6);}true;'
          ),
        zoomOut: () =>
          webviewRef.current?.injectJavaScript(
            'if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.zoomBy(1.6);}true;'
          ),
        resetCamera: () =>
          webviewRef.current?.injectJavaScript(
            'if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.resetCamera();}true;'
          ),
      };
    }
  }, [engineHandleRef]);

  useEffect(() => {
    if (!webviewRef.current) return;
    webviewRef.current.injectJavaScript(
      'setTimeout(function(){if(window.__SKY_ENGINE__&&window.__SKY_ENGINE__.resize){window.__SKY_ENGINE__.resize();}},40);true;'
    );
  }, [height]);

  useEffect(() => {
    if (!webviewRef.current) return;
    const payload = JSON.stringify({
      gardenGrid,
      selectedTool,
      lighting,
      reducedMotion,
      onIslandTap: Boolean(onIslandTap),
    });
    webviewRef.current.injectJavaScript(
      `if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.update(${payload});}true;`
    );
  }, [gardenGrid, selectedTool, lighting, reducedMotion, onIslandTap]);

  useEffect(() => {
    if (!webviewRef.current) return;
    webviewRef.current.injectJavaScript(
      `if(window.__GARDEN_AUDIO__){window.__GARDEN_AUDIO__.setMuted(${Boolean(
        audioMuted
      )});}true;`
    );
  }, [audioMuted]);

  useEffect(() => {
    if (sparkleSignal > 0 && webviewRef.current) {
      webviewRef.current.injectJavaScript(
        'if(window.__SKY_ENGINE__){window.__SKY_ENGINE__.triggerSparkle();}true;'
      );
    }
  }, [sparkleSignal]);

  return (
    <View style={{ width: '100%', height }}>
      <WebView
        ref={webviewRef}
        originWhitelist={['*']}
        source={{ html: htmlSource, baseUrl: 'https://habitgarden.local/' }}
        javaScriptEnabled
        domStorageEnabled
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        androidLayerType="hardware"
        onMessage={(event) => {
          try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg.type === 'plotClick') {
              if (msg.key === '__island__') {
                if (onIslandTap) onIslandTap();
              } else if (onTilePress) {
                onTilePress(msg.row, msg.col);
              }
            }
          } catch (_e) {}
        }}
        style={{ width: '100%', height, backgroundColor: '#7abcf8' }}
      />
    </View>
  );
}

export default function Garden3DScene({
  gardenGrid,
  selectedTool = null,
  onTilePress,
  onIslandTap,
  lighting = 'day',
  onChangeLighting,
  reducedMotion = false,
  sparkleSignal = 0,
  height = 460,
  compact = false,
  hudOverlay = null,
  topRightOverlay = null,
  bottomOverlay = null,
  showLightingControls = false,
  showZoomControls = false,
  ambientAudioEnabled = false,
  audioMuted = false,
  onToggleAudioMute,
  fullView = false,
  onToggleFullView,
  homeTapBanner = false,
  theme,
}) {
  const engineHandleRef = useRef(null);

  return (
    <View
      style={[
        styles.wrapper,
        {
          height,
          borderColor: theme?.border || '#D6E4D6',
        },
        fullView && styles.fullViewWrapper,
      ]}
    >
      {Platform.OS === 'web' ? (
        <WebSkyIslandCanvas
          gardenGrid={gardenGrid}
          selectedTool={selectedTool}
          lighting={lighting}
          reducedMotion={reducedMotion}
          compact={compact}
          allowPageScroll={Boolean(hudOverlay || homeTapBanner)}
          onIslandTap={onIslandTap}
          sparkleSignal={sparkleSignal}
          onTilePress={onTilePress}
          ambientAudioEnabled={ambientAudioEnabled}
          audioMuted={audioMuted}
          engineHandleRef={engineHandleRef}
          height={height}
        />
      ) : (
        <NativeOfflineWebViewSkyIsland
          gardenGrid={gardenGrid}
          selectedTool={selectedTool}
          lighting={lighting}
          reducedMotion={reducedMotion}
          compact={compact}
          onIslandTap={onIslandTap}
          sparkleSignal={sparkleSignal}
          onTilePress={onTilePress}
          ambientAudioEnabled={ambientAudioEnabled}
          audioMuted={audioMuted}
          engineHandleRef={engineHandleRef}
          height={height}
        />
      )}

      {/* Optional Desktop Floating HUD Overlay */}
      {hudOverlay}

      {/* Top-Left Lighting Ambiance Switcher (My Garden) */}
      {showLightingControls && onChangeLighting && (
        <View style={styles.lightingBar}>
          {[
            { id: 'day', label: '☀️ Day' },
            { id: 'sunset', label: '🌅 Sunset' },
            { id: 'night', label: '✨ Night' },
          ].map((m) => {
            const active = lighting === m.id;
            return (
              <AnimatedPressable
                key={m.id}
                accessibilityLabel={`Switch sky lighting to ${m.label}`}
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

      {/* Top-Right Controls: Ambient Audio (BGM + Birds + Waterfall) & Full-View Toggle */}
      {(ambientAudioEnabled || onToggleFullView || topRightOverlay) && (
        <View style={styles.topRightBar}>
          {ambientAudioEnabled && onToggleAudioMute && (
            <AnimatedPressable
              accessibilityLabel={audioMuted ? 'Unmute garden sounds' : 'Mute garden sounds'}
              onPress={onToggleAudioMute}
              style={[
                styles.pillBtn,
                !audioMuted && { backgroundColor: '#244B36', borderColor: '#244B36' },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: !audioMuted ? '#F8F5E9' : '#244B36' },
                ]}
              >
                {audioMuted ? '🔇 Sound Off' : '🔊 BGM & Waterfall'}
              </Text>
            </AnimatedPressable>
          )}

          {onToggleFullView && (
            <AnimatedPressable
              accessibilityLabel={fullView ? 'Exit full garden view' : 'Expand full garden view'}
              onPress={onToggleFullView}
              style={[
                styles.pillBtn,
                fullView && { backgroundColor: '#D99B26', borderColor: '#D99B26' },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: fullView ? '#1A261D' : '#244B36' },
                ]}
              >
                {fullView ? '↙ Exit Full View' : '⛶ Full View'}
              </Text>
            </AnimatedPressable>
          )}

          {topRightOverlay}
        </View>
      )}

      {/* Right-Side Camera Zoom & Reset Pills (My Garden & Full View) */}
      {showZoomControls && (
        <View style={styles.zoomCol}>
          <AnimatedPressable
            accessibilityLabel="Zoom in on 3D garden"
            onPress={() => engineHandleRef.current?.zoomIn()}
            style={styles.zoomOrb}
          >
            <Text style={styles.zoomOrbText}>＋</Text>
          </AnimatedPressable>
          <AnimatedPressable
            accessibilityLabel="Zoom out to view full sky island surroundings"
            onPress={() => engineHandleRef.current?.zoomOut()}
            style={styles.zoomOrb}
          >
            <Text style={styles.zoomOrbText}>－</Text>
          </AnimatedPressable>
          <AnimatedPressable
            accessibilityLabel="Reset 3D camera angle"
            spin
            onPress={() => engineHandleRef.current?.resetCamera()}
            style={styles.zoomOrb}
          >
            <Text style={styles.zoomOrbText}>↺</Text>
          </AnimatedPressable>
        </View>
      )}

      {/* Home Tap-to-Open Full 3D Garden Pill */}
      {homeTapBanner && onIslandTap && (
        <View style={styles.homeBannerWrap} pointerEvents="box-none">
          <AnimatedPressable
            accessibilityLabel="Open Full 3D Sky Garden to explore surroundings and edit"
            onPress={onIslandTap}
            style={styles.homeExplorePill}
          >
            <Text style={styles.homeExploreText} numberOfLines={1}>
              ⛶ Tap for Full 3D View, Edit & Sounds
            </Text>
          </AnimatedPressable>
        </View>
      )}

      {/* Custom Bottom Overlay (e.g., Full-View Quick Plant Selector Drawer) */}
      {bottomOverlay ? (
        bottomOverlay
      ) : !hudOverlay && !homeTapBanner ? (
        <View style={styles.bottomBar} pointerEvents="none">
          <Text style={styles.bottomHint} numberOfLines={1}>
            {onTilePress
              ? selectedTool === '__erase__'
                ? '🧹 Eraser active — tap any raised soil plot to clear'
                : selectedTool
                ? `🌱 Tap any soil bed to plant ${
                    GARDEN_ITEMS.find((g) => g.id === selectedTool)?.name || 'plant'
                  } · Pinch or +/- to zoom`
                : '🖱️ Drag 360° · Pinch or +/- to zoom surroundings'
              : '🌤️ Drag to rotate your 3D floating sky island'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1.5,
    position: 'relative',
    backgroundColor: '#7ABCF8',
    shadowColor: '#193524',
    shadowOpacity: 0.14,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  fullViewWrapper: {
    borderRadius: 22,
  },
  lightingBar: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    maxWidth: '58%',
  },
  topRightBar: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  pillBtn: {
    backgroundColor: 'rgba(252, 249, 241, 0.94)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(36, 75, 54, 0.16)',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  zoomCol: {
    position: 'absolute',
    right: 12,
    top: 62,
    gap: 8,
  },
  zoomOrb: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(252, 249, 241, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(36, 75, 54, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomOrbText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#244B36',
  },
  homeBannerWrap: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    alignItems: 'center',
  },
  homeExplorePill: {
    backgroundColor: 'rgba(25, 50, 36, 0.86)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  homeExploreText: {
    color: '#FFFDF6',
    fontSize: 12,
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
    backgroundColor: 'rgba(22, 42, 31, 0.80)',
    color: '#F8F5E9',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
