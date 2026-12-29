import * as THREE from 'three';
import type { VehicleId } from '../data/fleetData';

export interface BuiltVehicle {
  id: VehicleId;
  group: THREE.Group;
  wheels: THREE.Object3D[];
  baseY: number;
  length: number;
}

function makePlateTexture(textTop: string, textBot?: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F2B81E';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#181818';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, c.width - 12, c.height - 12);

  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (textBot) {
    ctx.font = 'bold 48px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(textTop, 266, 40);
    ctx.font = 'bold 54px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(textBot, 266, 92);
  } else {
    ctx.font = 'bold 60px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(textTop, 276, 66);
  }

  ctx.fillStyle = '#0B3E8E';
  ctx.fillRect(10, 10, 38, 108);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('IND', 29, 98);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeLiveryTexture(
  title: string,
  subtitle: string,
  bgHex: string | null,
  titleHex: string,
  subHex: string,
  stripeHex?: string
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 220;
  const ctx = c.getContext('2d')!;
  if (bgHex) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, c.width, c.height);
  } else {
    ctx.clearRect(0, 0, c.width, c.height);
  }

  if (stripeHex) {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(0, c.height - 26, c.width, 16);
  }

  ctx.fillStyle = titleHex;
  ctx.font = '800 108px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, c.width / 2, 90);

  if (subtitle) {
    ctx.fillStyle = subHex;
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(subtitle.toUpperCase(), c.width / 2, 164);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMaterials() {
  return {
    pearlWhite: new THREE.MeshPhysicalMaterial({
      color: '#F3F2EE',
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    }),
    coachWhite: new THREE.MeshPhysicalMaterial({
      color: '#F6F6F3',
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    }),
    glossBlack: new THREE.MeshPhysicalMaterial({
      color: '#0E1216',
      roughness: 0.18,
      metalness: 0.28,
      clearcoat: 0.85,
    }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: '#191C20',
      roughness: 0.8,
      metalness: 0.08,
    }),
    seamLine: new THREE.MeshStandardMaterial({
      color: '#B8B6AF',
      roughness: 0.65,
      metalness: 0.1,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: '#141618',
      roughness: 0.9,
      metalness: 0.02,
    }),
    alloy: new THREE.MeshStandardMaterial({
      color: '#D2D7DC',
      roughness: 0.18,
      metalness: 0.92,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: '#EAEEF2',
      roughness: 0.07,
      metalness: 1.0,
    }),
    glassDark: new THREE.MeshPhysicalMaterial({
      color: '#0C1A24',
      roughness: 0.04,
      metalness: 0.55,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.6,
    }),
    glassWind: new THREE.MeshPhysicalMaterial({
      color: '#102430',
      roughness: 0.03,
      metalness: 0.45,
      clearcoat: 1.0,
      envMapIntensity: 1.7,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: '#FFF6DE',
      emissive: '#FFD990',
      emissiveIntensity: 3.0,
      roughness: 0.06,
    }),
    amberDRL: new THREE.MeshStandardMaterial({
      color: '#FFA834',
      emissive: '#F58A14',
      emissiveIntensity: 2.2,
      roughness: 0.12,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: '#B91C1C',
      emissive: '#EF4444',
      emissiveIntensity: 2.4,
      roughness: 0.14,
    }),
    navyStripe: new THREE.MeshPhysicalMaterial({
      color: '#0B2D4F',
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 0.85,
    }),
    amberStripe: new THREE.MeshPhysicalMaterial({
      color: '#D98C16',
      roughness: 0.22,
      metalness: 0.22,
      clearcoat: 0.85,
    }),
    curtainBlue: new THREE.MeshStandardMaterial({
      color: '#254C78',
      roughness: 0.85,
    }),
  };
}

/** Add smooth semicircular wheel-arch arc points (from right to left along bottom edge) */
function wheelArchPoints(cx: number, r: number, centerY: number, segs = 12): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI; // 0 (right/+X) -> PI (left/-X)
    pts.push([cx + Math.cos(a) * r, centerY + Math.sin(a) * r]);
  }
  return pts;
}

/**
 * Extrudes a clean automotive side profile along Z, centered at Z=0,
 * returning the mesh AND exact outer half-width `halfZ = depth/2 + bevelThickness`.
 * That guarantees side glass, stripes, and decals NEVER get buried inside the bevel!
 */
function extrudedBodyWithArches(
  pointsXY: Array<[number, number]>,
  depthZ: number,
  mat: THREE.Material,
  bevelThickness = 0.06,
  bevelSize = 0.045,
  bevelSegs = 3
): { mesh: THREE.Mesh; halfZ: number } {
  const shape = new THREE.Shape();
  shape.moveTo(pointsXY[0][0], pointsXY[0][1]);
  for (let i = 1; i < pointsXY.length; i++) {
    shape.lineTo(pointsXY[i][0], pointsXY[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depthZ,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments: bevelSegs,
    curveSegments: 10,
  });
  geo.translate(0, 0, -depthZ / 2);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, halfZ: depthZ / 2 + bevelThickness };
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  rotZ = 0,
  rotY = 0
) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.rotation.set(0, rotY, rotZ);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function addWheel(
  radius: number,
  width: number,
  spokes: number,
  mats: ReturnType<typeof createMaterials>
): THREE.Group {
  const g = new THREE.Group();

  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 32);
  tireGeo.rotateX(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  g.add(tire);

  const drumGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width * 0.96, 24);
  drumGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(drumGeo, mats.matteBlack));

  for (const side of [-1, 1]) {
    const ringGeo = new THREE.TorusGeometry(radius * 0.59, radius * 0.055, 10, 28);
    const ring = new THREE.Mesh(ringGeo, mats.alloy);
    ring.position.z = side * (width * 0.45);
    g.add(ring);

    const hubGeo = new THREE.CylinderGeometry(radius * 0.19, radius * 0.16, 0.05, 16);
    hubGeo.rotateX(Math.PI / 2);
    const hub = new THREE.Mesh(hubGeo, mats.chrome);
    hub.position.z = side * (width * 0.47);
    g.add(hub);

    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const sp = new THREE.Mesh(
        new THREE.BoxGeometry(radius * 0.085, radius * 0.44, 0.032),
        mats.chrome
      );
      sp.position.set(
        Math.cos(a) * radius * 0.35,
        Math.sin(a) * radius * 0.35,
        side * (width * 0.45)
      );
      sp.rotation.z = a + Math.PI / 2;
      g.add(sp);
    }
  }
  return g;
}

function addWheelPair(
  group: THREE.Group,
  wheelsOut: THREE.Object3D[],
  x: number,
  halfTrackZ: number,
  radius: number,
  width: number,
  spokes: number,
  mats: ReturnType<typeof createMaterials>
) {
  // Add dark recessed inner fender liner across the arch so no light leaks inside
  const liner = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 2.15, radius * 1.15, halfTrackZ * 1.85),
    mats.matteBlack
  );
  liner.position.set(x, radius * 1.02, 0);
  group.add(liner);

  for (const side of [-1, 1]) {
    const w = buildWheelWithMat(radius, width, spokes, mats);
    w.position.set(x, radius, side * halfTrackZ);
    group.add(w);
    wheelsOut.push(w);
  }
}

function buildWheelWithMat(
  radius: number,
  width: number,
  spokes: number,
  mats: ReturnType<typeof createMaterials>
) {
  return addWheel(radius, width, spokes, mats);
}

function addPlaneDecal(
  parent: THREE.Object3D,
  w: number,
  h: number,
  x: number,
  y: number,
  z: number,
  tex: THREE.CanvasTexture,
  rotY = 0,
  transparent = false
) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  parent.add(mesh);
  return mesh;
}

// ==============================================================================
// 1. TOYOTA INNOVA CRYSTA (Front = +X, Length ≈ 4.76m, real wheel-arch cutouts!)
// ==============================================================================
function buildInnova(mats: ReturnType<typeof createMaterials>): BuiltVehicle {
  const g = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const r = 0.36;
  const fX = 1.42;
  const rX = -1.34;
  const archR = r + 0.08;

  const profile: Array<[number, number]> = [
    [-2.28, 0.36],
    [-2.36, 0.92],
    [-2.22, 1.50],
    [-1.92, 1.72],
    [-0.78, 1.78],
    [ 0.48, 1.71],
    [ 1.24, 1.12],
    [ 2.12, 0.98],
    [ 2.35, 0.82],
    [ 2.37, 0.52],
    [ 2.26, 0.35],
    ...wheelArchPoints(fX, archR, r - 0.02, 10),
    ...wheelArchPoints(rX, archR, r - 0.02, 10),
  ];
  const { mesh: body, halfZ } = extrudedBodyWithArches(profile, 1.66, mats.pearlWhite, 0.06, 0.04, 3);
  g.add(body);
  const sideW = halfZ * 2; // exact outer face width = 1.78m

  // Continuous dark panoramic side glass proud of body!
  const winProf: Array<[number, number]> = [
    [-2.00, 1.15],
    [-1.80, 1.60],
    [ 0.40, 1.60],
    [ 0.96, 1.14],
  ];
  const { mesh: glassMesh } = extrudedBodyWithArches(winProf, sideW - 0.01, mats.glassDark, 0.02, 0.015, 2);
  g.add(glassMesh);
  // Crisp black pillars & chrome beltline strip proud of glass
  for (const px of [-1.05, -0.14]) {
    addBox(g, 0.11, 0.48, sideW + 0.036, px, 1.38, 0, mats.glossBlack);
  }
  addBox(g, 3.04, 0.034, sideW + 0.04, -0.50, 1.14, 0, mats.chrome);
  // Roof rails
  for (const sz of [-0.60, 0.60]) {
    addBox(g, 2.30, 0.055, 0.055, -0.62, 1.86, sz, mats.chrome);
  }
  // Sloped windshield & rear glass proud of bevel
  addBox(g, 0.07, 0.90, 1.50, 0.92, 1.41, 0, mats.glassWind, 0.86);
  addBox(g, 0.07, 0.60, 1.42, -2.22, 1.42, 0, mats.glassDark, -0.40);
  // Dark rocker skirt
  addBox(g, 1.82, 0.08, sideW - 0.04, 0.04, 0.34, 0, mats.matteBlack);
  // Trapezoidal dark grille + chrome slats + badge
  addBox(g, 0.12, 0.36, 1.06, 2.41, 0.71, 0, mats.glossBlack);
  for (const gy of [0.62, 0.73, 0.84]) {
    addBox(g, 0.06, 0.035, 1.00, 2.46, gy, 0, mats.chrome);
  }
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 18), mats.chrome);
  badge.rotation.z = Math.PI / 2;
  badge.position.set(2.48, 0.82, 0);
  g.add(badge);
  // Dark smoked headlamp housings + bright LED projector cores!
  for (const sz of [-1, 1]) {
    addBox(g, 0.24, 0.17, 0.44, 2.35, 0.85, sz * 0.65, mats.glossBlack, 0, -sz * 0.24);
    addBox(g, 0.20, 0.10, 0.34, 2.39, 0.85, sz * 0.65, mats.headlight, 0, -sz * 0.24);
    addBox(g, 0.10, 0.11, 0.16, 2.40, 0.47, sz * 0.72, mats.glossBlack);
    addBox(g, 0.08, 0.07, 0.11, 2.43, 0.47, sz * 0.72, mats.amberDRL);
    // Wing mirrors & chrome handles
    addBox(g, 0.18, 0.13, 0.24, 0.78, 1.18, sz * (halfZ + 0.12), mats.pearlWhite);
    addBox(g, 0.16, 0.04, 0.04, 0.18, 0.98, sz * (halfZ + 0.02), mats.chrome);
    addBox(g, 0.16, 0.04, 0.04, -0.72, 0.98, sz * (halfZ + 0.02), mats.chrome);
    // Taillights
    addBox(g, 0.10, 0.16, 0.44, -2.38, 1.02, sz * 0.62, mats.glossBlack);
    addBox(g, 0.08, 0.11, 0.36, -2.41, 1.02, sz * 0.62, mats.taillight);
  }
  const plateTex = makePlateTexture('KA 51 MD 2014');
  addPlaneDecal(g, 0.48, 0.11, 2.49, 0.47, 0, plateTex, Math.PI / 2);
  addPlaneDecal(g, 0.48, 0.11, -2.44, 0.80, 0, plateTex, -Math.PI / 2);

  addWheelPair(g, wheels, fX, halfZ - 0.12, r, 0.24, 6, mats);
  addWheelPair(g, wheels, rX, halfZ - 0.12, r, 0.24, 6, mats);

  return { id: 'innova', group: g, wheels, baseY: 0, length: 4.8 };
}

// ==============================================================================
// 2. FORCE TEMPO TRAVELLER (High-roof group van, Length ≈ 5.5m)
// ==============================================================================
function buildTempo(mats: ReturnType<typeof createMaterials>): BuiltVehicle {
  const g = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const r = 0.40;
  const fX = 1.66;
  const rX = -1.66;
  const archR = r + 0.09;

  const profile: Array<[number, number]> = [
    [-2.70, 0.42],
    [-2.74, 2.48],
    [-2.50, 2.66],
    [ 1.26, 2.66],
    [ 1.66, 2.34],
    [ 2.16, 1.22],
    [ 2.66, 1.04],
    [ 2.74, 0.64],
    [ 2.64, 0.40],
    ...wheelArchPoints(fX, archR, r - 0.02, 10),
    ...wheelArchPoints(rX, archR, r - 0.02, 10),
  ];
  const { mesh: body, halfZ } = extrudedBodyWithArches(profile, 1.80, mats.coachWhite, 0.06, 0.04, 3);
  g.add(body);
  const sideW = halfZ * 2; // exact outer face = 1.92m

  // Proud dark panoramic side windows + mullions + blue curtains peeking subtly
  addBox(g, 3.88, 0.88, sideW + 0.035, -0.45, 1.82, 0, mats.glassDark);
  for (const mx of [-1.45, -0.45, 0.55]) {
    addBox(g, 0.09, 0.90, sideW + 0.05, mx, 1.82, 0, mats.glossBlack);
  }
  // Signature Sanchari Navy + Amber side waist stripes
  addBox(g, 5.16, 0.13, sideW + 0.03, -0.05, 1.08, 0, mats.navyStripe);
  addBox(g, 5.16, 0.05, sideW + 0.036, -0.05, 1.18, 0, mats.amberStripe);
  // Roof AC pod
  addBox(g, 2.25, 0.22, 1.16, -0.35, 2.76, 0, mats.pearlWhite);
  // Windshield & rear doors
  addBox(g, 0.08, 1.06, 1.66, 1.93, 1.82, 0, mats.glassWind, 0.42);
  addBox(g, 0.07, 0.72, 1.56, -2.77, 1.84, 0, mats.glassDark);
  addBox(g, 0.05, 1.96, 0.03, -2.78, 1.40, 0, mats.glossBlack);
  // Grille & dark smoked headlight pods
  addBox(g, 0.12, 0.36, 1.22, 2.75, 0.84, 0, mats.matteBlack);
  addBox(g, 0.06, 0.045, 1.16, 2.80, 0.88, 0, mats.chrome);
  for (const sz of [-1, 1]) {
    addBox(g, 0.18, 0.24, 0.36, 2.70, 0.86, sz * 0.72, mats.glossBlack);
    addBox(g, 0.14, 0.14, 0.26, 2.74, 0.86, sz * 0.72, mats.headlight);
    addBox(g, 0.08, 0.05, 0.26, 2.76, 0.69, sz * 0.72, mats.amberDRL);
    addBox(g, 0.12, 0.38, 0.14, 1.98, 1.60, sz * (halfZ + 0.12), mats.matteBlack);
    addBox(g, 0.08, 0.58, 0.18, -2.77, 1.16, sz * 0.80, mats.taillight);
  }
  const sideTex = makeLiveryTexture('SANCHARI', 'Traveller · 12–17 Seater', null, '#0B2239', '#0E63A6');
  addPlaneDecal(g, 2.30, 0.40, -0.35, 0.78, halfZ + 0.022, sideTex, 0, true);
  addPlaneDecal(g, 2.30, 0.40, -0.35, 0.78, -(halfZ + 0.022), sideTex, Math.PI, true);

  const plateTex = makePlateTexture('KA 51 TT 1417');
  addPlaneDecal(g, 0.50, 0.11, 2.83, 0.54, 0, plateTex, Math.PI / 2);
  addPlaneDecal(g, 0.50, 0.11, -2.81, 0.82, 0, plateTex, -Math.PI / 2);

  addWheelPair(g, wheels, fX, halfZ - 0.12, r, 0.26, 6, mats);
  addWheelPair(g, wheels, rX, halfZ - 0.12, r, 0.26, 6, mats);

  return { id: 'tempo', group: g, wheels, baseY: 0, length: 5.5 };
}

// ==============================================================================
// 3. BUS 1 — KA 51 AK 8473 (OWNED SANCHARI TOURIST COACH, Length ≈ 10.6m)
// ==============================================================================
function buildBus1(mats: ReturnType<typeof createMaterials>): BuiltVehicle {
  const g = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const r = 0.50;
  const fX = 2.95;
  const rX = -2.75;
  const archR = r + 0.11;

  const profile: Array<[number, number]> = [
    [-5.25, 0.46],
    [-5.28, 3.30],
    [-4.98, 3.48],
    [ 4.92, 3.48],
    [ 5.24, 3.24],
    [ 5.30, 1.08],
    [ 5.22, 0.46],
    ...wheelArchPoints(fX, archR, r - 0.02, 12),
    ...wheelArchPoints(rX, archR, r - 0.02, 12),
  ];
  const { mesh: body, halfZ } = extrudedBodyWithArches(profile, 2.30, mats.coachWhite, 0.065, 0.045, 3);
  g.add(body);
  const sideW = halfZ * 2; // exact outer face = 2.43m

  // PROUD dark panoramic side windows + black fascia + mullions + blue curtains!
  addBox(g, 8.95, 1.24, sideW + 0.036, -0.15, 2.38, 0, mats.glassDark);
  addBox(g, 9.35, 0.14, sideW + 0.052, -0.12, 3.04, 0, mats.glossBlack);
  addBox(g, 8.95, 0.10, sideW + 0.052, -0.15, 1.74, 0, mats.glossBlack);
  addBox(g, 10.05, 0.09, sideW + 0.04, -0.05, 1.40, 0, mats.amberStripe);
  for (const mx of [-3.2, -1.6, 0, 1.6, 3.2]) {
    addBox(g, 0.09, 1.24, sideW + 0.058, mx, 2.38, 0, mats.glossBlack);
  }
  // Subtle luggage compartment seams on lower coach flank
  for (const lx of [-1.2, 0.0, 1.2]) {
    addBox(g, 0.025, 0.72, sideW + 0.02, lx, 0.90, 0, mats.seamLine);
  }
  // Side SANCHARI livery cleanly proud of paint (zero z-fighting!)
  const sideTex = makeLiveryTexture('SANCHARI', 'Milestone · Owned Coach', null, '#0B2239', '#0E63A6', '#D48A18');
  addPlaneDecal(g, 3.65, 0.72, 0.05, 1.00, halfZ + 0.024, sideTex, 0, true);
  addPlaneDecal(g, 3.65, 0.72, 0.05, 1.00, -(halfZ + 0.024), sideTex, Math.PI, true);

  // Tall front windshield + SANCHARI brow banner
  addBox(g, 0.14, 1.90, 2.22, 5.31, 2.32, 0, mats.glossBlack);
  addBox(g, 0.09, 1.56, 2.08, 5.36, 2.26, 0, mats.glassWind);
  const browTex = makeLiveryTexture('SANCHARI', 'Bengaluru · Est. 2014', '#0B2239', '#FFFFFF', '#E6BA73');
  addPlaneDecal(g, 2.06, 0.34, 5.42, 2.94, 0, browTex, Math.PI / 2);

  // Roof AC pods + amber marker lamps
  for (const ax of [-1.7, 1.7]) {
    addBox(g, 2.10, 0.24, 1.55, ax, 3.58, 0, mats.pearlWhite);
  }
  for (const mz of [-0.95, -0.45, 0.45, 0.95]) {
    addBox(g, 0.06, 0.055, 0.14, 5.26, 3.47, mz, mats.amberDRL);
  }
  // Front angular grille + star emblem + quad headlamps + amber fog lamps
  addBox(g, 0.12, 0.42, 1.00, 5.34, 0.92, 0, mats.glossBlack);
  const starBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 22), mats.chrome);
  starBadge.rotation.z = Math.PI / 2;
  starBadge.position.set(5.41, 0.92, 0);
  g.add(starBadge);
  for (const sz of [-1, 1]) {
    addBox(g, 0.16, 0.24, 0.56, 5.32, 0.96, sz * 0.85, mats.glossBlack);
    const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), mats.headlight);
    l1.rotation.z = Math.PI / 2;
    l1.position.set(5.39, 0.96, sz * 0.72);
    g.add(l1);
    const l2 = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.08, 16), mats.amberDRL);
    l2.rotation.z = Math.PI / 2;
    l2.position.set(5.39, 0.95, sz * 0.98);
    g.add(l2);
    const fog = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 14), mats.headlight);
    fog.rotation.z = Math.PI / 2;
    fog.position.set(5.38, 0.62, sz * 0.90);
    g.add(fog);
    // Tall coach side mirrors
    addBox(g, 0.36, 0.08, 0.28, 5.22, 2.98, sz * (halfZ + 0.16), mats.glossBlack);
    addBox(g, 0.16, 0.62, 0.14, 5.32, 2.66, sz * (halfZ + 0.28), mats.pearlWhite);
    addBox(g, 0.05, 0.42, 0.04, 5.41, 2.66, sz * (halfZ + 0.28), mats.headlight);
    // Rear vertical red LED tail lights
    addBox(g, 0.10, 1.15, 0.26, -5.31, 1.38, sz * 1.06, mats.glossBlack);
    addBox(g, 0.06, 0.98, 0.18, -5.36, 1.38, sz * 1.06, mats.taillight);
  }
  // Rear glass, vents, brake bar, chrome boarding ladder
  addBox(g, 0.08, 0.96, 1.88, -5.31, 2.76, 0, mats.glassDark);
  addBox(g, 0.06, 0.08, 1.40, -5.33, 3.36, 0, mats.taillight);
  for (const vy of [1.92, 2.06, 2.20]) {
    addBox(g, 0.08, 0.065, 1.56, -5.32, vy, 0, mats.glossBlack);
  }
  for (const lz of [-0.82, -0.44]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.05, 10), mats.chrome);
    rail.position.set(-5.42, 2.52, lz);
    g.add(rail);
  }
  for (const ry of [1.68, 1.98, 2.28, 2.58, 2.88, 3.18]) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 8), mats.chrome);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(-5.42, ry, -0.63);
    g.add(rung);
  }

  const plateTex = makePlateTexture('KA 51', 'AK 8473');
  addPlaneDecal(g, 0.56, 0.16, 5.41, 0.62, 0, plateTex, Math.PI / 2);
  addPlaneDecal(g, 0.56, 0.16, -5.37, 0.92, 0, plateTex, -Math.PI / 2);

  addWheelPair(g, wheels, fX, halfZ - 0.15, r, 0.30, 8, mats);
  addWheelPair(g, wheels, rX, halfZ - 0.16, r, 0.36, 8, mats);

  return { id: 'bus1', group: g, wheels, baseY: 0, length: 10.6 };
}

// ==============================================================================
// 4. BUS 2 — KA 52 C 4872 (FLAGSHIP LUXURY AC COACH, Length ≈ 11.4m)
// ==============================================================================
function buildBus2(mats: ReturnType<typeof createMaterials>): BuiltVehicle {
  const g = new THREE.Group();
  const wheels: THREE.Object3D[] = [];
  const r = 0.52;
  const fX = 3.20;
  const rX = -2.95;
  const archR = r + 0.12;

  const profile: Array<[number, number]> = [
    [-5.65, 0.46],
    [-5.68, 3.38],
    [-5.32, 3.58],
    [ 5.26, 3.58],
    [ 5.62, 3.32],
    [ 5.72, 1.15],
    [ 5.64, 0.46],
    ...wheelArchPoints(fX, archR, r - 0.02, 12),
    ...wheelArchPoints(rX, archR, r - 0.02, 12),
  ];
  const { mesh: body, halfZ } = extrudedBodyWithArches(profile, 2.34, mats.pearlWhite, 0.07, 0.05, 3);
  g.add(body);
  const sideW = halfZ * 2; // exact outer face = 2.48m

  // Full seamless dark panoramic tinted glass PROUD of bevel!
  addBox(g, 9.75, 1.44, sideW + 0.04, -0.20, 2.42, 0, mats.glassDark);
  // Subtle crisp mullions dividing panoramic panes
  for (const mx of [-3.4, -1.6, 0.2, 2.0, 3.8]) {
    addBox(g, 0.06, 1.44, sideW + 0.052, mx, 2.42, 0, mats.glossBlack);
  }
  // Signature continuous amber-gold waist stripe (matching KA 52 C 4872 real photo!)
  addBox(g, 10.85, 0.13, sideW + 0.044, -0.05, 1.38, 0, mats.amberStripe);
  // Lower luggage compartment seams
  for (const lx of [-1.4, -0.1, 1.2]) {
    addBox(g, 0.025, 0.72, sideW + 0.02, lx, 0.90, 0, mats.seamLine);
  }
  // Signature chrome 3-point star emblem circle on BOTH flanks (proud of glass!)
  for (const side of [-1, 1]) {
    const ez = side * (halfZ + 0.042);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.042, 12, 36), mats.chrome);
    ring.position.set(-0.25, 2.42, ez);
    g.add(ring);
    for (let i = 0; i < 3; i++) {
      const a = (i * 120 + 90) * (Math.PI / 180);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.50, 0.03), mats.chrome);
      arm.position.set(-0.25 + Math.cos(a) * 0.24, 2.42 + Math.sin(a) * 0.24, ez);
      arm.rotation.z = a + Math.PI / 2;
      g.add(arm);
    }
  }
  // Clean luxury lower flank livery
  const sideTex = makeLiveryTexture('SANCHARI', 'Luxury AC Coach · KA 52 C 4872', null, '#0B2239', '#B67C21');
  addPlaneDecal(g, 4.10, 0.66, 0.05, 0.90, halfZ + 0.026, sideTex, 0, true);
  addPlaneDecal(g, 4.10, 0.66, 0.05, 0.90, -(halfZ + 0.026), sideTex, Math.PI, true);

  // Dual aero roof AC pods
  for (const ax of [-1.8, 1.8]) {
    addBox(g, 2.25, 0.24, 1.65, ax, 3.68, 0, mats.pearlWhite);
  }
  // Sleek wrap-around front mask & brow
  addBox(g, 0.14, 1.92, 2.26, 5.73, 2.38, 0, mats.glossBlack);
  addBox(g, 0.09, 1.62, 2.12, 5.78, 2.34, 0, mats.glassWind);
  const browTex = makeLiveryTexture('SANCHARI', 'Luxury · Air Suspension', '#0E63A6', '#FFFFFF', '#FCE3A4');
  addPlaneDecal(g, 2.10, 0.30, 5.83, 3.04, 0, browTex, Math.PI / 2);

  // Swept luxury LED headlights + dark grille + chrome smile bar
  addBox(g, 0.12, 0.34, 1.28, 5.76, 0.90, 0, mats.glossBlack);
  addBox(g, 0.06, 0.04, 1.38, 5.82, 0.95, 0, mats.chrome);
  for (const sz of [-1, 1]) {
    addBox(g, 0.16, 0.22, 0.56, 5.74, 0.98, sz * 0.88, mats.glossBlack, 0, -sz * 0.18);
    addBox(g, 0.10, 0.09, 0.44, 5.80, 0.98, sz * 0.88, mats.headlight, 0, -sz * 0.18);
    // Swept aero white mirrors
    addBox(g, 0.44, 0.10, 0.36, 5.66, 3.04, sz * (halfZ + 0.16), mats.pearlWhite);
    addBox(g, 0.18, 0.62, 0.16, 5.80, 2.70, sz * (halfZ + 0.28), mats.pearlWhite);
    // Vertical rear LED pods
    addBox(g, 0.10, 1.24, 0.24, -5.69, 1.44, sz * 1.12, mats.glossBlack);
    addBox(g, 0.06, 1.08, 0.16, -5.74, 1.44, sz * 1.12, mats.taillight);
  }
  addBox(g, 0.08, 1.12, 2.04, -5.69, 2.78, 0, mats.glassDark);
  addBox(g, 0.06, 0.07, 1.92, -5.74, 1.18, 0, mats.taillight);

  const plateTex = makePlateTexture('KA 52', 'C 4872');
  addPlaneDecal(g, 0.56, 0.16, 5.83, 0.62, 0, plateTex, Math.PI / 2);
  addPlaneDecal(g, 0.56, 0.16, -5.75, 0.88, 0, plateTex, -Math.PI / 2);

  addWheelPair(g, wheels, fX, halfZ - 0.15, r, 0.30, 10, mats);
  addWheelPair(g, wheels, rX, halfZ - 0.17, r, 0.38, 10, mats);

  return { id: 'bus2', group: g, wheels, baseY: 0, length: 11.4 };
}

export function buildAllVehicles(): BuiltVehicle[] {
  const mats = createMaterials();
  return [
    buildInnova(mats),
    buildTempo(mats),
    buildBus1(mats),
    buildBus2(mats),
  ];
}
