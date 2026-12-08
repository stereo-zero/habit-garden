// Self-contained Cozy 3D Floating Sky Island Engine (runs natively on Web <canvas>
// AND serialized inside Android's offline WebView via buildCozySkyIsland.toString()!).
// Inspired directly by the cozy 3D floating island diorama aesthetic:
// sculpted cliff rocks, cascading waterfall, fluffy clouds, red-roof cottage with chimney smoke,
// giant oak tree with rope swing, lotus pond with arched wooden bridge, birdhouse, fences,
// "Grow Your Dreams" wooden sign, and raised timber garden plots with golden glow & spring animations.

export function buildCozySkyIsland(THREE, container, initialConfig, onPlotClick) {
  let config = {
    gardenGrid: {},
    selectedTool: null,
    highlightedKey: '1,1',
    lighting: 'day',
    reducedMotion: false,
    compact: false,
    ...(initialConfig || {}),
  };

  const width = container.clientWidth || 680;
  const height = container.clientHeight || 430;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (_e) {
    return { destroy() {}, update() {}, triggerSparkle() {} };
  }

  renderer.setSize(width, height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping !== undefined) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }
  if (THREE.SRGBColorSpace !== undefined) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  container.innerHTML = '';
  container.appendChild(renderer.domElement);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.style.touchAction = 'none';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 160);

  // Helper: create rich painted gradient sky texture
  function makeSkyTexture(mode) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    if (mode === 'night') {
      g.addColorStop(0, '#0d1b36');
      g.addColorStop(0.55, '#1c3761');
      g.addColorStop(1, '#315680');
    } else if (mode === 'sunset') {
      g.addColorStop(0, '#5f6ec7');
      g.addColorStop(0.45, '#e8886b');
      g.addColorStop(0.8, '#fbc48e');
      g.addColorStop(1, '#fff0d4');
    } else {
      g.addColorStop(0, '#5aa9f7');
      g.addColorStop(0.48, '#97d0ff');
      g.addColorStop(0.82, '#d5eeff');
      g.addColorStop(1, '#f4f9ff');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 256);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Helper: create wooden signboard texture ("Grow Your Dreams ♥")
  function makeSignTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 144;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 144);
    g.addColorStop(0, '#c88755');
    g.addColorStop(1, '#a96b3e');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 144);
    ctx.strokeStyle = '#7d4b27';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 136);
    ctx.fillStyle = 'rgba(90, 50, 20, 0.16)';
    ctx.fillRect(0, 46, 256, 3);
    ctx.fillRect(0, 96, 256, 3);

    ctx.fillStyle = '#fff9ee';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Grow', 128, 46);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Your Dreams', 128, 84);
    ctx.fillStyle = '#ffb5c2';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('♥', 128, 122);

    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Helper: floating sprout speech-bubble indicator sprite
  function makeSproutBadgeTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fffdf7';
    ctx.beginPath();
    ctx.arc(64, 56, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(52, 93);
    ctx.lineTo(64, 114);
    ctx.lineTo(76, 93);
    ctx.closePath();
    ctx.fill();

    // Cute green sprout inside circle
    ctx.strokeStyle = '#4c9e38';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, 76);
    ctx.lineTo(64, 48);
    ctx.stroke();

    ctx.fillStyle = '#71c949';
    ctx.beginPath();
    ctx.ellipse(50, 48, 14, 8, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#55b336';
    ctx.beginPath();
    ctx.ellipse(78, 46, 14, 8, 0.45, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace !== undefined) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.72,
      metalness: opts.metalness ?? 0.04,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: Boolean(opts.transparent),
      opacity: opts.opacity ?? 1,
      flatShading: Boolean(opts.flat),
      map: opts.map || null,
    });
  }

  // Lighting Setup (Studio + Warm Sunlight)
  const ambient = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xc4e6ff, 0x8a7254, 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4d8, 2.05);
  sun.position.set(7.5, 11.5, 6.5);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 32;
  const sd = 6.5;
  sun.shadow.camera.left = -sd;
  sun.shadow.camera.right = sd;
  sun.shadow.camera.top = sd;
  sun.shadow.camera.bottom = -sd;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rimLight = new THREE.DirectionalLight(0xffd7ad, 0.65);
  rimLight.position.set(-7, 5, -6);
  scene.add(rimLight);

  // Warm cottage & streetlamp point lights
  const warmLights = [];

  // World Root
  const world = new THREE.Group();
  scene.add(world);

  // =========================================================================
  // 1. SCULPTED FLOATING ROCKY CLIFF ISLAND + LUSH GRASS OVERHANG + CLOUDS
  // =========================================================================
  const islandGroup = new THREE.Group();
  world.add(islandGroup);

  // Main tapered rocky mountain core
  const cliffCoreGeo = new THREE.CylinderGeometry(4.45, 1.35, 3.1, 11);
  const cliffCore = new THREE.Mesh(cliffCoreGeo, mat(0xb2744f, { flat: true, roughness: 0.88 }));
  cliffCore.position.y = -1.68;
  cliffCore.receiveShadow = true;
  islandGroup.add(cliffCore);

  const cliffTip = new THREE.Mesh(
    new THREE.ConeGeometry(1.55, 1.65, 8),
    mat(0x8e5637, { flat: true, roughness: 0.9 })
  );
  cliffTip.rotation.x = Math.PI;
  cliffTip.position.set(0.1, -3.55, -0.1);
  islandGroup.add(cliffTip);

  // Ring of chunky sculpted cliff boulders around the rim for true 3D rocky depth
  const rockColors = [0xc4855e, 0xad6e49, 0x995d3c, 0xb97a54];
  for (let i = 0; i < 18; i += 1) {
    const ang = (i / 18) * Math.PI * 2;
    const rad = 3.95 + (i % 3) * 0.22;
    const boulder = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.95 + (i % 4) * 0.16, 0),
      mat(rockColors[i % rockColors.length], { flat: true, roughness: 0.88 })
    );
    boulder.scale.set(1.05, 1.35 + (i % 3) * 0.22, 1.0);
    boulder.position.set(
      Math.cos(ang) * rad,
      -0.95 - (i % 3) * 0.35,
      Math.sin(ang) * rad
    );
    boulder.rotation.set(i * 0.4, ang, i * 0.2);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    islandGroup.add(boulder);
  }

  // Lush overhanging rounded green turf top
  const turfLip = new THREE.Mesh(
    new THREE.CylinderGeometry(4.76, 4.58, 0.44, 24),
    mat(0x63b035, { roughness: 0.8 })
  );
  turfLip.position.y = -0.2;
  turfLip.receiveShadow = true;
  islandGroup.add(turfLip);

  const meadowTop = new THREE.Mesh(
    new THREE.CylinderGeometry(4.62, 4.74, 0.22, 24),
    mat(0x76c445, { roughness: 0.82 })
  );
  meadowTop.position.y = -0.05;
  meadowTop.receiveShadow = true;
  islandGroup.add(meadowTop);

  // Rolling grassy hillock mounds under the oak tree & cottage
  const oakHill = new THREE.Mesh(
    new THREE.SphereGeometry(1.9, 16, 12),
    mat(0x6cb93d, { roughness: 0.82 })
  );
  oakHill.scale.set(1.2, 0.16, 1.1);
  oakHill.position.set(-1.7, 0.02, -1.7);
  oakHill.receiveShadow = true;
  islandGroup.add(oakHill);

  // =========================================================================
  // 2. ANIMATED CASCADING WATERFALL (Front-Left Cliff Edge!)
  // =========================================================================
  const waterfallGroup = new THREE.Group();
  // Position at front-left edge matching reference image
  waterfallGroup.position.set(-1.35, 0.02, 4.32);
  waterfallGroup.rotation.y = -0.28;
  islandGroup.add(waterfallGroup);

  // Top stream channel feeding waterfall
  const streamChannel = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.08, 1.1),
    mat(0x4bc3f7, { roughness: 0.18, metalness: 0.1 })
  );
  streamChannel.position.set(0, 0.02, -0.45);
  waterfallGroup.add(streamChannel);

  // Flanking river rocks at waterfall crest
  [-0.56, 0.56].forEach((rx) => {
    const wRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      mat(0x8e9994, { flat: true })
    );
    wRock.scale.set(1.2, 0.75, 1.1);
    wRock.position.set(rx, 0.12, -0.1);
    wRock.castShadow = true;
    waterfallGroup.add(wRock);
  });

  // Main cascading blue water sheet
  const fallSheet = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 2.75, 0.16),
    mat(0x57ccff, { roughness: 0.15, transparent: true, opacity: 0.88 })
  );
  fallSheet.position.set(0, -1.34, 0.1);
  waterfallGroup.add(fallSheet);

  // Animated falling foam droplets & bottom mist clouds
  const waterDrops = [];
  for (let i = 0; i < 20; i += 1) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.08 + (i % 3) * 0.03, 7, 7),
      mat(0xe6f9ff, { transparent: true, opacity: 0.85, roughness: 0.3 })
    );
    drop.position.set((Math.random() - 0.5) * 0.72, -Math.random() * 2.6, 0.2);
    drop.userData.speed = 1.4 + Math.random() * 0.9;
    waterfallGroup.add(drop);
    waterDrops.push(drop);
  }
  for (let m = 0; m < 5; m += 1) {
    const mist = new THREE.Mesh(
      new THREE.SphereGeometry(0.24 + (m % 2) * 0.08, 8, 8),
      mat(0xffffff, { transparent: true, opacity: 0.72 })
    );
    mist.position.set((m - 2) * 0.24, -2.68 + (m % 2) * 0.08, 0.28);
    waterfallGroup.add(mist);
  }

  // Fluffy Floating Clouds Ring Around the Sky Island
  const cloudsGroup = new THREE.Group();
  world.add(cloudsGroup);
  const cloudPlacements = [
    [-7.5, 1.8, -5.5, 1.25],
    [7.8, 2.2, -4.8, 1.35],
    [-6.8, -2.1, 3.8, 1.1],
    [6.6, -1.8, 4.2, 1.15],
    [0.5, 2.8, -8.2, 1.45],
    [-3.8, -3.2, -4.5, 0.95],
    [3.9, -3.0, -3.8, 1.0],
  ];
  cloudPlacements.forEach(([cx, cy, cz, sc]) => {
    const cg = new THREE.Group();
    const puffs = [
      [0, 0, 0, 0.65],
      [-0.55, -0.1, 0.1, 0.48],
      [0.58, -0.08, -0.05, 0.5],
      [0.2, 0.25, 0.12, 0.44],
    ];
    puffs.forEach(([px, py, pz, pr]) => {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(pr, 10, 10),
        mat(0xffffff, { roughness: 0.95, transparent: true, opacity: 0.92 })
      );
      p.position.set(px, py, pz);
      cg.add(p);
    });
    cg.position.set(cx, cy, cz);
    cg.scale.set(sc, sc * 0.75, sc);
    cloudsGroup.add(cg);
  });

  // =========================================================================
  // 3. COZY RED-TILED COTTAGE HOUSE WITH SMOKING CHIMNEY (Back-Right!)
  // =========================================================================
  const cottage = new THREE.Group();
  cottage.position.set(1.45, 0.06, -2.05);
  cottage.rotation.y = -0.36;
  islandGroup.add(cottage);

  // Stone plinth & steps
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.2, 1.75), mat(0x9aa09a));
  plinth.position.y = 0.1;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  cottage.add(plinth);

  const step1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.36), mat(0xaab0aa));
  step1.position.set(0, 0.06, 0.98);
  cottage.add(step1);

  // Cream plaster house walls
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.94, 1.32, 1.54), mat(0xfbf0da));
  walls.position.y = 0.86;
  walls.castShadow = true;
  walls.receiveShadow = true;
  cottage.add(walls);

  // Timber corner beams
  const beamMat = mat(0x6e462a);
  [
    [-0.95, 0.75],
    [0.95, 0.75],
    [-0.95, -0.75],
    [0.95, -0.75],
  ].forEach(([bx, bz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.34, 0.11), beamMat);
    post.position.set(bx, 0.86, bz);
    cottage.add(post);
  });

  // Front gable triangle wall
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.02, 0);
  gableShape.lineTo(1.02, 0);
  gableShape.lineTo(0, 0.92);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 1.54, bevelEnabled: false });
  const gable = new THREE.Mesh(gableGeo, mat(0xfbf0da));
  gable.position.set(0, 1.5, -0.77);
  gable.castShadow = true;
  cottage.add(gable);

  // Pitched Terracotta Shingle Roof Slopes (Left & Right)
  const roofMat = mat(0xd85c38, { roughness: 0.65 });
  const roofTrimMat = mat(0x7c4c2b);
  [-1, 1].forEach((side) => {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 1.92), roofMat);
    slope.position.set(side * 0.56, 1.93, 0);
    slope.rotation.z = -side * 0.68;
    slope.castShadow = true;
    slope.receiveShadow = true;
    cottage.add(slope);

    // Decorative roof shingle ribs
    for (let r = -2; r <= 2; r += 1) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.05, 0.12), mat(0xc64e2c));
      rib.position.set(side * 0.56, 1.97, r * 0.36);
      rib.rotation.z = -side * 0.68;
      cottage.add(rib);
    }
  });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.98, 8), roofTrimMat);
  ridge.rotation.x = Math.PI / 2;
  ridge.position.set(0, 2.41, 0);
  cottage.add(ridge);

  // Stone Chimney + Animated Rising White Smoke Puffs
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.36), mat(0x96918b));
  chimney.position.set(-0.56, 2.28, -0.35);
  chimney.castShadow = true;
  cottage.add(chimney);

  const smokePuffs = [];
  for (let s = 0; s < 5; s += 1) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.11 + s * 0.03, 8, 8),
      mat(0xffffff, { transparent: true, opacity: 0.78 })
    );
    puff.position.set(-0.56, 2.82 + s * 0.25, -0.35);
    puff.userData.offset = s * 0.2;
    cottage.add(puff);
    smokePuffs.push(puff);
  }

  // Wooden Front Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.86, 0.08), mat(0x8e562e));
  door.position.set(0, 0.63, 0.77);
  cottage.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(0xf2c14e, { metalness: 0.5 }));
  knob.position.set(0.17, 0.6, 0.82);
  cottage.add(knob);

  // Glowing Round Attic Window + Side Window + Twin Warm Porch Lanterns
  const glowWinMat = mat(0xffe082, { emissive: 0xffaa2b, emissiveIntensity: 1.1 });
  const roundWin = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 16), glowWinMat);
  roundWin.rotation.x = Math.PI / 2;
  roundWin.position.set(0, 1.88, 0.77);
  cottage.add(roundWin);

  const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.44), glowWinMat);
  sideWin.position.set(0.96, 0.92, 0.15);
  cottage.add(sideWin);

  [-0.52, 0.52].forEach((lx) => {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.16), beamMat);
    bracket.position.set(lx, 1.02, 0.82);
    cottage.add(bracket);
    const lampCapSmall = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.1, 4), beamMat);
    lampCapSmall.position.set(lx, 1.06, 0.88);
    lampCapSmall.rotation.y = Math.PI / 4;
    cottage.add(lampCapSmall);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), glowWinMat);
    lamp.position.set(lx, 0.92, 0.88);
    cottage.add(lamp);
  });
  const porchLight = new THREE.PointLight(0xffb74d, 1.1, 4.2);
  porchLight.position.set(0, 1.1, 1.2);
  cottage.add(porchLight);
  warmLights.push(porchLight);

  // Cottage Flower Boxes
  [-0.64, 0.64].forEach((fx) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.22), mat(0x7c4e2d));
    box.position.set(fx, 0.29, 0.86);
    cottage.add(box);
    [-0.12, 0, 0.12].forEach((bx, bi) => {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 7, 7),
        mat(bi === 1 ? 0xffd54f : 0xff8a80)
      );
      fl.position.set(fx + bx, 0.42, 0.86);
      cottage.add(fl);
    });
  });

  // =========================================================================
  // 4. GRAND ANCIENT OAK TREE + SWINGING ROPE SWING + BENCH + LAMP (Back-Left!)
  // =========================================================================
  const oakGroup = new THREE.Group();
  oakGroup.position.set(-1.85, 0.1, -1.75);
  islandGroup.add(oakGroup);

  const oakTrunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.54, 1.85, 10),
    mat(0x784c30, { roughness: 0.88 })
  );
  oakTrunk.position.y = 0.92;
  oakTrunk.rotation.z = -0.06;
  oakTrunk.castShadow = true;
  oakTrunk.receiveShadow = true;
  oakGroup.add(oakTrunk);

  // Swing limb extending left
  const swingLimb = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.18, 1.35, 8),
    mat(0x784c30)
  );
  swingLimb.position.set(-0.68, 1.62, 0.25);
  swingLimb.rotation.z = 1.28;
  swingLimb.castShadow = true;
  oakGroup.add(swingLimb);

  // Lush multi-clustered Oak Canopy
  const oakClusters = [
    [0, 2.35, 0, 1.05, 0x52b034],
    [-0.85, 2.05, 0.25, 0.78, 0x64c242],
    [0.82, 2.1, -0.15, 0.8, 0x459e2a],
    [0.15, 2.15, 0.78, 0.74, 0x72cc4e],
    [-0.35, 2.1, -0.75, 0.76, 0x3e9125],
    [-0.45, 2.75, 0.15, 0.68, 0x7fd65a],
    [0.48, 2.68, 0.2, 0.66, 0x67c445],
  ];
  oakClusters.forEach(([ox, oy, oz, r, col]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(col, { roughness: 0.76 }));
    puff.scale.set(1.12, 0.88, 1.08);
    puff.position.set(ox, oy, oz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    oakGroup.add(puff);
  });

  // Animated Hanging Rope Swing!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(-0.98, 1.58, 0.26);
  oakGroup.add(swingPivot);

  [-0.16, 0.16].forEach((rx) => {
    const rope = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.98, 6),
      mat(0xd7b377)
    );
    rope.position.set(rx, -0.49, 0);
    swingPivot.add(rope);
  });
  const swingSeat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.18), mat(0xb87b4b));
  swingSeat.position.set(0, -0.98, 0);
  swingSeat.castShadow = true;
  swingPivot.add(swingSeat);

  // Cozy Wooden Park Bench in front of Oak Tree
  const bench = new THREE.Group();
  bench.position.set(-1.35, 0.06, -0.58);
  bench.rotation.y = 0.42;
  islandGroup.add(bench);
  const bSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.34), mat(0xc2834f));
  bSeat.position.y = 0.28;
  bSeat.castShadow = true;
  bench.add(bSeat);
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.26, 0.06), mat(0xc2834f));
  bBack.position.set(0, 0.46, -0.14);
  bBack.rotation.x = -0.12;
  bBack.castShadow = true;
  bench.add(bBack);
  [-0.38, 0.38].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.3), mat(0x75492b));
    leg.position.set(lx, 0.14, 0);
    bench.add(leg);
  });

  // Vintage Glowing Streetlamp on Left Rim
  const streetLamp = new THREE.Group();
  streetLamp.position.set(-3.15, 0.05, -0.75);
  islandGroup.add(streetLamp);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 1.45, 8), mat(0x4b3d38));
  lampPole.position.y = 0.72;
  lampPole.castShadow = true;
  streetLamp.add(lampPole);
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.24), glowWinMat);
  lampHead.position.y = 1.54;
  streetLamp.add(lampHead);
  const lampCap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 4), mat(0x3a2f2b));
  lampCap.position.y = 1.77;
  lampCap.rotation.y = Math.PI / 4;
  streetLamp.add(lampCap);
  const streetPoint = new THREE.PointLight(0xffb84d, 0.9, 3.6);
  streetPoint.position.set(0, 1.5, 0);
  streetLamp.add(streetPoint);
  warmLights.push(streetPoint);

  // Companion Small Orchard Tree (Back-Right beside Cottage)
  const rightTree = new THREE.Group();
  rightTree.position.set(3.25, 0.05, -1.25);
  islandGroup.add(rightTree);
  const rtTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.05, 8), mat(0x825536));
  rtTrunk.position.y = 0.52;
  rtTrunk.castShadow = true;
  rightTree.add(rtTrunk);
  [
    [0, 1.32, 0, 0.62, 0x56b638],
    [-0.38, 1.15, 0.18, 0.46, 0x6bc94a],
    [0.4, 1.15, -0.14, 0.45, 0x459f2a],
  ].forEach(([tx, ty, tz, tr, tc]) => {
    const tp = new THREE.Mesh(new THREE.SphereGeometry(tr, 10, 10), mat(tc));
    tp.position.set(tx, ty, tz);
    tp.castShadow = true;
    rightTree.add(tp);
  });

  // =========================================================================
  // 5. CRYSTAL LOTUS POND + ARCHED WOODEN BRIDGE + BIRDHOUSE (Mid-Right!)
  // =========================================================================
  const pondGroup = new THREE.Group();
  pondGroup.position.set(1.95, 0.04, 0.68);
  islandGroup.add(pondGroup);

  // Shimmering blue pond surface
  const pondWater = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.06, 24),
    mat(0x56c1f0, { roughness: 0.14, metalness: 0.18 })
  );
  pondWater.scale.set(1.18, 1, 0.88);
  pondWater.position.y = 0.01;
  pondGroup.add(pondWater);

  // Pond stone bank boulders
  for (let b = 0; b < 11; b += 1) {
    const ba = (b / 11) * Math.PI * 2;
    const bx = Math.cos(ba) * 1.62;
    const bz = Math.sin(ba) * 1.2;
    // Leave opening for bridge ends
    if (Math.abs(bx + 0.85) < 0.45) continue;
    const pRock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18 + (b % 3) * 0.06, 0),
      mat(b % 2 === 0 ? 0x9aa39c : 0x838d86, { flat: true })
    );
    pRock.scale.set(1.2, 0.65, 1.0);
    pRock.position.set(bx, 0.08, bz);
    pRock.castShadow = true;
    pondGroup.add(pRock);
  }

  // Lily pads & 3D Pink Lotus Blossoms
  [
    [0.45, -0.18],
    [0.82, 0.35],
    [0.12, 0.42],
  ].forEach(([lx, lz], idx) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.02, 14),
      mat(0x52b043)
    );
    pad.position.set(lx, 0.05, lz);
    pondGroup.add(pad);
    if (idx < 2) {
      for (let p = 0; p < 6; p += 1) {
        const pa = (p / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), mat(0xff94b8));
        petal.scale.set(0.8, 1.3, 0.5);
        petal.position.set(lx + Math.cos(pa) * 0.06, 0.1, lz + Math.sin(pa) * 0.06);
        pondGroup.add(petal);
      }
      const lCore = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), mat(0xffe066));
      lCore.position.set(lx, 0.12, lz);
      pondGroup.add(lCore);
    }
  });

  // Arched Wooden Footbridge spanning the pond inlet!
  const bridge = new THREE.Group();
  bridge.position.set(-0.62, 0.04, 0.22);
  bridge.rotation.y = 0.48;
  pondGroup.add(bridge);
  const bridgeWood = mat(0xc4824a);
  const bridgePostMat = mat(0x8c562c);
  for (let p = -4; p <= 4; p += 1) {
    const t = p / 4;
    const archY = Math.cos(t * 1.1) * 0.24;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.72), bridgeWood);
    plank.position.set(p * 0.18, archY, 0);
    plank.rotation.z = -Math.sin(t * 1.1) * 0.22;
    plank.castShadow = true;
    bridge.add(plank);
  }
  [-0.33, 0.33].forEach((rz) => {
    [-0.68, 0, 0.68].forEach((px, pi) => {
      const py = pi === 1 ? 0.36 : 0.24;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.07), bridgePostMat);
      post.position.set(px, py, rz);
      bridge.add(post);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.05, 0.05), bridgeWood);
    rail.position.set(0, 0.44, rz);
    bridge.add(rail);
  });

  // Cute Wooden Birdhouse on Post (Right Edge!)
  const birdhouse = new THREE.Group();
  birdhouse.position.set(3.75, 0.05, 0.55);
  birdhouse.rotation.y = -0.6;
  islandGroup.add(birdhouse);
  const bhPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), mat(0x8c5832));
  bhPost.position.y = 0.52;
  bhPost.castShadow = true;
  birdhouse.add(bhPost);
  const bhBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.34), mat(0xc98852));
  bhBox.position.y = 1.15;
  bhBox.castShadow = true;
  birdhouse.add(bhBox);
  const bhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.24, 4), mat(0xc95236));
  bhRoof.position.y = 1.45;
  bhRoof.rotation.y = Math.PI / 4;
  birdhouse.add(bhRoof);
  const bhHole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12), mat(0x2d1c10));
  bhHole.rotation.x = Math.PI / 2;
  bhHole.position.set(0, 1.16, 0.17);
  birdhouse.add(bhHole);

  // =========================================================================
  // 6. STEPPING-STONE PATH, SPLIT-RAIL FENCES & "GROW YOUR DREAMS" SIGNBOARD
  // =========================================================================
  const pathCoords = [
    [0.85, -0.95],
    [0.42, -0.62],
    [0.02, -0.32],
    [-0.38, -0.02],
    [1.8, 2.05],
    [2.15, 2.45],
    [2.35, 2.9],
  ];
  pathCoords.forEach(([sx, sz], i) => {
    const st = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 0.05, 10),
      mat(i % 2 === 0 ? 0xd8cfc0 : 0xc8bfb0)
    );
    st.scale.set(1.15, 1, 0.88);
    st.position.set(sx, 0.065, sz);
    st.rotation.y = i * 0.5;
    st.receiveShadow = true;
    islandGroup.add(st);
  });

  // Helper to place wooden split-rail fence segments around the rim
  function addFenceSegment(x1, z1, x2, z2) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const fg = new THREE.Group();
    fg.position.set((x1 + x2) / 2, 0.05, (z1 + z2) / 2);
    fg.rotation.y = ang;
    const fWood = mat(0xb87a48);
    [-len / 2, 0, len / 2].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.44, 0.09), fWood);
      post.position.set(0, 0.22, pz);
      post.castShadow = true;
      fg.add(post);
    });
    [0.16, 0.32].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, len + 0.06), fWood);
      rail.position.set(0, ry, 0);
      rail.castShadow = true;
      fg.add(rail);
    });
    islandGroup.add(fg);
  }
  addFenceSegment(-3.85, 0.85, -2.55, 2.85);
  addFenceSegment(-0.35, 3.85, 1.65, 3.55);
  addFenceSegment(2.75, 2.65, 3.85, 1.05);

  // "Grow Your Dreams ♥" Wooden Signboard beside the garden plots!
  const signGroup = new THREE.Group();
  signGroup.position.set(-2.65, 0.05, 0.72);
  signGroup.rotation.y = 0.48;
  islandGroup.add(signGroup);
  [-0.36, 0.36].forEach((px) => {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.1), mat(0x7c4c29));
    sp.position.set(px, 0.42, 0);
    sp.castShadow = true;
    signGroup.add(sp);
  });
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.62, 0.09), mat(0x9c6236));
  signBack.position.set(0, 0.64, 0);
  signBack.castShadow = true;
  signGroup.add(signBack);
  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 0.58),
    new THREE.MeshBasicMaterial({ map: makeSignTexture() })
  );
  signFace.position.set(0, 0.64, 0.05);
  signGroup.add(signFace);

  // Perimeter Flowering Shrubs for lush fullness
  const shrubSpots = [
    [-2.95, 0.15, 0xff80ab],
    [-2.25, 2.95, 0x9575cd],
    [-3.35, 1.65, 0xffd54f],
    [1.75, 3.35, 0xb388ff],
    [3.15, 1.85, 0xff8a80],
    [-0.55, -2.85, 0xffd54f],
  ];
  shrubSpots.forEach(([sx, sz, flCol]) => {
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.32, 9, 8), mat(0x4ba632));
    bush.scale.set(1.2, 0.78, 1.1);
    bush.position.set(sx, 0.18, sz);
    bush.castShadow = true;
    islandGroup.add(bush);
    for (let f = 0; f < 4; f += 1) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 6, 6), mat(flCol));
      dot.position.set(
        sx + Math.cos(f * 1.6) * 0.2,
        0.3 + (f % 2) * 0.05,
        sz + Math.sin(f * 1.6) * 0.2
      );
      islandGroup.add(dot);
    }
  });

  // =========================================================================
  // 7. ANIMATED BUTTERFLIES
  // =========================================================================
  const butterflies = [];
  [0xffd54f, 0xff80ab].forEach((bCol, bi) => {
    const bg = new THREE.Group();
    const wMat = mat(bCol, { emissive: bCol, emissiveIntensity: 0.25 });
    const lw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), wMat);
    lw.scale.set(1.2, 0.15, 0.85);
    lw.position.x = -0.07;
    const rw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), wMat);
    rw.scale.set(1.2, 0.15, 0.85);
    rw.position.x = 0.07;
    bg.add(lw);
    bg.add(rw);
    bg.userData = { lw, rw, phase: bi * 3.1 };
    islandGroup.add(bg);
    butterflies.push(bg);
  });

  // =========================================================================
  // 8. FOREGROUND INTERACTIVE RAISED TIMBER GARDEN PLOTS (3x4 Hero Farm Beds!)
  // =========================================================================
  // 9 chunky, prominent foreground plots (3x3) cleanly separated from the pond bridge!
  const plotsRoot = new THREE.Group();
  plotsRoot.position.set(-0.95, 0.07, 1.52);
  plotsRoot.rotation.y = 0.34;
  islandGroup.add(plotsRoot);

  const PLOT_ROWS = 3;
  const PLOT_COLS = 3;
  const PLOT_STEP_X = 1.04;
  const PLOT_STEP_Z = 0.96;
  const plotHitMeshes = [];
  const plotSlots = {};

  for (let r = 0; r < PLOT_ROWS; r += 1) {
    for (let c = 0; c < PLOT_COLS; c += 1) {
      const px = (c - (PLOT_COLS - 1) / 2) * PLOT_STEP_X;
      const pz = (r - (PLOT_ROWS - 1) / 2) * PLOT_STEP_Z;
      const key = `${r},${c}`;

      const bedGroup = new THREE.Group();
      bedGroup.position.set(px, 0, pz);
      plotsRoot.add(bedGroup);

      // Raised dark-wood timber curb
      const timber = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.12, 0.82),
        mat(0x754726, { roughness: 0.85 })
      );
      timber.position.y = 0.06;
      timber.castShadow = true;
      timber.receiveShadow = true;
      bedGroup.add(timber);

      // Rich furrowed dark soil pillow
      const soil = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.14, 0.7),
        mat(0x56331b, { roughness: 0.94 })
      );
      soil.position.y = 0.065;
      soil.receiveShadow = true;
      soil.userData = { row: r, col: c, key };
      bedGroup.add(soil);
      plotHitMeshes.push(soil);

      // Furrow ridges for tactile 3D soil look
      [-0.2, 0, 0.2].forEach((fz) => {
        const ridgeSoil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.075, 0.74, 8),
          mat(0x633b20, { roughness: 0.95 })
        );
        ridgeSoil.rotation.z = Math.PI / 2;
        ridgeSoil.position.set(0, 0.13, fz);
        bedGroup.add(ridgeSoil);
      });

      plotSlots[key] = { bedGroup, px, pz, plantHolder: null };
    }
  }

  // Signature Golden Glowing Aura & Floating Sprout Speech-Bubble (from Reference Image!)
  const goldenAuraGroup = new THREE.Group();
  plotsRoot.add(goldenAuraGroup);

  const goldenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.04, 0.04, 0.94),
    new THREE.MeshBasicMaterial({ color: 0xffdf5d, transparent: true, opacity: 0.92 })
  );
  goldenFrame.position.y = 0.03;
  goldenAuraGroup.add(goldenFrame);

  const goldenBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.56, 0.55, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffe56b,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  goldenBeam.position.y = 0.3;
  goldenAuraGroup.add(goldenBeam);

  const badgeSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeSproutBadgeTexture(), transparent: true })
  );
  badgeSprite.scale.set(0.62, 0.62, 1);
  badgeSprite.position.set(0, 1.02, 0);
  goldenAuraGroup.add(badgeSprite);

  // Hover selection ring
  const hoverOutline = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.05, 0.9),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })
  );
  hoverOutline.position.y = 0.05;
  hoverOutline.visible = false;
  plotsRoot.add(hoverOutline);

  // Burst Sparkle Particles Pool (on tap/plant!)
  const burstParticles = [];

  function triggerSparkleAt(key) {
    const slot = plotSlots[key];
    if (!slot) return;
    for (let i = 0; i < 14; i += 1) {
      const sp = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.065, 0),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe66d : 0x99ff7a })
      );
      sp.position.set(slot.px, 0.25, slot.pz);
      const ang = (i / 14) * Math.PI * 2;
      const spd = 0.03 + Math.random() * 0.035;
      sp.userData = {
        vx: Math.cos(ang) * spd,
        vy: 0.05 + Math.random() * 0.04,
        vz: Math.sin(ang) * spd,
        life: 1.0,
      };
      plotsRoot.add(sp);
      burstParticles.push(sp);
    }
  }

  // Build Rich Stylized 3D Botanical Model for each garden item
  function buildPlantModel(itemId) {
    const g = new THREE.Group();
    g.userData.sway = true;

    if (itemId === 'sunlit_flower') {
      // Trio of iconic 3D Sunflowers (matching reference image!)
      [-0.24, 0, 0.24].forEach((sx, idx) => {
        const h = 0.54 + (idx === 1 ? 0.08 : 0);
        const stalk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.028, 0.036, h, 8),
          mat(0x4ba633)
        );
        stalk.position.set(sx, h / 2, (idx - 1) * 0.06);
        g.add(stalk);

        // Broad green leaf on stalk
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 7, 6), mat(0x5ec242));
        leaf.scale.set(1.3, 0.3, 0.8);
        leaf.position.set(sx + 0.08, h * 0.45, 0.04);
        g.add(leaf);

        // Tilted sunflower head facing forward
        const head = new THREE.Group();
        head.position.set(sx, h + 0.02, (idx - 1) * 0.06);
        head.rotation.x = 0.48;
        g.add(head);

        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12),
          mat(0x5a3518)
        );
        disc.rotation.x = Math.PI / 2;
        head.add(disc);

        for (let p = 0; p < 10; p += 1) {
          const a = (p / 10) * Math.PI * 2;
          const petal = new THREE.Mesh(
            new THREE.SphereGeometry(0.062, 7, 6),
            mat(0xffc41e, { emissive: 0xff9900, emissiveIntensity: 0.15 })
          );
          petal.scale.set(0.65, 1.35, 0.35);
          petal.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, -0.01);
          petal.rotation.z = a - Math.PI / 2;
          head.add(petal);
        }
      });
    } else if (itemId === 'starter_seed' || itemId === 'starter_meadow') {
      // Plump golden-lit hero sprout!
      const mound = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mat(0x7c4b27));
      mound.scale.set(1.1, 0.45, 1.1);
      mound.position.y = 0.04;
      g.add(mound);

      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.045, 0.34, 8),
        mat(0x6bd13e)
      );
      stem.position.y = 0.2;
      g.add(stem);

      [-1, 1].forEach((dir) => {
        const lf = new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 10, 8),
          mat(0x88eb52, { emissive: 0x55aa22, emissiveIntensity: 0.18 })
        );
        lf.scale.set(1.35, 0.36, 0.85);
        lf.position.set(dir * 0.15, 0.38, 0);
        lf.rotation.z = -dir * 0.42;
        g.add(lf);
      });
    } else if (itemId === 'small_plant') {
      // Row of 4 lush leafy garden greens
      [
        [-0.2, -0.14],
        [0.2, -0.14],
        [-0.2, 0.14],
        [0.2, 0.14],
      ].forEach(([px, pz]) => {
        for (let f = 0; f < 4; f += 1) {
          const fa = (f / 4) * Math.PI * 2 + 0.4;
          const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 7, 6), mat(0x4ebb38));
          l.scale.set(1.2, 0.55, 0.8);
          l.position.set(px + Math.cos(fa) * 0.07, 0.14, pz + Math.sin(fa) * 0.07);
          l.rotation.z = -Math.cos(fa) * 0.4;
          g.add(l);
        }
      });
    } else if (itemId === 'stone_lantern') {
      g.userData.sway = false;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 6), mat(0x9e9a93));
      base.position.y = 0.05;
      g.add(base);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.26, 6), mat(0xaba79f));
      col.position.y = 0.22;
      g.add(col);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.22, 0.24),
        mat(0xffe082, { emissive: 0xffa726, emissiveIntensity: 1.25 })
      );
      box.position.y = 0.44;
      g.add(box);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 6), mat(0x8c8881));
      roof.position.y = 0.63;
      g.add(roof);
    } else if (itemId === 'small_tree' || itemId === 'golden_blossom_tree') {
      const isSakura = itemId === 'golden_blossom_tree';
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 0.48, 8), mat(0x7c4e30));
      tr.position.y = 0.24;
      g.add(tr);
      const cols = isSakura
        ? [0xff9eb5, 0xffb8c9, 0xf48fb1]
        : [0x4eb835, 0x67cc48, 0x3d9c27];
      [
        [0, 0.64, 0, 0.3],
        [-0.17, 0.52, 0.1, 0.22],
        [0.18, 0.53, -0.08, 0.22],
      ].forEach(([cx, cy, cz, cr], idx) => {
        const crn = new THREE.Mesh(new THREE.SphereGeometry(cr, 10, 10), mat(cols[idx]));
        crn.position.set(cx, cy, cz);
        g.add(crn);
      });
    } else if (itemId === 'lavender_bush') {
      const base = new THREE.Mesh(new THREE.SphereGeometry(0.24, 9, 8), mat(0x4aa336));
      base.scale.set(1.1, 0.65, 1.1);
      base.position.y = 0.11;
      g.add(base);
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2;
        const r = i === 0 ? 0 : 0.13;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 7), mat(0x9570dd));
        sp.position.set(Math.cos(a) * r, 0.31, Math.sin(a) * r);
        g.add(sp);
      }
    } else if (itemId === 'mushroom_ring') {
      g.userData.sway = false;
      [
        [0.02, 0.02, 0.26, 0.2],
        [-0.18, 0.12, 0.16, 0.12],
        [0.18, -0.11, 0.17, 0.13],
      ].forEach(([mx, mz, mh, mr]) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(mr * 0.3, mr * 0.38, mh, 8), mat(0xfaf0e1));
        st.position.set(mx, mh / 2, mz);
        g.add(st);
        const cp = new THREE.Mesh(
          new THREE.SphereGeometry(mr, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
          mat(0xe04f3e)
        );
        cp.position.set(mx, mh * 0.92, mz);
        g.add(cp);
      });
    } else if (itemId === 'watering_can') {
      g.userData.sway = false;
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.19, 0.28, 14),
        mat(0xd4834f, { metalness: 0.3, roughness: 0.45 })
      );
      body.position.y = 0.14;
      g.add(body);
      const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.26, 8), mat(0xbf713f));
      spout.position.set(0.19, 0.19, 0);
      spout.rotation.z = -0.75;
      g.add(spout);
    } else {
      // Colourful flower bed default for garden_stone, koi_pond, wooden_bench, etc.
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mat(0x52b638));
      bush.scale.set(1.15, 0.65, 1.15);
      bush.position.y = 0.12;
      g.add(bush);
      [0xff80ab, 0xffd54f, 0x80d8ff, 0xffab91].forEach((fc, fi) => {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 7, 7), mat(fc));
        fl.position.set(Math.cos(fi * 1.55) * 0.15, 0.25, Math.sin(fi * 1.55) * 0.15);
        g.add(fl);
      });
    }

    g.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return g;
  }

  // Normalize any 5x5 or 3x4 gardenGrid into our 3x4 hero plots (with charming defaults!)
  function resolveHeroPlots(grid) {
    const entries = Object.entries(grid || {}).filter(([, v]) => Boolean(v));
    const resolved = {};
    entries.forEach(([k, val], idx) => {
      const [r, c] = k.split(',').map(Number);
      if (r < PLOT_ROWS && c < PLOT_COLS && !resolved[k]) {
        resolved[k] = val;
      } else {
        // Map extra 5x5 slots into open 3x4 plots
        const slotR = idx % PLOT_ROWS;
        const slotC = Math.floor(idx / PLOT_ROWS) % PLOT_COLS;
        const mappedKey = `${slotR},${slotC}`;
        if (!resolved[mappedKey]) resolved[mappedKey] = val;
      }
    });
    // Ensure starter plots always have cozy defaults matching the reference image
    if (Object.keys(resolved).length <= 1) {
      resolved['1,1'] = 'starter_seed';
      resolved['1,0'] = 'small_plant';
      resolved['2,2'] = 'sunlit_flower';
    }
    return resolved;
  }

  function syncPlants() {
    const mapped = resolveHeroPlots(config.gardenGrid);
    Object.entries(plotSlots).forEach(([key, slot]) => {
      if (slot.plantHolder) {
        slot.bedGroup.remove(slot.plantHolder);
        slot.plantHolder = null;
      }
      const itemId = mapped[key];
      if (itemId) {
        const model = buildPlantModel(itemId);
        model.position.y = 0.13;
        model.userData.popScale = config.reducedMotion ? 1 : 0.15;
        if (!config.reducedMotion) model.scale.set(0.15, 0.15, 0.15);
        slot.bedGroup.add(model);
        slot.plantHolder = model;
      }
    });

    const hlKey = config.highlightedKey && plotSlots[config.highlightedKey] ? config.highlightedKey : '1,1';
    const hlSlot = plotSlots[hlKey];
    if (hlSlot) {
      goldenAuraGroup.position.set(hlSlot.px, 0.08, hlSlot.pz);
    }
  }

  function syncLighting() {
    const mode = config.lighting || 'day';
    scene.background = makeSkyTexture(mode);
    if (mode === 'night') {
      ambient.color.setHex(0x6f93c4);
      ambient.intensity = 0.55;
      sun.color.setHex(0x9ec5ff);
      sun.intensity = 0.85;
      hemi.color.setHex(0x375a8c);
      hemi.groundColor.setHex(0x1f3324);
      warmLights.forEach((l) => (l.intensity = 2.2));
    } else if (mode === 'sunset') {
      ambient.color.setHex(0xffd7ba);
      ambient.intensity = 0.72;
      sun.color.setHex(0xff9955);
      sun.intensity = 1.95;
      hemi.color.setHex(0xffcaa6);
      hemi.groundColor.setHex(0x7c5338);
      warmLights.forEach((l) => (l.intensity = 1.6));
    } else {
      ambient.color.setHex(0xffffff);
      ambient.intensity = 0.78;
      sun.color.setHex(0xfff4d8);
      sun.intensity = 2.05;
      hemi.color.setHex(0xc4e6ff);
      hemi.groundColor.setHex(0x8a7254);
      warmLights.forEach((l) => (l.intensity = 0.9));
    }
  }

  syncLighting();
  syncPlants();

  // Standalone decorative Stone Pagoda Lantern in front-right meadow (matching reference!)
  const meadowLantern = buildPlantModel('stone_lantern');
  meadowLantern.position.set(1.25, 0.06, 2.75);
  meadowLantern.scale.set(1.15, 1.15, 1.15);
  islandGroup.add(meadowLantern);

  // Camera Orbit State (zoomed to frame the ENTIRE floating cliff, waterfall, oak top & clouds!)
  const defaultDist = config.compact ? 15.2 : 14.8;
  const camState = {
    azimuth: 0.12,
    polar: 1.0,
    distance: defaultDist,
    targetY: -0.15,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    pinchDist: 0,
  };
  const activePointers = new Map();

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function hitTestPlot(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(plotHitMeshes, false);
    return hits.length > 0 ? hits[0].object.userData : null;
  }

  function getPinchDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  function onPointerDown(e) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 2) {
      camState.pinchDist = getPinchDistance();
      camState.moved = true;
      return;
    }
    camState.dragging = true;
    camState.moved = false;
    camState.lastX = e.clientX;
    camState.lastY = e.clientY;
    renderer.domElement.style.cursor = 'grabbing';
  }

  function onPointerMove(e) {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    // Smooth 2-finger pinch-to-zoom on Android & touchscreens!
    if (activePointers.size >= 2) {
      const dist = getPinchDistance();
      if (camState.pinchDist > 0 && dist > 0) {
        const delta = camState.pinchDist - dist;
        camState.distance = Math.max(8.0, Math.min(20.0, camState.distance + delta * 0.032));
      }
      camState.pinchDist = dist;
      camState.moved = true;
      return;
    }
    if (camState.dragging) {
      const dx = e.clientX - camState.lastX;
      const dy = e.clientY - camState.lastY;
      if (Math.abs(dx) + Math.abs(dy) > 5) camState.moved = true;
      camState.azimuth -= dx * 0.0075;
      camState.polar = Math.max(0.45, Math.min(1.32, camState.polar - dy * 0.0055));
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      hoverOutline.visible = false;
    } else {
      const hit = hitTestPlot(e.clientX, e.clientY);
      if (hit && plotSlots[hit.key]) {
        const sl = plotSlots[hit.key];
        hoverOutline.position.set(sl.px, 0.09, sl.pz);
        hoverOutline.visible = true;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoverOutline.visible = false;
        renderer.domElement.style.cursor = 'grab';
      }
    }
  }

  function onPointerUp(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) {
      camState.pinchDist = 0;
    }
    const clicked = camState.dragging && !camState.moved;
    camState.dragging = false;
    renderer.domElement.style.cursor = 'grab';
    if (clicked) {
      const hit = hitTestPlot(e.clientX, e.clientY);
      if (hit) {
        config.highlightedKey = hit.key;
        const sl = plotSlots[hit.key];
        if (sl) {
          goldenAuraGroup.position.set(sl.px, 0.08, sl.pz);
          if (sl.plantHolder) {
            sl.plantHolder.userData.popScale = 0.45;
          }
        }
        triggerSparkleAt(hit.key);
        if (onPlotClick) onPlotClick(hit.row, hit.col, hit.key);
      } else if (config.onIslandTap && onPlotClick) {
        onPlotClick(-1, -1, '__island__');
      }
    }
  }

  function onWheel(e) {
    // Allow normal vertical page scrolling on Home unless Ctrl/pinch is held!
    if (config.allowPageScroll && !e.ctrlKey) {
      return;
    }
    e.preventDefault();
    camState.distance = Math.max(9.5, Math.min(18.5, camState.distance + e.deltaY * 0.005));
  }

  const dom = renderer.domElement;
  dom.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  dom.addEventListener('wheel', onWheel, { passive: false });

  function onResize() {
    const nw = container.clientWidth || 360;
    const nh = container.clientHeight || 380;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh, false);
  }
  window.addEventListener('resize', onResize);

  // Main 60fps Animation Loop
  let animId;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    camera.position.x = camState.distance * Math.sin(camState.polar) * Math.sin(camState.azimuth);
    camera.position.y = camState.distance * Math.cos(camState.polar) + camState.targetY;
    camera.position.z = camState.distance * Math.sin(camState.polar) * Math.cos(camState.azimuth);
    camera.lookAt(0, camState.targetY, 0.25);

    if (!config.reducedMotion) {
      // Gentle floating island hover breathing
      islandGroup.position.y = Math.sin(t * 0.95) * 0.06;

      // Drifting cloud ring
      cloudsGroup.rotation.y = t * 0.018;

      // Swinging oak rope swing
      swingPivot.rotation.x = Math.sin(t * 1.65) * 0.22;

      // Cascading waterfall droplets
      waterDrops.forEach((d) => {
        d.position.y -= 0.032 * d.userData.speed;
        if (d.position.y < -2.65) {
          d.position.y = -0.05;
        }
      });

      // Rising cottage chimney smoke puffs
      smokePuffs.forEach((p, idx) => {
        const cycle = (t * 0.35 + p.userData.offset) % 1;
        p.position.y = 2.75 + cycle * 1.15;
        p.position.x = -0.56 + Math.sin(t * 1.2 + idx) * 0.09;
        const sc = 0.7 + cycle * 0.9;
        p.scale.set(sc, sc, sc);
        p.material.opacity = (1 - cycle) * 0.75;
      });

      // Fluttering butterflies
      butterflies.forEach((bf, bi) => {
        const ang = t * 0.75 + bf.userData.phase;
        const rad = 1.9 + bi * 0.6;
        bf.position.set(
          Math.cos(ang) * rad - 0.5,
          0.95 + Math.sin(t * 2.6 + bi) * 0.18,
          Math.sin(ang) * rad + 0.5
        );
        bf.rotation.y = -ang;
        const flap = Math.sin(t * 16 + bi) * 0.65;
        bf.userData.lw.rotation.z = flap;
        bf.userData.rw.rotation.z = -flap;
      });

      // Golden plot pulse & floating sprout badge bobbing
      badgeSprite.position.y = 1.0 + Math.sin(t * 2.8) * 0.07;
      goldenBeam.material.opacity = 0.2 + Math.sin(t * 2.5) * 0.08;

      // Plant sway + elastic pop-in animation
      Object.values(plotSlots).forEach((sl, idx) => {
        const ph = sl.plantHolder;
        if (!ph) return;
        if (ph.userData.sway) {
          ph.rotation.z = Math.sin(t * 1.8 + idx) * 0.035;
        }
        if (ph.userData.popScale < 1) {
          ph.userData.popScale = Math.min(1, ph.userData.popScale + 0.09);
          // Overshoot spring feel
          const p = ph.userData.popScale;
          const elastic = p < 1 ? p * (1 + (1 - p) * 0.38) : 1;
          ph.scale.set(elastic, elastic, elastic);
        }
      });
    }

    // Sparkle burst particles
    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
      const sp = burstParticles[i];
      sp.position.x += sp.userData.vx;
      sp.position.y += sp.userData.vy;
      sp.position.z += sp.userData.vz;
      sp.userData.vy -= 0.0022;
      sp.userData.life -= 0.032;
      sp.rotation.x += 0.12;
      sp.rotation.y += 0.14;
      const sc = Math.max(0.01, sp.userData.life);
      sp.scale.set(sc, sc, sc);
      if (sp.userData.life <= 0) {
        plotsRoot.remove(sp);
        burstParticles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }
  animate();

  return {
    update(nextConfig) {
      const prevGridJson = JSON.stringify(config.gardenGrid);
      const prevLight = config.lighting;
      config = { ...config, ...nextConfig };
      if (config.lighting !== prevLight) {
        syncLighting();
      }
      if (JSON.stringify(config.gardenGrid) !== prevGridJson) {
        syncPlants();
      }
    },
    triggerSparkle(key) {
      triggerSparkleAt(key || config.highlightedKey || '1,1');
    },
    zoomBy(delta) {
      camState.distance = Math.max(8.0, Math.min(20.0, camState.distance + delta));
    },
    resetCamera() {
      camState.azimuth = 0.12;
      camState.polar = 1.0;
      camState.distance = defaultDist;
    },
    resize() {
      onResize();
    },
    destroy() {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}
