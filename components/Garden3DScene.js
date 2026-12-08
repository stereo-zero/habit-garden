// Interactive Cozy 3D Floating Garden Island (Three.js WebGL) + 2.5D Isometric Diorama
// Supports drag-to-rotate, zoom, lighting moods (Day / Sunset / Firefly Night),
// raycast tile hover & click-to-place, bouncy plant pop-in, and reduced-motion accessibility.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';
import * as THREE from 'three';
import { GARDEN_GRID_SIZE, GARDEN_ITEMS } from '../constants/gameRules';
import GardenItemVisual from './GardenItemVisual';

const LIGHTING_PRESETS = {
  day: {
    label: 'Sunlit Day',
    bgTop: '#E5F2E4',
    bgBottom: '#F8F5E9',
    canvasBg: 0xeaf3e6,
    ambientColor: 0xffffff,
    ambientIntensity: 0.85,
    sunColor: 0xfff5db,
    sunIntensity: 1.25,
    hemiSky: 0xdff5e3,
    hemiGround: 0xa98467,
    particleColor: 0xfff3b0,
  },
  sunset: {
    label: 'Golden Dusk',
    bgTop: '#F7DFC8',
    bgBottom: '#F5ECE0',
    canvasBg: 0xf5e2cf,
    ambientColor: 0xffd9c0,
    ambientIntensity: 0.78,
    sunColor: 0xff9e5e,
    sunIntensity: 1.35,
    hemiSky: 0xffcfb3,
    hemiGround: 0x7c5844,
    particleColor: 0xffcf70,
  },
  night: {
    label: 'Firefly Night',
    bgTop: '#162821',
    bgBottom: '#1E352B',
    canvasBg: 0x162720,
    ambientColor: 0x82a6c2,
    ambientIntensity: 0.55,
    sunColor: 0x9ec5ff,
    sunIntensity: 0.65,
    hemiSky: 0x2c4c5e,
    hemiGround: 0x18261d,
    particleColor: 0xffe66d,
  },
};

// Build stylized cozy low-poly 3D mesh group for each garden item
function create3DGardenItemMesh(itemId, lightingMode) {
  const group = new THREE.Group();
  group.userData.sway = false;

  const mat = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.78,
      metalness: opts.metalness ?? 0.05,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
    });

  if (itemId === 'starter_meadow') {
    const mound = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.36, 0.06, 12),
      mat(0x6db364)
    );
    mound.position.y = 0.03;
    group.add(mound);
    const offsets = [
      [-0.12, -0.08],
      [0.11, -0.06],
      [-0.04, 0.12],
      [0.13, 0.11],
      [0, -0.01],
    ];
    offsets.forEach(([ox, oz], idx) => {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 8, 6),
        mat(idx % 2 === 0 ? 0x4b9c49 : 0x62bd5b)
      );
      leaf.scale.set(1.1, 0.45, 1.1);
      leaf.position.set(ox, 0.08, oz);
      group.add(leaf);
      if (idx < 2) {
        const dot = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 6, 6),
          mat(0xffe169)
        );
        dot.position.set(ox + 0.03, 0.11, oz);
        group.add(dot);
      }
    });
    group.userData.sway = true;
  } else if (itemId === 'starter_seed') {
    const soil = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 10, 8),
      mat(0x8a6245)
    );
    soil.scale.set(1, 0.45, 1);
    soil.position.y = 0.04;
    group.add(soil);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, 0.28, 8),
      mat(0x5eb54c)
    );
    stem.position.y = 0.18;
    group.add(stem);

    const leafL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(0x74cc5a));
    leafL.scale.set(1.5, 0.35, 0.8);
    leafL.position.set(-0.1, 0.31, 0);
    leafL.rotation.z = 0.35;
    group.add(leafL);

    const leafR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), mat(0x58ad44));
    leafR.scale.set(1.5, 0.35, 0.8);
    leafR.position.set(0.1, 0.33, 0);
    leafR.rotation.z = -0.35;
    group.add(leafR);
    group.userData.sway = true;
  } else if (itemId === 'small_plant') {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.12, 0.2, 12),
      mat(0xc47751)
    );
    pot.position.y = 0.1;
    group.add(pot);
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.045, 12),
      mat(0xd48862)
    );
    rim.position.y = 0.2;
    group.add(rim);

    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.34, 7),
        mat(i % 2 === 0 ? 0x3b8f55 : 0x54ad6d)
      );
      frond.position.set(Math.cos(angle) * 0.08, 0.34, Math.sin(angle) * 0.08);
      frond.rotation.x = Math.sin(angle) * 0.42;
      frond.rotation.z = -Math.cos(angle) * 0.42;
      group.add(frond);
    }
    group.userData.sway = true;
  } else if (itemId === 'sunlit_flower') {
    const positions = [
      [0, 0, 0.46],
      [-0.14, 0.08, 0.35],
      [0.14, -0.07, 0.33],
    ];
    positions.forEach(([fx, fz, h]) => {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.025, h, 7),
        mat(0x4d9e52)
      );
      stem.position.set(fx, h / 2, fz);
      group.add(stem);

      const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        mat(0xf0b229)
      );
      center.position.set(fx, h, fz);
      group.add(center);

      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(
          new THREE.SphereGeometry(0.052, 7, 7),
          mat(0xfffdf2)
        );
        petal.scale.set(1.1, 0.45, 1.1);
        petal.position.set(fx + Math.cos(a) * 0.08, h - 0.005, fz + Math.sin(a) * 0.08);
        group.add(petal);
      }
    });
    group.userData.sway = true;
  } else if (itemId === 'watering_can') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.24, 14),
      mat(0xc87d52, { metalness: 0.25, roughness: 0.55 })
    );
    body.position.y = 0.12;
    group.add(body);

    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.04, 0.24, 8),
      mat(0xb56d44, { metalness: 0.25, roughness: 0.55 })
    );
    spout.position.set(0.17, 0.17, 0);
    spout.rotation.z = -0.75;
    group.add(spout);

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.1, 0.02, 8, 16, Math.PI * 1.25),
      mat(0xa8623b)
    );
    handle.position.set(-0.08, 0.2, 0);
    handle.rotation.z = 0.8;
    group.add(handle);
  } else if (itemId === 'garden_stone') {
    const stones = [
      [-0.1, -0.05, 0.16, 0x9aa69b],
      [0.12, 0.08, 0.13, 0x859186],
      [0.03, -0.13, 0.11, 0xa8b4a9],
    ];
    stones.forEach(([sx, sz, r, col]) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat(col));
      rock.scale.set(1.15, 0.52, 1);
      rock.position.set(sx, r * 0.35, sz);
      group.add(rock);
    });
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.08, 7, 6), mat(0x5da14f));
    moss.scale.set(1.2, 0.35, 1);
    moss.position.set(-0.08, 0.08, -0.02);
    group.add(moss);
  } else if (itemId === 'small_tree') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 0.42, 8),
      mat(0x8a5f43)
    );
    trunk.position.y = 0.21;
    group.add(trunk);

    const crowns = [
      [0, 0.56, 0, 0.26, 0x388b54],
      [-0.14, 0.45, 0.08, 0.19, 0x2d7345],
      [0.15, 0.46, -0.06, 0.19, 0x27663c],
      [0.04, 0.68, 0.04, 0.18, 0x4da66a],
    ];
    crowns.forEach(([cx, cy, cz, r, col]) => {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(col));
      puff.position.set(cx, cy, cz);
      group.add(puff);
    });
    group.userData.sway = true;
  } else if (itemId === 'mushroom_ring') {
    const shrooms = [
      [0.03, 0.02, 0.22, 0.17],
      [-0.15, 0.1, 0.13, 0.1],
      [0.15, -0.11, 0.14, 0.11],
    ];
    shrooms.forEach(([mx, mz, h, capR]) => {
      const stalk = new THREE.Mesh(
        new THREE.CylinderGeometry(capR * 0.28, capR * 0.35, h, 8),
        mat(0xf5ede0)
      );
      stalk.position.set(mx, h / 2, mz);
      group.add(stalk);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(capR, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
        mat(0xd95343)
      );
      cap.position.set(mx, h * 0.92, mz);
      group.add(cap);

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(capR * 0.18, 6, 6),
        mat(0xfff9f0)
      );
      dot.position.set(mx + capR * 0.38, h + capR * 0.42, mz + capR * 0.2);
      group.add(dot);
    });
  } else if (itemId === 'stone_lantern') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.28), mat(0x7e8780));
    base.position.y = 0.035;
    group.add(base);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.22, 8),
      mat(0x8f9891)
    );
    pillar.position.y = 0.18;
    group.add(pillar);

    const isNight = lightingMode === 'night' || lightingMode === 'sunset';
    const core = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.16, 0.17),
      mat(0xffcf56, {
        emissive: 0xffaa2b,
        emissiveIntensity: isNight ? 1.4 : 0.55,
      })
    );
    core.position.y = 0.36;
    group.add(core);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.14, 4), mat(0x6d7670));
    roof.position.y = 0.5;
    roof.rotation.y = Math.PI / 4;
    group.add(roof);

    if (isNight) {
      const glow = new THREE.PointLight(0xffb84d, 1.15, 2.8);
      glow.position.set(0, 0.38, 0);
      group.add(glow);
    }
  } else if (itemId === 'lavender_bush') {
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 10, 8),
      mat(0x4b8a53)
    );
    foliage.scale.set(1.1, 0.65, 1.1);
    foliage.position.y = 0.1;
    group.add(foliage);

    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.11;
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.045, 0.24, 7),
        mat(i % 2 === 0 ? 0x8b6bc4 : 0xa384db)
      );
      spike.position.set(Math.cos(a) * r, 0.29, Math.sin(a) * r);
      group.add(spike);
    }
    group.userData.sway = true;
  } else if (itemId === 'koi_pond') {
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.37, 0.39, 0.08, 16),
      mat(0x8c968d)
    );
    rim.position.y = 0.04;
    group.add(rim);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.086, 16),
      mat(0x52add0, { roughness: 0.2, metalness: 0.15 })
    );
    water.position.y = 0.044;
    group.add(water);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 0.015, 12),
      mat(0x4ca356)
    );
    pad.position.set(0.09, 0.092, 0.06);
    group.add(pad);

    const lotus = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat(0xf79cb1));
    lotus.position.set(0.09, 0.115, 0.06);
    group.add(lotus);
  } else if (itemId === 'wooden_bench') {
    const wood = mat(0xb58862);
    const darkWood = mat(0x7c583b);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.2), wood);
    seat.position.y = 0.18;
    group.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.04), wood);
    back.position.set(0, 0.29, -0.08);
    group.add(back);

    [-0.19, 0.19].forEach((lx) => {
      [-0.07, 0.07].forEach((lz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.04), darkWood);
        leg.position.set(lx, 0.09, lz);
        group.add(leg);
      });
    });
  } else if (itemId === 'golden_blossom_tree') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.11, 0.48, 9),
      mat(0x785038)
    );
    trunk.position.y = 0.24;
    group.add(trunk);

    const blossoms = [
      [0, 0.64, 0, 0.3, 0xf7a2b2],
      [-0.17, 0.52, 0.09, 0.21, 0xeb8699],
      [0.18, 0.53, -0.08, 0.21, 0xf296a7],
      [0.03, 0.78, 0.03, 0.2, 0xffcad4],
    ];
    blossoms.forEach(([bx, by, bz, r, col]) => {
      const cloud = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(col));
      cloud.position.set(bx, by, bz);
      group.add(cloud);
    });

    // Golden luminous accents
    [
      [0.16, 0.66, 0.14],
      [-0.15, 0.62, -0.12],
      [0, 0.88, 0],
    ].forEach(([gx, gy, gz]) => {
      const spark = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 8, 8),
        mat(0xffe17d, { emissive: 0xffc83d, emissiveIntensity: 0.7 })
      );
      spark.position.set(gx, gy, gz);
      group.add(spark);
    });
    group.userData.sway = true;
  }

  group.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return group;
}

// 2.5D Isometric Interactive Island (works natively on Android, iOS & Web + reduced motion fallback)
function IsometricGarden25D({
  gardenGrid,
  selectedTool,
  onTilePress,
  lighting = 'day',
  height = 360,
  compact = false,
}) {
  const preset = LIGHTING_PRESETS[lighting] || LIGHTING_PRESETS.day;
  const isNight = lighting === 'night';
  const [hoveredKey, setHoveredKey] = useState(null);

  // Sort tiles back-to-front so taller trees overlap front tiles naturally
  const tiles = useMemo(() => {
    const list = [];
    for (let r = 0; r < GARDEN_GRID_SIZE; r += 1) {
      for (let c = 0; c < GARDEN_GRID_SIZE; c += 1) {
        list.push({ r, c, depth: r + c });
      }
    }
    return list.sort((a, b) => a.depth - b.depth);
  }, []);

  const tileW = compact ? 52 : 68;
  const tileH = compact ? 27 : 35;
  const boardW = GARDEN_GRID_SIZE * tileW + 40;
  const boardH = GARDEN_GRID_SIZE * tileH + (compact ? 105 : 140);
  const centerX = boardW / 2;
  const originY = compact ? 56 : 74;

  return (
    <View
      style={[
        styles.isoContainer,
        {
          height,
          backgroundColor: isNight ? '#172A21' : preset.bgTop,
        },
      ]}
    >
      <View style={{ width: boardW, height: boardH, position: 'relative' }}>
        {/* Isometric floating island base slab */}
        <Svg width={boardW} height={boardH} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="grassTop" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor={isNight ? '#2F5C42' : '#8EC27E'} />
              <Stop offset="100%" stopColor={isNight ? '#244733' : '#73A965'} />
            </LinearGradient>
          </Defs>
          {/* Left earth cliff */}
          <Polygon
            points={`${centerX},${originY + GARDEN_GRID_SIZE * tileH + 8} ${
              centerX - (GARDEN_GRID_SIZE * tileW) / 2 - 12
            },${originY + (GARDEN_GRID_SIZE * tileH) / 2 + 4} ${
              centerX - (GARDEN_GRID_SIZE * tileW) / 2 - 6
            },${originY + (GARDEN_GRID_SIZE * tileH) / 2 + 30} ${centerX},${
              originY + GARDEN_GRID_SIZE * tileH + 38
            }`}
            fill={isNight ? '#5C4433' : '#A98467'}
          />
          {/* Right earth cliff */}
          <Polygon
            points={`${centerX},${originY + GARDEN_GRID_SIZE * tileH + 8} ${
              centerX + (GARDEN_GRID_SIZE * tileW) / 2 + 12
            },${originY + (GARDEN_GRID_SIZE * tileH) / 2 + 4} ${
              centerX + (GARDEN_GRID_SIZE * tileW) / 2 + 6
            },${originY + (GARDEN_GRID_SIZE * tileH) / 2 + 30} ${centerX},${
              originY + GARDEN_GRID_SIZE * tileH + 38
            }`}
            fill={isNight ? '#473427' : '#8F6D52'}
          />
          {/* Main diamond grass platform */}
          <Polygon
            points={`${centerX},${originY - 8} ${
              centerX + (GARDEN_GRID_SIZE * tileW) / 2 + 12
            },${originY + (GARDEN_GRID_SIZE * tileH) / 2 + 4} ${centerX},${
              originY + GARDEN_GRID_SIZE * tileH + 10
            } ${centerX - (GARDEN_GRID_SIZE * tileW) / 2 - 12},${
              originY + (GARDEN_GRID_SIZE * tileH) / 2 + 4
            }`}
            fill="url(#grassTop)"
          />
        </Svg>

        {/* Interactive 5x5 Isometric Plots */}
        {tiles.map(({ r, c }) => {
          const key = `${r},${c}`;
          const itemId = gardenGrid?.[key];
          const isoX = centerX + ((c - r) * tileW) / 2;
          const isoY = originY + ((c + r) * tileH) / 2;
          const isHovered = hoveredKey === key;
          const spriteSize = compact ? 48 : 64;

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`Garden plot row ${r + 1} column ${c + 1}${
                itemId ? `, contains ${itemId}` : ', empty'
              }`}
              disabled={!onTilePress}
              onHoverIn={() => setHoveredKey(key)}
              onHoverOut={() => setHoveredKey(null)}
              onPress={() => onTilePress && onTilePress(r, c)}
              style={[
                styles.isoTileHitbox,
                {
                  width: tileW,
                  height: tileH + (compact ? 24 : 32),
                  left: isoX - tileW / 2,
                  top: isoY - (compact ? 20 : 28),
                },
              ]}
            >
              <Svg
                width={tileW}
                height={tileH}
                style={{ position: 'absolute', bottom: 0, left: 0 }}
              >
                <Polygon
                  points={`${tileW / 2},2 ${tileW - 3},${tileH / 2} ${tileW / 2},${
                    tileH - 2
                  } 3,${tileH / 2}`}
                  fill={
                    isHovered && selectedTool
                      ? '#FFE58F'
                      : (r + c) % 2 === 0
                      ? isNight
                        ? 'rgba(255,255,255,0.08)'
                        : 'rgba(255,255,255,0.22)'
                      : isNight
                      ? 'rgba(0,0,0,0.14)'
                      : 'rgba(36,75,54,0.08)'
                  }
                  stroke={
                    isHovered && onTilePress
                      ? '#FFFFFF'
                      : isNight
                      ? 'rgba(255,255,255,0.12)'
                      : 'rgba(36,75,54,0.14)'
                  }
                  strokeWidth={isHovered ? 2 : 1}
                />
              </Svg>
              {itemId ? (
                <View style={{ position: 'absolute', bottom: tileH * 0.22 }}>
                  <GardenItemVisual itemId={itemId} size={spriteSize} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Web Three.js 3D Interactive Floating Island Canvas
function WebThreeGarden({
  gardenGrid,
  onTilePress,
  lighting = 'day',
  reducedMotion = false,
  height = 400,
  compact = false,
}) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    onTilePress,
    reducedMotion,
    isDragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    azimuth: Math.PI / 4,
    polar: 0.9,
    distance: compact ? 8.3 : 7.95,
  });
  const sceneObjsRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  stateRef.current.onTilePress = onTilePress;
  stateRef.current.reducedMotion = reducedMotion;

  // Initialize Three.js Scene once
  useEffect(() => {
    if (Platform.OS !== 'web' || !containerRef.current) return undefined;
    const host = containerRef.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (_err) {
      setWebglFailed(true);
      return undefined;
    }

    const width = host.clientWidth || 640;
    const h = host.clientHeight || height;
    renderer.setSize(width, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / h, 0.1, 100);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xdff5e3, 0xa98467, 0.55);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5db, 1.25);
    sun.position.set(5.5, 8.5, 4.5);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 22;
    const d = 4.2;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // Cozy Floating Island Base
    const islandGroup = new THREE.Group();
    scene.add(islandGroup);

    // Tapered soil underside
    const earthGeo = new THREE.CylinderGeometry(3.45, 2.35, 1.05, 8);
    earthGeo.rotateY(Math.PI / 8);
    const earthMesh = new THREE.Mesh(
      earthGeo,
      new THREE.MeshStandardMaterial({ color: 0xa98467, roughness: 0.9 })
    );
    earthMesh.position.y = -0.62;
    earthMesh.receiveShadow = true;
    islandGroup.add(earthMesh);

    // Timber frame border
    const borderMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.92, 0.24, 4.92),
      new THREE.MeshStandardMaterial({ color: 0x8d674a, roughness: 0.85 })
    );
    borderMesh.position.y = -0.11;
    borderMesh.receiveShadow = true;
    islandGroup.add(borderMesh);

    // Lush top grass slab
    const grassSlab = new THREE.Mesh(
      new THREE.BoxGeometry(4.68, 0.16, 4.68),
      new THREE.MeshStandardMaterial({ color: 0x7db871, roughness: 0.85 })
    );
    grassSlab.position.y = -0.05;
    grassSlab.receiveShadow = true;
    islandGroup.add(grassSlab);

    // 5x5 interactive plot tiles
    const tileMeshes = [];
    const tileSpacing = 0.88;
    const offset = ((GARDEN_GRID_SIZE - 1) * tileSpacing) / 2;

    for (let r = 0; r < GARDEN_GRID_SIZE; r += 1) {
      for (let c = 0; c < GARDEN_GRID_SIZE; c += 1) {
        const isAlt = (r + c) % 2 === 0;
        const tileMat = new THREE.MeshStandardMaterial({
          color: isAlt ? 0x89c47c : 0x77b26b,
          roughness: 0.85,
        });
        const tile = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 0.82), tileMat);
        tile.position.set(c * tileSpacing - offset, 0.025, r * tileSpacing - offset);
        tile.receiveShadow = true;
        tile.userData = {
          row: r,
          col: c,
          baseColor: isAlt ? 0x89c47c : 0x77b26b,
        };
        islandGroup.add(tile);
        tileMeshes.push(tile);
      }
    }

    // Hover highlight ring
    const hoverRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.39, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfff3b0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    hoverRing.rotation.x = -Math.PI / 2;
    hoverRing.position.y = 0.06;
    hoverRing.visible = false;
    islandGroup.add(hoverRing);

    // Items holder
    const itemsGroup = new THREE.Group();
    itemsGroup.position.y = 0.05;
    islandGroup.add(itemsGroup);

    // Floating cozy pollen / firefly particles
    const particleCount = 26;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 4.6;
      pPositions[i * 3 + 1] = 0.3 + Math.random() * 1.9;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.6;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xfff3b0,
      size: 0.08,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(pGeo, pMat);
    islandGroup.add(particles);

    sceneObjsRef.current = {
      renderer,
      scene,
      camera,
      ambient,
      hemi,
      sun,
      pMat,
      itemsGroup,
      tileMeshes,
      hoverRing,
      tileSpacing,
      offset,
      popAnimations: [],
    };

    // Pointer orbit & raycast click-to-place
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getTileUnderEvent = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(tileMeshes, false);
      return hits.length > 0 ? hits[0].object : null;
    };

    const onPointerDown = (ev) => {
      stateRef.current.isDragging = true;
      stateRef.current.dragMoved = false;
      stateRef.current.lastX = ev.clientX;
      stateRef.current.lastY = ev.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (ev) => {
      if (stateRef.current.isDragging) {
        const dx = ev.clientX - stateRef.current.lastX;
        const dy = ev.clientY - stateRef.current.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 4) {
          stateRef.current.dragMoved = true;
        }
        stateRef.current.azimuth -= dx * 0.008;
        stateRef.current.polar = Math.max(
          0.48,
          Math.min(1.28, stateRef.current.polar - dy * 0.006)
        );
        stateRef.current.lastX = ev.clientX;
        stateRef.current.lastY = ev.clientY;
        hoverRing.visible = false;
      } else if (stateRef.current.onTilePress) {
        const hit = getTileUnderEvent(ev);
        if (hit) {
          hoverRing.position.x = hit.position.x;
          hoverRing.position.z = hit.position.z;
          hoverRing.visible = true;
          renderer.domElement.style.cursor = 'pointer';
        } else {
          hoverRing.visible = false;
          renderer.domElement.style.cursor = 'grab';
        }
      }
    };

    const onPointerUp = (ev) => {
      const wasClick = stateRef.current.isDragging && !stateRef.current.dragMoved;
      stateRef.current.isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      if (wasClick && stateRef.current.onTilePress) {
        const hit = getTileUnderEvent(ev);
        if (hit) {
          stateRef.current.onTilePress(hit.userData.row, hit.userData.col);
        }
      }
    };

    const onWheel = (ev) => {
      ev.preventDefault();
      stateRef.current.distance = Math.max(
        4.6,
        Math.min(11.0, stateRef.current.distance + ev.deltaY * 0.004)
      );
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!host) return;
      const nw = host.clientWidth || 640;
      const nh = host.clientHeight || height;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      // Update camera spherical orbit
      camera.position.x = s.distance * Math.sin(s.polar) * Math.sin(s.azimuth);
      camera.position.y = s.distance * Math.cos(s.polar);
      camera.position.z = s.distance * Math.sin(s.polar) * Math.cos(s.azimuth);
      camera.lookAt(0, 0.22, 0);

      if (!s.reducedMotion) {
        // Gentle plant breeze sway
        itemsGroup.children.forEach((child, idx) => {
          if (child.userData.sway) {
            child.rotation.z = Math.sin(t * 1.6 + idx * 0.9) * 0.035;
            child.rotation.x = Math.cos(t * 1.3 + idx * 0.7) * 0.025;
          }
          // Pop-in scale ease
          if (child.userData.popScale < 1) {
            child.userData.popScale = Math.min(1, child.userData.popScale + 0.08);
            const sc = child.userData.popScale;
            child.scale.set(sc, sc, sc);
          }
        });

        // Gentle firefly / pollen bobbing
        const posAttr = pGeo.getAttribute('position');
        for (let i = 0; i < particleCount; i += 1) {
          const py = posAttr.getY(i) + Math.sin(t * 1.4 + i) * 0.0025;
          posAttr.setY(i, py);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [height]);

  // Update lighting mood dynamically
  useEffect(() => {
    const objs = sceneObjsRef.current;
    if (!objs) return;
    const preset = LIGHTING_PRESETS[lighting] || LIGHTING_PRESETS.day;
    objs.scene.background = new THREE.Color(preset.canvasBg);
    objs.ambient.color.setHex(preset.ambientColor);
    objs.ambient.intensity = preset.ambientIntensity;
    objs.sun.color.setHex(preset.sunColor);
    objs.sun.intensity = preset.sunIntensity;
    objs.hemi.color.setHex(preset.hemiSky);
    objs.hemi.groundColor.setHex(preset.hemiGround);
    objs.pMat.color.setHex(preset.particleColor);
  }, [lighting]);

  // Sync 5x5 garden items onto the 3D island whenever gardenGrid or lighting changes
  useEffect(() => {
    const objs = sceneObjsRef.current;
    if (!objs) return;

    while (objs.itemsGroup.children.length > 0) {
      objs.itemsGroup.remove(objs.itemsGroup.children[0]);
    }

    Object.entries(gardenGrid || {}).forEach(([key, itemId]) => {
      if (!itemId) return;
      const [r, c] = key.split(',').map(Number);
      if (Number.isNaN(r) || Number.isNaN(c)) return;
      const meshGroup = create3DGardenItemMesh(itemId, lighting);
      meshGroup.position.set(
        c * objs.tileSpacing - objs.offset,
        0,
        r * objs.tileSpacing - objs.offset
      );
      meshGroup.userData.popScale = stateRef.current.reducedMotion ? 1 : 0.25;
      if (!stateRef.current.reducedMotion) {
        meshGroup.scale.set(0.25, 0.25, 0.25);
      }
      objs.itemsGroup.add(meshGroup);
    });
  }, [gardenGrid, lighting]);

  if (webglFailed) {
    return (
      <IsometricGarden25D
        gardenGrid={gardenGrid}
        onTilePress={onTilePress}
        lighting={lighting}
        height={height}
        compact={compact}
      />
    );
  }

  return (
    <View style={[styles.webCanvasWrap, { height }]}>
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 18,
          overflow: 'hidden',
        }}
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
  viewMode = '3d',
  onChangeViewMode,
  reducedMotion = false,
  height = 390,
  compact = false,
  theme,
}) {
  const canRenderNativeWeb3D = Platform.OS === 'web';
  const effectiveMode = canRenderNativeWeb3D && viewMode === '3d' ? '3d' : '2d';
  const placedTotal = Object.values(gardenGrid || {}).filter(Boolean).length;

  return (
    <View
      style={[
        styles.wrapper,
        {
          borderColor: theme?.border || '#DFDDD0',
          backgroundColor: theme?.bgElevated || '#FFFFFF',
        },
      ]}
    >
      {effectiveMode === '3d' ? (
        <WebThreeGarden
          gardenGrid={gardenGrid}
          onTilePress={onTilePress}
          lighting={lighting}
          reducedMotion={reducedMotion}
          height={height}
          compact={compact}
        />
      ) : (
        <IsometricGarden25D
          gardenGrid={gardenGrid}
          selectedTool={selectedTool}
          onTilePress={onTilePress}
          lighting={lighting}
          height={height}
          compact={compact}
        />
      )}

      {/* Floating top-left controls: Lighting Ambiance */}
      {onChangeLighting && !compact && (
        <View style={styles.topLeftOverlay}>
          {Object.entries(LIGHTING_PRESETS).map(([key, p]) => {
            const active = lighting === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`Switch garden lighting to ${p.label}`}
                onPress={() => onChangeLighting(key)}
                style={[
                  styles.pillBtn,
                  active && { backgroundColor: '#244B36' },
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    { color: active ? '#F8F5E9' : '#244B36' },
                  ]}
                >
                  {key === 'day' ? '☀️ Day' : key === 'sunset' ? '🌅 Dusk' : '✨ Night'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Top-right 3D / 2.5D mode switcher */}
      {canRenderNativeWeb3D && onChangeViewMode && !compact && (
        <View style={styles.topRightOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle between 3D Island and 2.5D Cozy Isometric view"
            onPress={() => onChangeViewMode(viewMode === '3d' ? '2d' : '3d')}
            style={styles.pillBtn}
          >
            <Text style={[styles.pillText, { color: '#244B36' }]}>
              {effectiveMode === '3d' ? '🧊 3D Island' : '🎨 2.5D Cozy'}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Bottom helper caption */}
      <View style={styles.bottomBar}>
        <Text style={styles.bottomHint} numberOfLines={1}>
          {onTilePress
            ? selectedTool === '__erase__'
              ? '🧹 Eraser active — tap any garden plot to clear it'
              : selectedTool
              ? `🌱 Tap any plot to plant ${
                  GARDEN_ITEMS.find((g) => g.id === selectedTool)?.name || 'item'
                }`
              : effectiveMode === '3d'
              ? '🖱️ Drag to rotate 3D island · Scroll to zoom · Select an item below to plant'
              : '🌱 Select an unlocked item below and tap any tile to decorate'
            : `🌿 ${placedTotal} / ${GARDEN_GRID_SIZE * GARDEN_GRID_SIZE} plots flourishing`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  webCanvasWrap: {
    width: '100%',
  },
  isoContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  isoTileHitbox: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  topLeftOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  topRightOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  pillBtn: {
    backgroundColor: 'rgba(248, 245, 233, 0.92)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(36, 75, 54, 0.16)',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  bottomHint: {
    backgroundColor: 'rgba(25, 45, 34, 0.78)',
    color: '#F8F5E9',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
});
