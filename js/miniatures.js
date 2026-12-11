import * as THREE from "three";

// ============================================================
// 1. Tree Close-Up Micro-Ornaments (from user's macro photos!)
//    - Metallic dark-silver / gunmetal 8-point mirror stars
//    - Glossy antique-gold & pearl-white ribbed bauble spheres
// ============================================================
export function createTreeDetailOrnaments(coneHeight, coneBaseR) {
  const group = new THREE.Group();

  // Faceted 8-point star geometry (reusable for metallic mirror stars)
  const starShape = new THREE.Shape();
  for (let i = 0; i < 16; i++) {
    const isOuter = i % 2 === 0;
    const isCardinal = i % 4 === 0;
    const r = isOuter ? (isCardinal ? 0.14 : 0.095) : 0.025;
    const a = (i / 16) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();

  const mirrorStarGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.005,
    bevelSegments: 2
  });
  mirrorStarGeo.center();

  // Dark metallic gunmetal/silver mirror stars (seen in user's close-up photos!)
  const gunmetalStarMat = new THREE.MeshStandardMaterial({
    color: 0x6f7480,
    roughness: 0.14,
    metalness: 0.96
  });

  const mirrorStarCount = 18;
  for (let i = 0; i < mirrorStarCount; i++) {
    const v = 0.24 + ((i + 0.5) / mirrorStarCount) * 0.72;
    const deg = i * 137.5 + 35;
    const rad = (deg * Math.PI) / 180;
    // Avoid covering MERRY CHRISTMAS on front
    if (v > 0.26 && v < 0.44 && Math.cos(rad) > 0.72) continue;

    const r = (0.018 + v * coneBaseR) * 1.03;
    const y = 0.18 + (1 - v) * coneHeight;
    const star = new THREE.Mesh(mirrorStarGeo, gunmetalStarMat);
    const sc = 0.65 + (i % 4) * 0.14;
    star.scale.setScalar(sc);
    star.position.set(Math.sin(rad) * r, y, Math.cos(rad) * r);
    star.lookAt(Math.sin(rad) * (r + 2), y + 0.4, Math.cos(rad) * (r + 2));
    group.add(star);
  }

  // Glossy antique-gold, pearl-white & champagne-silver bauble spheres
  const baubleGeo = new THREE.SphereGeometry(0.036, 16, 16);
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xf4ebe2,
    roughness: 0.24,
    metalness: 0.25,
    emissive: 0x3b3228,
    emissiveIntensity: 0.25
  });
  const goldBallMat = new THREE.MeshStandardMaterial({
    color: 0xd9a84e,
    roughness: 0.12,
    metalness: 0.95
  });
  const silverBallMat = new THREE.MeshStandardMaterial({
    color: 0xdbe2ec,
    roughness: 0.15,
    metalness: 0.92
  });

  const mats = [pearlMat, goldBallMat, silverBallMat];
  const baubleCount = 64;
  for (let i = 0; i < baubleCount; i++) {
    const v = 0.16 + Math.pow((i + 0.5) / baubleCount, 0.72) * 0.81;
    const rad = i * 2.39996 + 0.7;
    if (v > 0.26 && v < 0.44 && Math.cos(rad) > 0.72) continue;

    const r = (0.018 + v * coneBaseR) * 1.025;
    const y = 0.18 + (1 - v) * coneHeight;
    const ball = new THREE.Mesh(baubleGeo, mats[i % mats.length]);
    const sc = 0.68 + (i % 5) * 0.14;
    ball.scale.setScalar(sc);
    ball.position.set(Math.sin(rad) * r, y, Math.cos(rad) * r);
    group.add(ball);
  }

  return group;
}

// ============================================================
// 2. Cute 3D Snowman (雪人)
// ============================================================
export function createSnowman() {
  const group = new THREE.Group();

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.72,
    metalness: 0.03
  });
  const coalMat = new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.5 });
  const redFabricMat = new THREE.MeshStandardMaterial({ color: 0xc9252d, roughness: 0.65 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xee6c20, roughness: 0.55 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b2f1c, roughness: 0.85 });

  // Bottom, middle, head snowballs
  const bodyBot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), snowMat);
  bodyBot.position.y = 0.1;
  bodyBot.scale.set(1, 0.92, 1);
  group.add(bodyBot);

  const bodyMid = new THREE.Mesh(new THREE.SphereGeometry(0.086, 20, 16), snowMat);
  bodyMid.position.y = 0.245;
  group.add(bodyMid);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.064, 20, 16), snowMat);
  head.position.y = 0.365;
  group.add(head);

  // Cozy red scarf around neck + hanging tail
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.018, 12, 24), redFabricMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 0.312;
  group.add(scarfRing);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.085, 0.014), redFabricMat);
  scarfTail.position.set(0.042, 0.27, 0.052);
  scarfTail.rotation.z = 0.28;
  scarfTail.rotation.x = -0.22;
  group.add(scarfTail);

  // Carrot nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.062, 10), carrotMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.365, 0.082);
  group.add(nose);

  // Coal eyes
  const eyeGeo = new THREE.SphereGeometry(0.0085, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, coalMat);
  eyeL.position.set(-0.023, 0.384, 0.056);
  const eyeR = new THREE.Mesh(eyeGeo, coalMat);
  eyeR.position.set(0.023, 0.384, 0.056);
  group.add(eyeL, eyeR);

  // Coal buttons
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(eyeGeo, coalMat);
    btn.position.set(0, 0.21 + i * 0.032, 0.084 - Math.abs(i - 1) * 0.006);
    group.add(btn);
  }

  // Cute top hat with red ribbon band (slightly jauntily tilted!)
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0, 0.422, 0);
  hatGroup.rotation.z = -0.14;

  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.01, 20), coalMat);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.045, 0.072, 20), coalMat);
  hatCrown.position.y = 0.038;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0475, 0.0465, 0.016, 20), redFabricMat);
  hatBand.position.y = 0.016;
  hatGroup.add(hatBrim, hatCrown, hatBand);
  group.add(hatGroup);

  // Little twig arms
  const armGeo = new THREE.CylinderGeometry(0.0055, 0.007, 0.12, 6);
  const armL = new THREE.Mesh(armGeo, woodMat);
  armL.position.set(-0.11, 0.265, 0);
  armL.rotation.z = 1.05;
  const armR = new THREE.Mesh(armGeo, woodMat);
  armR.position.set(0.11, 0.275, 0);
  armR.rotation.z = -1.15;
  group.add(armL, armR);

  return group;
}

// ============================================================
// 3. Cozy Snow-Covered Wooden Log Cabin (溫馨小木屋)
// ============================================================
export function createWoodenCabin() {
  const group = new THREE.Group();

  const timberMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e26,
    roughness: 0.78,
    metalness: 0.05
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f12,
    roughness: 0.82
  });
  const snowRoofMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.74
  });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0b8,
    emissive: 0xffb744,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x6e6a68,
    roughness: 0.9
  });

  // Main cabin body
  const walls = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.2, 0.23), timberMat);
  walls.position.y = 0.1;
  group.add(walls);

  // Horizontal log accent strips on corners for handcrafted wooden cabin charm
  const logGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8);
  logGeo.rotateZ(Math.PI / 2);
  for (let row = 0; row < 4; row++) {
    const ly = 0.035 + row * 0.044;
    const frontLog = new THREE.Mesh(logGeo, darkWoodMat);
    frontLog.position.set(0, ly, 0.112);
    const backLog = new THREE.Mesh(logGeo, darkWoodMat);
    backLog.position.set(0, ly, -0.112);
    group.add(frontLog, backLog);
  }

  // Pitched roof (triangular prism via 4-sided cone/cylinder)
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.18, 0);
  roofShape.lineTo(0, 0.155);
  roofShape.lineTo(0.18, 0);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 0.29,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2
  });
  roofGeo.center();

  const roofBase = new THREE.Mesh(roofGeo, darkWoodMat);
  roofBase.position.y = 0.268;
  group.add(roofBase);

  // Thick snowy blanket layer on top of roof
  const snowRoof = new THREE.Mesh(roofGeo, snowRoofMat);
  snowRoof.position.y = 0.284;
  snowRoof.scale.set(1.03, 0.96, 1.03);
  group.add(snowRoof);

  // Stone chimney
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.12, 0.052), stoneMat);
  chimney.position.set(0.08, 0.33, -0.04);
  group.add(chimney);

  // Little snow cap on chimney rim
  const chimneySnow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.06), snowRoofMat);
  chimneySnow.position.set(0.08, 0.392, -0.04);
  group.add(chimneySnow);

  // Wooden arched door on front
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.11, 0.014), darkWoodMat);
  door.position.set(-0.045, 0.058, 0.116);
  group.add(door);

  // Glowing golden warm windows (front + two sides!)
  const winFront = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.062), warmWindowMat);
  winFront.position.set(0.062, 0.11, 0.118);
  group.add(winFront);

  // Window mullion crossbars
  const barH = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.007, 0.008), darkWoodMat);
  barH.position.set(0.062, 0.11, 0.12);
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.068, 0.008), darkWoodMat);
  barV.position.set(0.062, 0.11, 0.12);
  group.add(barH, barV);

  const winSideL = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.062), warmWindowMat);
  winSideL.rotation.y = -Math.PI / 2;
  winSideL.position.set(-0.137, 0.11, 0);
  const winSideR = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.062), warmWindowMat);
  winSideR.rotation.y = Math.PI / 2;
  winSideR.position.set(0.137, 0.11, 0);
  group.add(winSideL, winSideR);

  // Warm attic gable window
  const winAttic = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), warmWindowMat);
  winAttic.position.set(0, 0.235, 0.152);
  group.add(winAttic);

  // Subtle cozy warm point light spilling from the cabin onto the snow
  const cabinLight = new THREE.PointLight(0xffb44c, 0.65, 1.1, 2.0);
  cabinLight.position.set(0.06, 0.14, 0.22);
  group.add(cabinLight);

  return group;
}

// ============================================================
// 4. Flying Santa Claus & Rudolph Reindeer Sleigh (空中聖誕老公公)
// ============================================================
export function createFlyingSantaSleigh() {
  const orbitRig = new THREE.Group();
  const sleighGroup = new THREE.Group();
  orbitRig.add(sleighGroup);

  const redMat = new THREE.MeshStandardMaterial({ color: 0xc81e28, roughness: 0.42, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf0c464,
    roughness: 0.22,
    metalness: 0.9,
    emissive: 0x5c3c08,
    emissiveIntensity: 0.25
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd2b3, roughness: 0.6 });
  const deerMat = new THREE.MeshStandardMaterial({ color: 0x8a5632, roughness: 0.72 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x472c18, roughness: 0.8 });
  const rudolphNoseMat = new THREE.MeshStandardMaterial({
    color: 0xff3b30,
    emissive: 0xff2211,
    emissiveIntensity: 2.6
  });
  const sackMat = new THREE.MeshStandardMaterial({ color: 0x8f5b2c, roughness: 0.85 });

  // Larger, clearly visible Santa & Rudolph sleigh orbiting inside the bell jar
  sleighGroup.scale.setScalar(1.32);

  // --- SLEIGH (facing +Z) ---
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.22), redMat);
  sleighBody.position.set(0, 0.055, -0.05);
  sleighGroup.add(sleighBody);

  const sleighBack = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.075, 0.025), redMat);
  sleighBack.position.set(0, 0.115, -0.155);
  sleighBack.rotation.x = -0.25;
  sleighGroup.add(sleighBack);

  // Gold curved runners (left & right)
  for (const side of [-1, 1]) {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.29), goldMat);
    runner.position.set(side * 0.062, 0.008, -0.03);
    sleighGroup.add(runner);

    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 8, 16, Math.PI), goldMat);
    curl.rotation.y = Math.PI / 2;
    curl.position.set(side * 0.062, 0.034, 0.115);
    sleighGroup.add(curl);
  }

  // Gift sack behind Santa
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), sackMat);
  sack.scale.set(0.9, 1.1, 0.9);
  sack.position.set(0, 0.125, -0.105);
  sleighGroup.add(sack);

  // --- SANTA CLAUS ---
  const santaTorso = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.11, 12), redMat);
  santaTorso.position.set(0, 0.13, -0.01);
  sleighGroup.add(santaTorso);

  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 14), skinMat);
  santaHead.position.set(0, 0.205, -0.005);
  sleighGroup.add(santaHead);

  // Fluffy white beard
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.05, 10), whiteTrimMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 0.182, 0.022);
  sleighGroup.add(beard);

  // Santa hat + white pom-pom
  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 8, 16), whiteTrimMat);
  hatBrim.rotation.x = Math.PI / 2;
  hatBrim.position.set(0, 0.228, -0.005);
  sleighGroup.add(hatBrim);

  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.072, 10), redMat);
  hatCone.position.set(0, 0.262, -0.018);
  hatCone.rotation.x = -0.35;
  sleighGroup.add(hatCone);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), whiteTrimMat);
  pom.position.set(0, 0.292, -0.035);
  sleighGroup.add(pom);

  // --- RUDOLPH REINDEER (in front of sleigh at +Z) ---
  const deerGroup = new THREE.Group();
  deerGroup.position.set(0, 0.06, 0.27);
  sleighGroup.add(deerGroup);

  const deerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.085, 8, 12), deerMat);
  deerBody.rotation.x = Math.PI / 2;
  deerGroup.add(deerBody);

  const deerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.065, 8), deerMat);
  deerNeck.position.set(0, 0.045, 0.05);
  deerNeck.rotation.x = 0.45;
  deerGroup.add(deerNeck);

  const deerHead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), deerMat);
  deerHead.scale.set(0.85, 0.9, 1.25);
  deerHead.position.set(0, 0.078, 0.076);
  deerGroup.add(deerHead);

  // Glowing Red Rudolph Nose!
  const rudolphNose = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), rudolphNoseMat);
  rudolphNose.position.set(0, 0.076, 0.112);
  deerGroup.add(rudolphNose);

  // Antlers
  for (const side of [-1, 1]) {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0045, 0.058, 6), antlerMat);
    antler.position.set(side * 0.02, 0.115, 0.068);
    antler.rotation.z = -side * 0.42;
    antler.rotation.x = -0.2;
    deerGroup.add(antler);
  }

  // Galloping legs
  const legGeo = new THREE.CylinderGeometry(0.006, 0.005, 0.065, 6);
  const legs = [];
  const legOffsets = [
    [-0.022, -0.038, 0.045],
    [0.022, -0.038, 0.045],
    [-0.022, -0.038, -0.045],
    [0.022, -0.038, -0.045]
  ];
  legOffsets.forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, deerMat);
    leg.position.set(lx, ly, lz);
    deerGroup.add(leg);
    legs.push(leg);
  });

  // Golden reins connecting sleigh to reindeer
  for (const side of [-1, 1]) {
    const rein = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.24, 6), goldMat);
    rein.rotation.x = Math.PI / 2;
    rein.position.set(side * 0.038, 0.095, 0.14);
    sleighGroup.add(rein);
  }

  // Soft golden stardust trail behind the sleigh
  const trailCount = 26;
  const trailPos = new Float32Array(trailCount * 3);
  for (let i = 0; i < trailCount; i++) {
    const t = i / trailCount;
    trailPos[i * 3] = (Math.random() - 0.5) * 0.09 * (0.4 + t);
    trailPos[i * 3 + 1] = 0.05 + (Math.random() - 0.5) * 0.08 * (0.4 + t);
    trailPos[i * 3 + 2] = -0.18 - t * 0.55;
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  const trailMat = new THREE.PointsMaterial({
    color: 0xffe49c,
    size: 0.032,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const stardust = new THREE.Points(trailGeo, trailMat);
  sleighGroup.add(stardust);

  // Orbit animation helper (called each frame)
  let orbitAngle = 0.4;
  function update(dt, elapsed, springTension) {
    const speed = 0.42 + springTension * 0.65;
    orbitAngle += speed * dt;

    const orbitR = 0.82;
    const baseHeight = 2.02;
    const bob = Math.sin(elapsed * 2.4) * 0.08;

    const x = Math.cos(orbitAngle) * orbitR;
    const z = Math.sin(orbitAngle) * orbitR;
    const y = baseHeight + bob;

    sleighGroup.position.set(x, y, z);

    // Face tangent direction along the circular flight path
    const nextX = Math.cos(orbitAngle + 0.08) * orbitR;
    const nextZ = Math.sin(orbitAngle + 0.08) * orbitR;
    const nextY = baseHeight + Math.sin((elapsed + 0.08) * 2.4) * 0.09;
    sleighGroup.lookAt(nextX, nextY, nextZ);
    // Slight banking tilt inward into the turn!
    sleighGroup.rotateZ(0.18);

    // Cute galloping leg motion on Rudolph
    const gallop = Math.sin(elapsed * 11.0) * 0.55;
    legs[0].rotation.x = gallop;
    legs[1].rotation.x = gallop * 0.85;
    legs[2].rotation.x = -gallop;
    legs[3].rotation.x = -gallop * 0.85;
  }

  return { group: orbitRig, update };
}
