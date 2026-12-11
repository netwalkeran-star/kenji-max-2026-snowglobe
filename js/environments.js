import * as THREE from "three";

function createWoodTexture(baseHex, grainHex) {
  const w = 512, h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 160; i++) {
    ctx.globalAlpha = 0.05 + Math.random() * 0.12;
    ctx.lineWidth = 1 + Math.random() * 3.5;
    const y = Math.random() * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      w * 0.33, y + (Math.random() - 0.5) * 18,
      w * 0.66, y + (Math.random() - 0.5) * 18,
      w, y + (Math.random() - 0.5) * 10
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createBokehTexture(inner, mid) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.45, mid);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.78)");
  grad.addColorStop(0.55, "rgba(0, 0, 0, 0.42)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

function createLeatherTexture(baseHex, grainHex) {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = grainHex;
    ctx.globalAlpha = 0.04 + Math.random() * 0.08;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 3, 2 + Math.random() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createStudyWallTexture() {
  const w = 1024, h = 512;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#3c3b2e";
  ctx.fillRect(0, 0, w, h);

  const stripeW = 34;
  for (let x = 0; x < w; x += stripeW) {
    const grad = ctx.createLinearGradient(x, 0, x + stripeW, 0);
    grad.addColorStop(0, "rgba(0,0,0,0.28)");
    grad.addColorStop(0.15, "rgba(255,255,255,0.03)");
    grad.addColorStop(0.85, "rgba(0,0,0,0.02)");
    grad.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, stripeW, h);
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.12, w * 0.5, h * 0.5, w * 0.62);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.68)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockFaceTexture() {
  const size = 512;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.48);
  grad.addColorStop(0, "#f7eedb");
  grad.addColorStop(0.82, "#e5d4b3");
  grad.addColorStop(1, "#bfa57c");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#5a4228";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const rOuter = size * 0.42;
    const rInner = isHour ? size * 0.365 : size * 0.395;
    ctx.strokeStyle = isHour ? "#2d1e12" : "#6b533b";
    ctx.lineWidth = isHour ? 6 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rInner, cy + Math.sin(a) * rInner);
    ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
    ctx.stroke();
  }

  const romans = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  ctx.fillStyle = "#26180d";
  ctx.font = "bold 36px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r = size * 0.305;
    ctx.fillText(romans[i], cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNeon2026Sign() {
  const group = new THREE.Group();

  // Sleek UNIQLO-style pure warm-white flexible silicone LED neon tube
  const neonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff5e4,
    emissiveIntensity: 3.1,
    roughness: 0.12,
    metalness: 0.0
  });

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfff1d8,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const channelBackMat = new THREE.MeshStandardMaterial({
    color: 0x302925,
    roughness: 0.65,
    metalness: 0.15
  });

  const shadowCoreMat = new THREE.MeshBasicMaterial({
    color: 0x090705,
    transparent: true,
    opacity: 0.36,
    depthWrite: false
  });

  const shadowSoftMat = new THREE.MeshBasicMaterial({
    color: 0x090705,
    transparent: true,
    opacity: 0.16,
    depthWrite: false
  });

  const mountMat = new THREE.MeshStandardMaterial({
    color: 0x26201c,
    roughness: 0.7,
    metalness: 0.5
  });

  // Subtle italic shear for fluid handwritten script elegance
  const slant = 0.2;
  function addScriptTube(pts2d, offsetX, closed = false, tubeRadius = 0.017) {
    const pts3d = pts2d.map(([x, y]) => new THREE.Vector3(x + y * slant + offsetX, y, 0));
    const curve = new THREE.CatmullRomCurve3(pts3d, closed, "catmullrom", 0.45);

    const coreGeo = new THREE.TubeGeometry(curve, closed ? 48 : 44, tubeRadius, 12, closed);
    const haloGeo = new THREE.TubeGeometry(curve, closed ? 32 : 28, tubeRadius * 2.4, 10, closed);

    // 1) Front glowing flexible silicone LED tube
    group.add(new THREE.Mesh(coreGeo, neonMat));
    group.add(new THREE.Mesh(haloGeo, haloMat));

    // 2) Thin opaque rear silicone mounting channel right behind the lit front
    const backChannel = new THREE.Mesh(coreGeo, channelBackMat);
    backChannel.position.z = -0.015;
    backChannel.scale.set(1.0, 1.0, 0.85);
    group.add(backChannel);

    // 3) Soft two-layer physical drop shadow projected onto the study wall (local z = -0.17)
    //    Offset down-and-right matching the upper-left desk/key light!
    const shadowCore = new THREE.Mesh(coreGeo, shadowCoreMat);
    shadowCore.position.set(0.042, -0.052, -0.168);
    shadowCore.scale.set(1.0, 1.0, 0.05);
    group.add(shadowCore);

    const shadowPenumbra = new THREE.Mesh(haloGeo, shadowSoftMat);
    shadowPenumbra.position.set(0.055, -0.068, -0.172);
    shadowPenumbra.scale.set(1.0, 1.0, 0.04);
    group.add(shadowPenumbra);

    // 4) Wall standoff pins reaching all the way from tube back to wall
    const pinGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6);
    pinGeo.rotateX(Math.PI / 2);
    [0.2, 0.8].forEach((t) => {
      const p = curve.getPoint(t);
      const pin = new THREE.Mesh(pinGeo, mountMat);
      pin.position.set(p.x, p.y, -0.09);
      group.add(pin);
    });
  }

  // Fluid handwritten calligraphic "2 0 2 6" strokes
  const digit2 = [
    [-0.17, 0.19],
    [-0.09, 0.33],
    [0.06, 0.35],
    [0.16, 0.25],
    [0.12, 0.08],
    [-0.02, -0.07],
    [-0.16, -0.24],
    [-0.18, -0.31],
    [-0.02, -0.29],
    [0.12, -0.31],
    [0.21, -0.26]
  ];

  const digit0 = [
    [0.02, 0.34],
    [0.15, 0.22],
    [0.16, -0.02],
    [0.10, -0.25],
    [-0.03, -0.33],
    [-0.15, -0.21],
    [-0.16, 0.04],
    [-0.10, 0.25]
  ];

  const digit6 = [
    [0.15, 0.29],
    [0.01, 0.35],
    [-0.12, 0.21],
    [-0.17, -0.02],
    [-0.14, -0.25],
    [-0.01, -0.33],
    [0.13, -0.25],
    [0.15, -0.08],
    [0.04, 0.03],
    [-0.11, -0.02],
    [-0.15, -0.10]
  ];

  // Graceful handwritten underline flourish beneath 2026
  const flourish = [
    [-0.86, -0.46],
    [-0.35, -0.42],
    [0.25, -0.41],
    [0.82, -0.44],
    [1.02, -0.39]
  ];

  addScriptTube(digit2, -0.76, false);
  addScriptTube(digit0, -0.24, true);
  addScriptTube(digit2, 0.26, false);
  addScriptTube(digit6, 0.78, false);
  addScriptTube(flourish, 0.0, false, 0.012);

  // Soft diffused warm-white wall glow directly behind the floating LED tubes
  const neonWallLight = new THREE.PointLight(0xfff0d4, 0.95, 3.4, 1.9);
  neonWallLight.position.set(0, -0.05, 0.24);
  group.add(neonWallLight);

  return { group, neonMat, neonWallLight };
}

export function createStudyDeskEnvironment(scene, refs) {
  const deskGroup = new THREE.Group();
  scene.add(deskGroup);

  const texLoader = new THREE.TextureLoader();
  const smokeTex = createBokehTexture("rgba(255,250,245,0.22)", "rgba(220,225,235,0.08)");
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false
  });

  // Grounding contact shadow directly under the music box base
  const baseShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 4.1), contactShadowMat);
  baseShadow.rotation.x = -Math.PI / 2;
  baseShadow.position.set(0, -0.618, 0);
  deskGroup.add(baseShadow);

  // Rich walnut desk surface
  const walnutDeskTex = createWoodTexture("#241712", "#110a07");
  const deskSurface = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.22, 6.4),
    new THREE.MeshStandardMaterial({
      map: walnutDeskTex,
      roughness: 0.34,
      metalness: 0.12
    })
  );
  deskSurface.position.set(0, -0.73, -0.2);
  deskSurface.receiveShadow = true;
  deskGroup.add(deskSurface);

  // Real PBR shadow-receiving study wall so the ROG SpotLight illuminates it and casts real tree shadows onto it!
  const studyWallMat = new THREE.MeshStandardMaterial({
    map: createStudyWallTexture(),
    roughness: 0.86,
    metalness: 0.04
  });
  const studyWall = new THREE.Mesh(new THREE.PlaneGeometry(18, 11), studyWallMat);
  studyWall.position.set(0, 2.5, -4.4);
  studyWall.receiveShadow = true;
  deskGroup.add(studyWall);

  // Framed Christmas Tree Photo hanging on the Study Wall
  const photoFrameGroup = new THREE.Group();
  photoFrameGroup.position.set(-2.55, 2.55, -4.22);
  deskGroup.add(photoFrameGroup);

  const treeWallTex = texLoader.load("assets/originals/tree_front.jpg");
  treeWallTex.colorSpace = THREE.SRGBColorSpace;

  const frameW = 3.2;
  const frameH = 1.85;
  const outerFrame = new THREE.Mesh(
    new THREE.BoxGeometry(frameW + 0.28, frameH + 0.28, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x26140b, roughness: 0.34, metalness: 0.16 })
  );
  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(frameW + 0.1, frameH + 0.1, 0.11),
    new THREE.MeshStandardMaterial({ color: 0xd8ac56, roughness: 0.22, metalness: 0.92 })
  );
  const photoCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(frameW, frameH),
    new THREE.MeshStandardMaterial({
      map: treeWallTex,
      roughness: 0.42,
      metalness: 0.04,
      emissive: 0xffdea8,
      emissiveMap: treeWallTex,
      emissiveIntensity: 0.22
    })
  );
  photoCanvas.position.z = 0.06;
  photoFrameGroup.add(outerFrame, goldTrim, photoCanvas);

  // Big Vintage Wall Clock (upper-right)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(2.75, 2.75, -4.18);
  deskGroup.add(clockGroup);

  const clockRadius = 1.02;
  const clockBezel = new THREE.Mesh(
    new THREE.TorusGeometry(clockRadius, 0.095, 20, 64),
    new THREE.MeshStandardMaterial({ color: 0x2a160c, roughness: 0.32, metalness: 0.22 })
  );
  const clockBrassRing = new THREE.Mesh(
    new THREE.TorusGeometry(clockRadius - 0.06, 0.032, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0xe6bb68, roughness: 0.2, metalness: 0.94 })
  );
  clockBrassRing.position.z = 0.04;

  const clockDial = new THREE.Mesh(
    new THREE.CircleGeometry(clockRadius - 0.05, 64),
    new THREE.MeshStandardMaterial({
      map: createClockFaceTexture(),
      roughness: 0.65,
      emissive: 0xffe0a8,
      emissiveIntensity: 0.06
    })
  );
  clockDial.position.z = 0.01;
  clockGroup.add(clockBezel, clockBrassRing, clockDial);

  const handMat = new THREE.MeshStandardMaterial({ color: 0x1b130d, roughness: 0.35, metalness: 0.5 });
  const secHandMat = new THREE.MeshStandardMaterial({ color: 0x992020, roughness: 0.35, metalness: 0.4 });

  const hourPivot = new THREE.Group();
  hourPivot.position.z = 0.045;
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.46, 0.015), handMat);
  hourHand.position.y = 0.19;
  hourPivot.add(hourHand);

  const minPivot = new THREE.Group();
  minPivot.position.z = 0.06;
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.68, 0.015), handMat);
  minHand.position.y = 0.29;
  minPivot.add(minHand);

  const secPivot = new THREE.Group();
  secPivot.position.z = 0.075;
  const secHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.78, 0.01), secHandMat);
  secHand.position.y = 0.31;
  secPivot.add(secHand);

  const centerCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.048, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe6bb68, roughness: 0.2, metalness: 0.92 })
  );
  centerCap.position.z = 0.08;
  clockGroup.add(hourPivot, minPivot, secPivot, centerCap);

  // 2026 Warm-Gold Decorative Neon Tube Sign on the study wall (right side below the wall clock)
  const neon2026 = createNeon2026Sign();
  neon2026.group.position.set(2.74, 1.12, -4.22);
  deskGroup.add(neon2026.group);

  // Glazed Burgundy Ceramic Mug + Gold Rim + Walnut Coaster
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-2.55, -0.62, -0.82);
  mugGroup.rotation.y = 0.62;
  mugGroup.scale.setScalar(1.72);
  deskGroup.add(mugGroup);

  const mugShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.05), contactShadowMat);
  mugShadow.rotation.x = -Math.PI / 2;
  mugShadow.position.y = 0.002;
  mugGroup.add(mugShadow);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.35, 0.032, 32),
    new THREE.MeshStandardMaterial({ color: 0x26140b, roughness: 0.38, metalness: 0.12 })
  );
  coaster.position.y = 0.016;
  mugGroup.add(coaster);

  const mugMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b141a,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12
  });
  const mugGoldRimMat = new THREE.MeshStandardMaterial({
    color: 0xe2b862,
    roughness: 0.2,
    metalness: 0.92
  });

  const mugProfile = [
    new THREE.Vector2(0.0, 0.032),
    new THREE.Vector2(0.24, 0.032),
    new THREE.Vector2(0.265, 0.08),
    new THREE.Vector2(0.285, 0.36),
    new THREE.Vector2(0.288, 0.57),
    new THREE.Vector2(0.268, 0.585),
    new THREE.Vector2(0.258, 0.54)
  ];
  const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugProfile, 36), mugMat);
  mugBody.castShadow = true;
  mugBody.receiveShadow = true;
  const mugLip = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.012, 12, 36), mugGoldRimMat);
  mugLip.rotation.x = Math.PI / 2;
  mugLip.position.y = 0.582;

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.034, 14, 28), mugMat);
  mugHandle.position.set(0.28, 0.31, 0);
  const cocoaTop = new THREE.Mesh(
    new THREE.CircleGeometry(0.26, 24),
    new THREE.MeshStandardMaterial({ color: 0x2e150a, roughness: 0.14 })
  );
  cocoaTop.rotation.x = -Math.PI / 2;
  cocoaTop.position.y = 0.545;
  mugGroup.add(mugBody, mugLip, mugHandle, cocoaTop);

  const marshMat = new THREE.MeshStandardMaterial({ color: 0xebe0d0, roughness: 0.85 });
  const marshGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.042, 12);
  [[-0.08, 0.04], [0.06, -0.06], [0.02, 0.09], [-0.09, -0.08]].forEach(([mx, mz], idx) => {
    const m = new THREE.Mesh(marshGeo, marshMat);
    m.position.set(mx, 0.556, mz);
    m.rotation.set(idx * 0.2, idx * 0.7, idx * 0.15);
    mugGroup.add(m);
  });

  const steamSprites = [];
  for (let i = 0; i < 4; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: smokeTex,
        transparent: true,
        opacity: 0.26,
        depthWrite: false
      })
    );
    sp.position.set(0, 0.68 + i * 0.24, 0);
    sp.scale.set(0.36, 0.36, 1);
    mugGroup.add(sp);
    steamSprites.push(sp);
  }

  // Leather-Bound Hardcover Books with Rounded Spines & Gold Foil
  const booksGroup = new THREE.Group();
  booksGroup.position.set(2.72, -0.62, -1.05);
  booksGroup.rotation.y = -0.38;
  booksGroup.scale.setScalar(1.7);
  deskGroup.add(booksGroup);

  const booksShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.45), contactShadowMat);
  booksShadow.rotation.x = -Math.PI / 2;
  booksShadow.position.y = 0.002;
  booksGroup.add(booksShadow);

  const leatherSpecs = [
    ["#142e23", "#091711"],
    ["#4a1419", "#24080a"],
    ["#182238", "#0b111e"]
  ];
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xd8ccb4, roughness: 0.88 });
  const spineGoldMat = new THREE.MeshStandardMaterial({ color: 0xdcb35c, roughness: 0.22, metalness: 0.94 });

  leatherSpecs.forEach(([baseHex, grainHex], idx) => {
    const bw = 1.18 - idx * 0.08;
    const bh = 0.175;
    const bd = 0.84 - idx * 0.05;
    const by = bh * 0.5 + idx * (bh + 0.004);
    const rotY = (idx - 1) * 0.13;

    const bookWrap = new THREE.Group();
    bookWrap.position.set(idx * 0.035, by, idx * 0.02);
    bookWrap.rotation.y = rotY;

    const leatherMat = new THREE.MeshStandardMaterial({
      map: createLeatherTexture(baseHex, grainHex),
      roughness: 0.52,
      metalness: 0.08
    });

    const topBoard = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.022, bd), leatherMat);
    topBoard.position.y = bh * 0.5 - 0.011;
    const botBoard = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.022, bd), leatherMat);
    botBoard.position.y = -bh * 0.5 + 0.011;

    const pages = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.04, bh - 0.044, bd - 0.045), pageMat);
    pages.position.z = -0.01;

    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(bh * 0.5, bh * 0.5, bw, 16, 1, false, 0, Math.PI),
      leatherMat
    );
    spine.rotation.z = Math.PI / 2;
    spine.position.z = bd * 0.5 - 0.02;

    for (const sx of [-0.36, -0.14, 0.14, 0.36]) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(bh * 0.505, 0.009, 8, 16, Math.PI),
        spineGoldMat
      );
      rib.rotation.y = Math.PI / 2;
      rib.position.set(sx, 0, bd * 0.5 - 0.02);
      bookWrap.add(rib);
    }

    bookWrap.add(topBoard, botBoard, pages, spine);
    booksGroup.add(bookWrap);
  });

  // Warm vintage desk lamp pool light (subtler so ROG SpotLight & real shadows stand out dramatically!)
  const deskLampLight = new THREE.PointLight(0xffb45c, 1.05, 11.0, 1.6);
  deskLampLight.position.set(-2.8, 2.9, -0.7);
  deskGroup.add(deskLampLight);

  // Dramatic shadow-casting diagonal SpotLight shining from upper-left onto tree, desk & back wall!
  const diagSpot = new THREE.SpotLight(0xff6b9d, 64.0, 22.0, Math.PI * 0.22, 0.46, 1.12);
  diagSpot.position.set(-5.0, 4.75, 2.15);
  diagSpot.target.position.set(0.4, 1.05, -1.7);
  diagSpot.castShadow = true;
  diagSpot.shadow.mapSize.set(2048, 2048);
  diagSpot.shadow.camera.near = 1.5;
  diagSpot.shadow.camera.far = 18.0;
  diagSpot.shadow.bias = -0.0005;
  diagSpot.shadow.radius = 4;
  deskGroup.add(diagSpot, diagSpot.target);

  // Tighter, more dramatic Volumetric Spotlight Beam Cone (true theatrical spotlight look!)
  const beamOrigin = new THREE.Vector3(-5.0, 4.85, 1.05);
  const beamTarget = new THREE.Vector3(0.25, 0.65, -0.85);
  const beamVec = new THREE.Vector3().subVectors(beamTarget, beamOrigin);
  const beamLen = beamVec.length() * 1.26;

  const beamGeo = new THREE.ConeGeometry(2.25, beamLen, 48, 1, true);
  // Shift cone so apex is at origin (0,0,0) and cone opens along -Y
  beamGeo.translate(0, -beamLen * 0.5, 0);

  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(0xff6b9d) },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vViewW;
      void main() {
        float along = smoothstep(0.0, 0.68, vUv.y) * smoothstep(1.0, 0.9, vUv.y);
        float ndv = abs(dot(normalize(vNormalW), normalize(vViewW)));
        float edge = pow(ndv, 1.35);
        float core = pow(ndv, 3.2) * 0.65;
        float ray = 0.9 + 0.1 * sin(vUv.x * 25.13 + uTime * 0.45);
        float alpha = along * (edge * 0.20 + core * 0.14) * ray;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });

  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.copy(beamOrigin);
  const downAxis = new THREE.Vector3(0, -1, 0);
  beamMesh.quaternion.setFromUnitVectors(downAxis, beamVec.clone().normalize());
  beamMesh.renderOrder = 6;
  deskGroup.add(beamMesh);

  // Luminous dust motes drifting inside the tighter spotlight cone (tinted by RGB/Warm beam!)
  const dustCount = 56;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeed = new Float32Array(dustCount);
  const beamDir = beamVec.clone().normalize();
  for (let i = 0; i < dustCount; i++) {
    const t = 0.12 + Math.random() * 0.82;
    const spread = t * 1.45;
    const p = beamOrigin.clone().addScaledVector(beamDir, t * beamLen * 0.78);
    dustPos[i * 3] = p.x + (Math.random() - 0.5) * spread;
    dustPos[i * 3 + 1] = p.y + (Math.random() - 0.5) * spread * 0.7;
    dustPos[i * 3 + 2] = p.z + (Math.random() - 0.5) * spread * 0.6;
    dustSeed[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.054,
    map: createBokehTexture("rgba(255,255,255,0.95)", "rgba(255,255,255,0.35)"),
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  dustPoints.renderOrder = 6;
  deskGroup.add(dustPoints);

  // ROG RGB Aura smooth color-cycling mode (default: true; toggleable to classic warm spotlight)
  let rgbMode = true;
  const liveSpotColor = new THREE.Color(0xffd494);
  const warmSpotColor = new THREE.Color(0xffd494);

  // Set warm study-desk lighting & glass reflection color temperature
  if (refs) {
    refs.rimLight.color.setHex(0xffc680);
    refs.rimLight.intensity = 1.1;
    refs.keyLight.color.setHex(0xffe4b8);
    refs.keyLight.intensity = 1.5;
    refs.glassUniforms.uRimColor.value.setHex(0xf7e6cc);
    refs.glassUniforms.uWarmSpec.value.setHex(0xffe2b0);
  }

  function update(dt, elapsed) {
    // Live real-time wall clock hands
    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + secs / 60;
    const hrs = (now.getHours() % 12) + mins / 60;
    secPivot.rotation.z = -(secs / 60) * Math.PI * 2;
    minPivot.rotation.z = -(mins / 60) * Math.PI * 2;
    hourPivot.rotation.z = -(hrs / 12) * Math.PI * 2;

    // Subtle warm-white LED neon breathing glow
    const pulse = 1.0 + 0.03 * Math.sin(elapsed * 2.2);
    neon2026.neonMat.emissiveIntensity = 3.1 * pulse;
    neon2026.neonWallLight.intensity = 0.95 * pulse;

    // ROG RGB Aura smooth color-cycling spotlight vs warm spotlight
    if (rgbMode) {
      const hue = (elapsed * 0.085) % 1.0;
      liveSpotColor.setHSL(hue, 0.92, 0.58);
    } else {
      liveSpotColor.copy(warmSpotColor);
    }
    diagSpot.color.copy(liveSpotColor);
    beamMat.uniforms.uColor.value.copy(liveSpotColor);
    dustMat.color.copy(liveSpotColor);
    if (refs && refs.glassUniforms) {
      // Drive strong, unmistakable live ROG RGB reflection & rim color directly onto the glass bell jar!
      refs.glassUniforms.uSpotColor.value.copy(liveSpotColor);
      refs.glassUniforms.uSpotStrength.value = rgbMode ? 1.0 : 0.48;
      refs.glassUniforms.uRimColor.value.lerpColors(warmSpotColor, liveSpotColor, rgbMode ? 0.52 : 0.0);
    }

    // Volumetric light beam shimmer & gently drifting dust motes
    beamMat.uniforms.uTime.value = elapsed;
    const dAttr = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] += Math.sin(elapsed * 0.45 + dustSeed[i]) * 0.018 * dt;
      dustPos[i * 3 + 1] += Math.cos(elapsed * 0.35 + dustSeed[i]) * 0.014 * dt;
    }
    dAttr.needsUpdate = true;

    // Gentle rising steam from hot cocoa mug
    steamSprites.forEach((sp, i) => {
      const cycle = (elapsed * 0.28 + i * 0.25) % 1.0;
      sp.position.y = 0.66 + cycle * 0.78;
      sp.position.x = Math.sin(elapsed * 1.3 + i * 2.0) * 0.055;
      const s = 0.28 + cycle * 0.36;
      sp.scale.set(s, s, 1);
      sp.material.opacity = Math.sin(cycle * Math.PI) * 0.3;
    });
  }

  function toggleRgbLight() {
    rgbMode = !rgbMode;
    return rgbMode;
  }

  return { update, toggleRgbLight };
}
