import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { SanatoriumTextures } from './textures';
import { ClosedDoorBox, CELL_SIZE, WALL_HEIGHT } from './mapData';

export const PS1_SHADER_UNIFORMS = {
  uVertexSnap: { value: 0.0 },
};

export function applyPs1VertexSnap<T extends THREE.Material>(mat: T): T {
  mat.customProgramCacheKey = () => 'ps1snap_v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uVertexSnap = PS1_SHADER_UNIFORMS.uVertexSnap;
    shader.vertexShader = `uniform float uVertexSnap;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
if (uVertexSnap > 0.5) {
  vec4 snapped = gl_Position;
  vec2 snapRes = vec2(uVertexSnap * 1.3333, uVertexSnap);
  snapped.xyz = gl_Position.xyz / max(0.0001, gl_Position.w);
  snapped.x = floor(snapRes.x * snapped.x + 0.5) / snapRes.x;
  snapped.y = floor(snapRes.y * snapped.y + 0.5) / snapRes.y;
  snapped.xyz *= gl_Position.w;
  gl_Position = snapped;
}`,
    );
  };
  return mat;
}

function makeStd(
  params: THREE.MeshStandardMaterialParameters,
  _isSoftwareGl: boolean,
): THREE.MeshStandardMaterial {
  return applyPs1VertexSnap(new THREE.MeshStandardMaterial(params));
}

function addContactShadow(
  group: THREE.Group,
  textures: SanatoriumTextures,
  radius: number,
  opacity = 0.55,
): void {
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: textures.shadowDisc,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const shadow = new THREE.Mesh(geo, mat);
  shadow.position.y = 0.004;
  group.add(shadow);
}

/**
 * 1. Composite Twin-Tube Industrial Subway Fluorescent Fixture (ceiling-mounted)
 */
export function createCeilingLamp(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();

  const ironMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x454a50,
      roughness: 0.72,
      metalness: 0.85,
    },
    isSoftwareGl,
  );
  const hoodMat = makeStd(
    {
      color: 0x6c7276,
      roughness: 0.45,
      metalness: 0.42,
      side: THREE.DoubleSide,
    },
    isSoftwareGl,
  );
  const bulbMat = makeStd(
    {
      color: 0xf4f8ff,
      emissive: 0xdff2ff,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.0,
    },
    isSoftwareGl,
  );

  // Dual suspension rods from metro vault ceiling
  for (const rx of [-0.46, 0.46]) {
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.04, 10), ironMat);
    canopy.position.set(rx, WALL_HEIGHT - 0.02, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 8), ironMat);
    rod.position.set(rx, WALL_HEIGHT - 0.21, 0);
    group.add(canopy, rod);
  }

  // Metal ballast housing & angled reflector trough
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.07, 0.22), hoodMat);
  ballast.position.y = WALL_HEIGHT - 0.42;
  ballast.castShadow = !isSoftwareGl;
  group.add(ballast);

  const visorL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.02, 0.14), hoodMat);
  visorL.position.set(0, WALL_HEIGHT - 0.47, -0.14);
  visorL.rotation.x = 0.45;
  const visorR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.02, 0.14), hoodMat);
  visorR.position.set(0, WALL_HEIGHT - 0.47, 0.14);
  visorR.rotation.x = -0.45;
  group.add(visorL, visorR);

  // Twin glowing fluorescent tubes
  for (const tz of [-0.055, 0.055]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.08, 10), bulbMat);
    tube.rotation.z = Math.PI / 2;
    tube.position.set(0, WALL_HEIGHT - 0.48, tz);
    group.add(tube);
  }

  // Protective wire cage ribs
  for (const gx of [-0.36, 0, 0.36]) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.09, 0.28), ironMat);
    rib.position.set(gx, WALL_HEIGHT - 0.49, 0);
    group.add(rib);
  }

  return { group, bulbMat };
}

/**
 * 2. Composite Weathered Subway Platform Bench (Banco de Estação, pivot at y=0)
 */
export function createAsylumChair(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const ironMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x35393e,
      roughness: 0.65,
      metalness: 0.85,
    },
    isSoftwareGl,
  );
  const woodMat = makeStd(
    {
      map: textures.fabricMap,
      color: 0x6f543c,
      roughness: 0.84,
      metalness: 0.05,
    },
    isSoftwareGl,
  );

  // Three cast-iron bench leg & armrest frames
  for (const lx of [-0.54, 0, 0.54]) {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.44, 0.055), ironMat);
    legF.position.set(lx, 0.22, 0.22);
    legF.castShadow = !isSoftwareGl;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.84, 0.055), ironMat);
    legB.position.set(lx, 0.42, -0.22);
    legB.castShadow = !isSoftwareGl;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.05, 0.48), ironMat);
    rail.position.set(lx, 0.41, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.42), ironMat);
    arm.position.set(lx, 0.62, -0.02);
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), ironMat);
    armPost.position.set(lx, 0.52, 0.16);
    group.add(legF, legB, rail, arm, armPost);
  }

  // Horizontal wooden seat slats (3 planks)
  for (const sz of [-0.12, 0.02, 0.16]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.036, 0.11), woodMat);
    slat.position.set(0, 0.45, sz);
    slat.receiveShadow = true;
    group.add(slat);
  }

  // Backrest wooden slats (3 planks)
  for (const by of [0.58, 0.72, 0.86]) {
    const backSlat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.1, 0.035), woodMat);
    backSlat.position.set(0, by, -0.24);
    backSlat.rotation.x = -0.08;
    group.add(backSlat);
  }

  addContactShadow(group, textures, 0.76, 0.58);
  return group;
}

/**
 * 3. Composite Subway Maintenance Push-Cart & Cable Reel (bottom-center pivot at y=0)
 */
export function createGurney(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x5c646c,
      roughness: 0.48,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const hazardMat = makeStd(
    {
      map: textures.metalMap,
      color: 0xd4962a,
      roughness: 0.52,
      metalness: 0.45,
    },
    isSoftwareGl,
  );
  const crateMat = makeStd(
    {
      map: textures.fabricMap,
      color: 0x3b4448,
      roughness: 0.86,
      metalness: 0.18,
    },
    isSoftwareGl,
  );

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 1.72), steelMat);
  deck.position.y = 0.68;
  deck.castShadow = !isSoftwareGl;
  deck.receiveShadow = true;
  group.add(deck);

  // Heavy toolbox & yellow cable spool resting on cart deck
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.78), crateMat);
  crate.position.set(0, 0.89, 0.25);
  crate.castShadow = !isSoftwareGl;
  group.add(crate);

  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 12), hazardMat);
  spool.rotation.z = Math.PI / 2;
  spool.position.set(0, 0.96, -0.42);
  spool.castShadow = !isSoftwareGl;
  group.add(spool);

  const legGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.62, 8);
  const wheelGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const [lx, lz] of [
    [-0.36, -0.78],
    [0.36, -0.78],
    [-0.36, 0.78],
    [0.36, 0.78],
  ]) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(lx, 0.36, lz);
    leg.castShadow = !isSoftwareGl;
    group.add(leg);

    const wheel = new THREE.Mesh(wheelGeo, steelMat);
    wheel.position.set(lx, 0.06, lz);
    group.add(wheel);
  }

  const headCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.38, 0.7, -0.84),
    new THREE.Vector3(-0.36, 1.12, -0.84),
    new THREE.Vector3(0.36, 1.12, -0.84),
    new THREE.Vector3(0.38, 0.7, -0.84),
  ]);
  const headRail = new THREE.Mesh(new THREE.TubeGeometry(headCurve, 16, 0.022, 8, false), hazardMat);
  headRail.castShadow = !isSoftwareGl;
  group.add(headRail);

  addContactShadow(group, textures, 1.08, 0.6);
  return group;
}

/**
 * 4. Composite 6-part Wall Pipe & Pressure Valve Cluster
 */
export function createWallPipeCluster(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const pipeMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x5c5e62,
      roughness: 0.55,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const wheelMat = makeStd(
    {
      color: 0xc2c2bc,
      roughness: 0.42,
      metalness: 0.5,
    },
    isSoftwareGl,
  );
  const dialMat = makeStd(
    {
      map: textures.gaugeMap,
      roughness: 0.3,
      metalness: 0.1,
    },
    isSoftwareGl,
  );

  for (const px of [-0.14, 0.14]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, WALL_HEIGHT, 10), pipeMat);
    pipe.position.set(px, WALL_HEIGHT / 2, 0.06);
    pipe.castShadow = !isSoftwareGl;
    group.add(pipe);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.07, 10), pipeMat);
    collar.position.set(px, 1.35, 0.06);
    group.add(collar);
  }

  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), pipeMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 1.48, 0.08);
  group.add(bridge);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 16), wheelMat);
  wheel.position.set(0, 1.48, 0.14);
  group.add(wheel);

  const gaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.045, 16), pipeMat);
  gaugeCase.rotation.x = Math.PI / 2;
  gaugeCase.position.set(0.14, 1.72, 0.12);
  group.add(gaugeCase);

  const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.072, 16), dialMat);
  gaugeFace.position.set(0.14, 1.72, 0.144);
  group.add(gaugeFace);

  return group;
}

/**
 * 5. Composite Stainless Subway Magnetic / Breakable Turnstile (Catraca, pivot at y=0)
 */
export interface TurnstileRig {
  group: THREE.Group;
  hubPivot: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
}

export function createTurnstileGate(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): TurnstileRig {
  const group = new THREE.Group();
  const chromeMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x869098,
      roughness: 0.36,
      metalness: 0.9,
    },
    isSoftwareGl,
  );
  const darkMat = makeStd(
    {
      color: 0x1a1e22,
      roughness: 0.72,
      metalness: 0.3,
    },
    isSoftwareGl,
  );
  const hazardMat = makeStd(
    {
      color: 0xc99628,
      roughness: 0.5,
      metalness: 0.25,
    },
    isSoftwareGl,
  );
  const ledMat = makeStd(
    {
      color: 0xff3b30,
      emissive: 0xd92626,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    },
    isSoftwareGl,
  );

  // Brushed steel turnstile housing cabinet
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.96, 0.9), chromeMat);
  body.position.y = 0.48;
  body.castShadow = !isSoftwareGl;
  body.receiveShadow = true;
  group.add(body);

  // Sloped top magnetic card reader deck + glowing status LED strip
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.92), darkMat);
  cap.position.y = 0.98;
  group.add(cap);

  const cardSlot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.22), hazardMat);
  cardSlot.position.set(0, 1.02, -0.22);
  group.add(cardSlot);

  const indicator = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.18), ledMat);
  indicator.position.set(0, 1.022, 0.26);
  group.add(indicator);

  // Rotating Tripod Hub + 3 Stainless Barrier Arms extending into +X lane
  const hubPivot = new THREE.Group();
  hubPivot.position.set(0.16, 0.78, 0);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 10), darkMat);
  hub.rotation.z = Math.PI / 2;
  hubPivot.add(hub);

  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + 0.18;
    const armGroup = new THREE.Group();
    armGroup.rotation.x = angle;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.56, 8), chromeMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0.32, 0.16, 0);
    bar.castShadow = !isSoftwareGl;
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.16, 8), hazardMat);
    sleeve.rotation.z = Math.PI / 2;
    sleeve.position.set(0.5, 0.16, 0);
    armGroup.add(bar, sleeve);
    hubPivot.add(armGroup);
  }

  group.add(hubPivot);
  addContactShadow(group, textures, 0.48, 0.55);
  return { group, hubPivot, ledMat };
}

export function createIVStand(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  return createTurnstileGate(textures, isSoftwareGl).group;
}

/**
 * 6. Composite Ransacked Metro Ticket Kiosk / Station Cabinet (Guichê, pivot at y=0)
 */
export function createMedicalCabinet(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x526066,
      roughness: 0.56,
      metalness: 0.78,
    },
    isSoftwareGl,
  );
  const innerMat = makeStd(
    {
      color: 0x222629,
      roughness: 0.9,
      metalness: 0.1,
    },
    isSoftwareGl,
  );
  const paperMat = makeStd(
    {
      map: textures.paperMap,
      color: 0xe6e0d0,
      roughness: 0.85,
      metalness: 0.02,
    },
    isSoftwareGl,
  );

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.78, 0.05), steelMat);
  back.position.set(0, 0.92, -0.19);
  back.castShadow = !isSoftwareGl;
  back.receiveShadow = true;
  group.add(back);

  for (const sx of [-0.435, 0.435]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.78, 0.42), steelMat);
    side.position.set(sx, 0.92, 0);
    side.castShadow = !isSoftwareGl;
    group.add(side);
  }

  for (const [sy, tilt] of [
    [0.06, 0],
    [0.62, 0.05],
    [1.18, -0.07],
    [1.8, 0],
  ]) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.4), sy === 1.8 ? steelMat : innerMat);
    shelf.position.set(0, sy, 0);
    shelf.rotation.z = tilt;
    shelf.castShadow = !isSoftwareGl;
    group.add(shelf);
  }

  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.41, 1.66, 0.03), steelMat);
  leftDoor.position.set(-0.44, 0.92, 0.24);
  leftDoor.rotation.y = -0.85;
  leftDoor.castShadow = !isSoftwareGl;
  group.add(leftDoor);

  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.41, 1.66, 0.03), steelMat);
  rightDoor.position.set(0.43, 0.92, 0.22);
  rightDoor.rotation.y = 0.35;
  rightDoor.castShadow = !isSoftwareGl;
  group.add(rightDoor);

  // Stacked transit logbooks & route brochures inside kiosk shelves
  for (const [bx, by, bz] of [
    [-0.16, 0.68, 0.02],
    [0.14, 1.24, 0.0],
  ]) {
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.2), paperMat);
    stack.position.set(bx, by, bz);
    stack.rotation.y = bx;
    group.add(stack);
  }

  addContactShadow(group, textures, 0.72, 0.62);
  return group;
}

/**
 * 7. Composite Subterranean Street Ventilation Shaft Grate (wall-mounted)
 */
export function createBarredWindow(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const ironMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x32373d,
      roughness: 0.6,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const paneMat = makeStd(
    {
      map: textures.windowGlowMap,
      emissive: 0x5c8ab8,
      emissiveMap: textures.windowGlowMap,
      emissiveIntensity: 0.75,
      roughness: 0.35,
    },
    isSoftwareGl,
  );

  // Recessed street ventilation shaft duct opening
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.84), paneMat);
  pane.position.set(0, 2.02, 0.035);
  group.add(pane);

  // Heavy steel perimeter frame
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.1), ironMat);
  topFrame.position.set(0, 2.46, 0.055);
  const botFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.07, 0.1), ironMat);
  botFrame.position.set(0, 1.58, 0.055);
  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.1), ironMat);
  leftFrame.position.set(-0.6, 2.02, 0.055);
  const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.1), ironMat);
  rightFrame.position.set(0.6, 2.02, 0.055);
  group.add(topFrame, botFrame, leftFrame, rightFrame);

  // Horizontal angled exhaust louver slats
  for (let vy = 1.68; vy <= 2.34; vy += 0.11) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.025, 0.07), ironMat);
    slat.position.set(0, vy, 0.065);
    slat.rotation.x = 0.38;
    group.add(slat);
  }

  return group;
}

/**
 * 8. Composite 5-part Wall Electrical Breaker Box & Severed Cables
 */
export function createBreakerBox(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const boxMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x6c7076,
      roughness: 0.55,
      metalness: 0.82,
    },
    isSoftwareGl,
  );
  const cableMat = makeStd(
    {
      color: 0x16171a,
      roughness: 0.88,
      metalness: 0.1,
    },
    isSoftwareGl,
  );

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.14), boxMat);
  housing.position.set(0, 1.48, 0.07);
  housing.castShadow = !isSoftwareGl;
  group.add(housing);

  const lever = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.06), boxMat);
  lever.position.set(0.25, 1.54, 0.09);
  lever.rotation.x = 0.5;
  group.add(lever);

  // Two dangling severed conduit cables
  const c1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 1.18, 0.08),
    new THREE.Vector3(-0.14, 0.9, 0.14),
    new THREE.Vector3(-0.08, 0.62, 0.08),
  ]);
  const c2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.08, 1.18, 0.08),
    new THREE.Vector3(0.16, 0.95, 0.18),
    new THREE.Vector3(0.22, 0.72, 0.11),
  ]);
  group.add(
    new THREE.Mesh(new THREE.TubeGeometry(c1, 12, 0.014, 6, false), cableMat),
    new THREE.Mesh(new THREE.TubeGeometry(c2, 12, 0.012, 6, false), cableMat),
  );

  return group;
}

/**
 * 9. Wall-mounted Subway Posters & Spray-Paint Graffiti Decals
 */
export function createWallArt(
  kind: 'notice' | 'anatomy' | 'graffiti',
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Mesh {
  const map =
    kind === 'notice'
      ? textures.posterNoticeMap
      : kind === 'anatomy'
      ? textures.posterAnatomyMap
      : textures.graffitiMap;

  const isDecal = kind === 'graffiti';
  const mat = makeStd(
    {
      map,
      transparent: isDecal,
      alphaTest: isDecal ? 0.15 : 0,
      roughness: 0.88,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    },
    isSoftwareGl,
  );
  const w = isDecal ? 1.1 : 0.62;
  const h = isDecal ? 1.1 : 0.78;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.set(0, isDecal ? 1.52 : 1.65, 0.026);
  return mesh;
}

/**
 * 10. Floor Slick Stain / Oil Drag Decal
 */
export function createFloorStain(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
  scale = 1.2,
): THREE.Mesh {
  const mat = makeStd(
    {
      map: textures.stainDecalMap,
      color: 0x6a1212,
      emissive: 0x160202,
      emissiveIntensity: 0.2,
      transparent: true,
      roughness: 0.08,
      metalness: 0.15,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    },
    isSoftwareGl,
  );
  const geo = new THREE.PlaneGeometry(scale, scale);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.008;
  return mesh;
}

/**
 * 11. Composite Pickup Box (Battery or Medkit, bottom-center pivot at y=0)
 */
export function createPickupBox(
  kind: 'battery' | 'medkit',
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const baseMat = makeStd(
    {
      map: kind === 'battery' ? textures.metalMap : textures.fabricMap,
      color: kind === 'battery' ? 0x2c323a : 0xe4e4de,
      roughness: kind === 'battery' ? 0.38 : 0.72,
      metalness: kind === 'battery' ? 0.82 : 0.08,
    },
    isSoftwareGl,
  );
  const accentMat = makeStd(
    {
      color: kind === 'battery' ? 0xf3b644 : 0x161616,
      emissive: kind === 'battery' ? 0xd98a16 : 0x222222,
      emissiveIntensity: kind === 'battery' ? 0.85 : 0.4,
      roughness: 0.25,
      metalness: 0.45,
    },
    isSoftwareGl,
  );

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(kind === 'battery' ? 0.28 : 0.36, 0.22, kind === 'battery' ? 0.2 : 0.26),
    baseMat,
  );
  body.position.y = 0.11;
  body.castShadow = !isSoftwareGl;
  group.add(body);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(kind === 'battery' ? 0.3 : 0.38, 0.04, kind === 'battery' ? 0.22 : 0.28),
    accentMat,
  );
  lid.position.y = 0.23;
  group.add(lid);

  if (kind === 'medkit') {
    const crossMat = makeStd(
      {
        color: 0xd92626,
        emissive: 0x6b0f0f,
        emissiveIntensity: 0.48,
        roughness: 0.35,
      },
      isSoftwareGl,
    );
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.015, 0.045), crossMat);
    bar1.position.y = 0.256;
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.015, 0.16), crossMat);
    bar2.position.y = 0.256;
    group.add(bar1, bar2);
  } else {
    for (const sx of [-0.065, 0.065]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.045, 10), accentMat);
      cap.position.set(sx, 0.27, 0);
      group.add(cap);
    }
  }

  addContactShadow(group, textures, 0.34, 0.52);
  return group;
}

/**
 * 12. Composite Subway Street Emergency Exit Gate / Rolling Steel Door (Saída de Rua)
 */
export interface ExitDoorRig {
  group: THREE.Group;
  signMat: THREE.MeshStandardMaterial;
  beaconMat: THREE.MeshStandardMaterial;
}

export function createExitDoor(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): ExitDoorRig {
  const group = new THREE.Group();
  const frameMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3b4248,
      roughness: 0.56,
      metalness: 0.85,
    },
    isSoftwareGl,
  );
  const doorMat = makeStd(
    {
      map: textures.doorMap,
      normalMap: textures.doorNormal,
      roughness: 0.6,
      metalness: 0.52,
    },
    isSoftwareGl,
  );
  const barMat = makeStd(
    {
      color: 0xd94238,
      roughness: 0.35,
      metalness: 0.55,
    },
    isSoftwareGl,
  );
  const signMat = makeStd(
    {
      map: textures.exitSignMap,
      emissiveMap: textures.exitSignMap,
      emissive: 0xff4c3b,
      emissiveIntensity: 1.85,
      roughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );
  const beaconMat = makeStd(
    {
      color: 0xff3b30,
      emissive: 0xff3b30,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    },
    isSoftwareGl,
  );

  const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.55, 0.14), doorMat);
  leaf.position.y = 1.275;
  leaf.receiveShadow = true;
  group.add(leaf);

  for (const fx of [-0.79, 0.79]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.68, 0.24), frameMat);
    post.position.set(fx, 1.34, 0);
    group.add(post);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.16, 0.26), frameMat);
  lintel.position.set(0, 2.65, 0);
  group.add(lintel);

  // Horizontal red emergency crash panic bar across steel exit gate
  const panicBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.1), barMat);
  panicBar.position.set(0, 1.05, 0.11);
  group.add(panicBar);

  // Overhead backlit metro SAÍDA sign box + flanking pilot lamps
  const signHousing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.12), frameMat);
  signHousing.position.set(0, 2.86, 0.12);
  group.add(signHousing);

  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.28), signMat);
  signFace.position.set(0, 2.86, 0.188);
  group.add(signFace);

  for (const bx of [-0.58, 0.58]) {
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), beaconMat);
    beacon.position.set(bx, 2.86, 0.15);
    group.add(beacon);
  }

  return { group, signMat, beaconMat };
}

/**
 * 13. Grounded 3D Killer Enemy ("Character_Killer_05" FBX + UAL2/UAL1 Retargeted Clips)
 */
export type KillerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'attackAlt'
  | 'hit'
  | 'death';

export interface CreatureRig {
  group: THREE.Group;
  modelPivot: THREE.Group;
  hitboxMesh: THREE.Mesh;
  loaded: boolean;
  materials: THREE.MeshStandardMaterial[];
  mixer?: THREE.AnimationMixer;
  actions?: Record<KillerAnimState, THREE.AnimationAction>;
  activeOneShot: 'attack' | 'attackAlt' | 'hit' | 'death' | null;
  deathPlayed: boolean;
}

export function resetKillerAnimation(rig: CreatureRig): void {
  rig.activeOneShot = null;
  rig.deathPlayed = false;
  if (!rig.mixer || !rig.actions) return;

  rig.actions.attack.stop();
  rig.actions.attackAlt.stop();
  rig.actions.hit.stop();
  rig.actions.death.stop();

  rig.actions.idle.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
  rig.actions.walk.reset().setEffectiveWeight(0).setEffectiveTimeScale(1).play();
  rig.actions.run.reset().setEffectiveWeight(0).setEffectiveTimeScale(1).play();
  rig.mixer.update(0);
}

export function createCreature(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
  onLoaded?: () => void,
): CreatureRig {
  const group = new THREE.Group();
  const modelPivot = new THREE.Group();
  group.add(modelPivot);

  // Grounded contact shadow disc beneath the killer's boots
  addContactShadow(group, textures, 0.68, 0.7);

  // Invisible proxy box sized to towering Character_Killer_05 (~2.26m tall standing figure)
  const hitboxMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 2.24, 0.5),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitboxMesh.position.set(0, 1.12, 0);
  group.add(hitboxMesh);

  // Load Character_Killer_05.png explicitly in sRGB color space for 1-bit contrast fidelity
  const texLoader = new THREE.TextureLoader();
  const killerMap = texLoader.load('/assets/killer/Character_Killer_05.png');
  killerMap.colorSpace = THREE.SRGBColorSpace;
  killerMap.anisotropy = 4;

  const killerMat = makeStd(
    {
      map: killerMap,
      color: 0xe6e2da,
      roughness: 0.72,
      metalness: 0.06,
      side: THREE.DoubleSide,
    },
    isSoftwareGl,
  );

  const rig: CreatureRig = {
    group,
    modelPivot,
    hitboxMesh,
    loaded: false,
    materials: [killerMat],
    activeOneShot: null,
    deathPlayed: false,
  };

  // Redirect embedded FBX texture references to our local public PNG to avoid 404s
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) =>
    url.toLowerCase().includes('character_killer_05.png')
      ? '/assets/killer/Character_Killer_05.png'
      : url,
  );

  const fbxLoader = new FBXLoader(manager);

  Promise.all([
    new Promise<THREE.Group>((resolve, reject) =>
      fbxLoader.load('/assets/killer/Character_Killer_05.fbx', resolve, undefined, reject),
    ),
    fetch('/assets/killer/killer_animations.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<Partial<Record<KillerAnimState, THREE.AnimationClipJSON>>>;
    }),
  ])
    .then(([fbx, clipsJson]) => {
      let fbxSkinned: THREE.SkinnedMesh | undefined;

      fbx.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(() => killerMat)
            : killerMat;
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
        }
        if ((child as THREE.SkinnedMesh).isSkinnedMesh && !fbxSkinned) {
          fbxSkinned = child as THREE.SkinnedMesh;
        }
      });

      if (fbxSkinned) {
        const mixer = new THREE.AnimationMixer(fbxSkinned);
        const actions = {} as Record<KillerAnimState, THREE.AnimationAction>;
        const states: KillerAnimState[] = [
          'idle',
          'walk',
          'run',
          'attack',
          'attackAlt',
          'hit',
          'death',
        ];

        for (const state of states) {
          const raw = clipsJson[state];
          const clip = raw
            ? THREE.AnimationClip.parse(raw)
            : new THREE.AnimationClip(state, 0.5, []);
          const action = mixer.clipAction(clip);

          if (state === 'idle' || state === 'walk' || state === 'run') {
            action.loop = THREE.LoopRepeat;
            action.setEffectiveWeight(state === 'idle' ? 1 : 0);
            action.play();
          } else {
            action.loop = THREE.LoopOnce;
            action.clampWhenFinished = state === 'death';
            if (state === 'attackAlt') action.timeScale = 1.45;
          }

          actions[state] = action;
        }

        mixer.addEventListener('finished', (ev) => {
          if (
            ev.action === actions.attack ||
            ev.action === actions.attackAlt ||
            ev.action === actions.hit
          ) {
            ev.action.fadeOut(0.14);
            if (rig.activeOneShot !== 'death') {
              rig.activeOneShot = null;
            }
          }
        });

        rig.mixer = mixer;
        rig.actions = actions;
      }

      // Scale up (~2.26m towering stature) & center boots horizontally over (0, 0) flush on floor y = 0
      fbx.scale.setScalar(1.22);
      fbx.position.set(0.078, 0.005, -0.024);
      modelPivot.add(fbx);
      rig.loaded = true;
      onLoaded?.();
    })
    .catch((err) => {
      console.error('Failed to load Character_Killer_05 or killer_animations.json:', err);
    });

  return rig;
}

/**
 * 14. Composite Hinged Sanatorium Room Door (fills full 2.4m x 3.1m cell doorway with frame + transom)
 */
export interface InteriorDoorRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
  boltMesh: THREE.Mesh;
}

export function createInteriorDoor(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): InteriorDoorRig {
  const group = new THREE.Group();

  const wallFillMat = makeStd(
    {
      map: textures.wallMap,
      normalMap: textures.wallNormal,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughnessMap: textures.wallRoughness,
      roughness: 0.92,
      metalness: 0.05,
    },
    isSoftwareGl,
  );
  const frameMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3b3e45,
      roughness: 0.56,
      metalness: 0.78,
    },
    isSoftwareGl,
  );
  const leafMat = makeStd(
    {
      map: textures.doorMap,
      normalMap: textures.doorNormal,
      color: 0xbcb6aa,
      roughness: 0.68,
      metalness: 0.25,
    },
    isSoftwareGl,
  );
  const glassMat = makeStd(
    {
      map: textures.windowGlowMap,
      color: 0x9aa4b0,
      transparent: true,
      opacity: 0.42,
      roughness: 0.2,
      metalness: 0.1,
      depthWrite: false,
    },
    isSoftwareGl,
  );

  // Opening width = 1.28m, opening height = 2.50m (killer is 2.26m -> clears cleanly!)
  const openW = 1.28;
  const openH = 2.50;
  const sideW = (CELL_SIZE - openW) / 2 - 0.004;
  const wallThick = 0.28;

  // Left & Right masonry wall fills connecting seamlessly to adjoining cell blocks without overlapping faces
  for (const sx of [-(openW + sideW) * 0.5, (openW + sideW) * 0.5]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(sideW, WALL_HEIGHT - 0.004, wallThick), wallFillMat);
    sideWall.position.set(sx, WALL_HEIGHT / 2, 0);
    sideWall.castShadow = !isSoftwareGl;
    sideWall.receiveShadow = true;
    group.add(sideWall);
  }

  // Upper transom wall above door lintel
  const transomH = WALL_HEIGHT - openH - 0.004;
  const transom = new THREE.Mesh(new THREE.BoxGeometry(openW, transomH, wallThick), wallFillMat);
  transom.position.set(0, openH + transomH / 2, 0);
  transom.castShadow = !isSoftwareGl;
  transom.receiveShadow = true;
  group.add(transom);

  // Heavy steel jambs & lintel
  for (const jx of [-openW / 2 + 0.03, openW / 2 - 0.03]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.07, openH, wallThick + 0.06), frameMat);
    jamb.position.set(jx, openH / 2, 0);
    group.add(jamb);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.08, 0.08, wallThick + 0.06), frameMat);
  lintel.position.set(0, openH - 0.04, 0);
  group.add(lintel);

  // Hinged Door Leaf pivoted at left jamb (-openW / 2 + 0.06)
  const leafW = openW - 0.12;
  const leafH = openH - 0.08;
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-leafW / 2, 0, 0);

  // Lower & upper solid door sections leaving an eye-level barred vision window
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(leafW, 1.48, 0.07), leafMat);
  lowerBody.position.set(leafW / 2, 0.74, 0);
  lowerBody.castShadow = !isSoftwareGl;
  lowerBody.receiveShadow = true;

  const upperBody = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.42, 0.07), leafMat);
  upperBody.position.set(leafW / 2, leafH - 0.21, 0);
  upperBody.castShadow = !isSoftwareGl;

  // Side stiles flanking vision window (y = 1.48 .. 2.00)
  for (const stX of [0.16, leafW - 0.16]) {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.07), leafMat);
    stile.position.set(stX, 1.74, 0);
    doorPivot.add(stile);
  }

  // Frosted peep pane + 2 security bars
  const pane = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.64, 0.5, 0.02), glassMat);
  pane.position.set(leafW / 2, 1.74, 0);
  doorPivot.add(pane);

  for (const bx of [leafW / 2 - 0.12, leafW / 2 + 0.12]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), frameMat);
    bar.position.set(bx, 1.74, 0);
    doorPivot.add(bar);
  }

  // Door handle latches (front & back)
  for (const hz of [-0.055, 0.055]) {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.04), frameMat);
    handle.position.set(leafW - 0.16, 1.04, hz);
    doorPivot.add(handle);
  }

  // Sliding steel deadbolt lock indicator (shifts outward into jamb when locked)
  const boltMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.095), frameMat);
  boltMesh.position.set(leafW - 0.14, 1.24, 0);
  doorPivot.add(boltMesh);

  doorPivot.add(lowerBody, upperBody);
  group.add(doorPivot);

  return { group, doorPivot, boltMesh };
}

/**
 * 15. Collectible Brass Exit Master Key + Wooden Pedestal Desk
 */
export function createMasterKeyItem(
  _textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const brassMat = makeStd(
    {
      color: 0xf4d27a,
      emissive: 0x7a5b14,
      emissiveIntensity: 0.72,
      roughness: 0.25,
      metalness: 0.92,
    },
    isSoftwareGl,
  );
  const tagMat = makeStd(
    {
      color: 0xd92626,
      emissive: 0x5c0c0c,
      emissiveIntensity: 0.5,
      roughness: 0.6,
    },
    isSoftwareGl,
  );

  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.014, 8, 16), brassMat);
  bow.position.y = 0.08;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.16, 8), brassMat);
  shaft.position.set(0, -0.04, 0);
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.016, 0.016), brassMat);
  tooth1.position.set(0.025, -0.09, 0);
  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, 0.016), brassMat);
  tooth2.position.set(0.02, -0.115, 0);
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.08, 0.01), tagMat);
  tag.position.set(-0.07, 0.06, 0);
  tag.rotation.z = 0.25;

  group.add(bow, shaft, tooth1, tooth2, tag);
  return group;
}

/**
 * 16. Interactive Wall Power Breaker Panel (with animated lever & status beacon)
 */
export interface PowerBreakerRig {
  group: THREE.Group;
  leverPivot: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
}

export function createPowerBreakerPanel(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): PowerBreakerRig {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x5a6068,
      roughness: 0.48,
      metalness: 0.85,
    },
    isSoftwareGl,
  );
  const darkMat = makeStd(
    {
      color: 0x16181c,
      roughness: 0.8,
      metalness: 0.2,
    },
    isSoftwareGl,
  );
  const beaconMat = makeStd(
    {
      color: 0xff463d,
      emissive: 0xff463d,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    },
    isSoftwareGl,
  );

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.82, 0.22), steelMat);
  box.position.set(0, 1.48, 0.11);
  box.castShadow = !isSoftwareGl;
  group.add(box);

  const face = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.68, 0.03), darkMat);
  face.position.set(0, 1.48, 0.236);
  group.add(face);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), beaconMat);
  beacon.position.set(0, 1.74, 0.268);
  group.add(beacon);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.32, 1.48, 0.14);
  leverPivot.rotation.x = 0.65;

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), steelMat);
  arm.position.y = 0.14;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 10), beaconMat);
  grip.rotation.z = Math.PI / 2;
  grip.position.set(0.04, 0.26, 0);
  leverPivot.add(arm, grip);
  group.add(leverPivot);

  return { group, leverPivot, beaconMat };
}

export interface LockerRig {
  group: THREE.Group;
  doorPivot: THREE.Group;
}

/**
 * 15. Composite Hideable Asylum Steel Locker with eye-level viewing slats
 */
export function createHidingLocker(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): LockerRig {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x5c626a,
      roughness: 0.52,
      metalness: 0.72,
    },
    isSoftwareGl,
  );
  const darkInnerMat = makeStd(
    {
      color: 0x16181c,
      roughness: 0.9,
      metalness: 0.15,
    },
    isSoftwareGl,
  );

  // Back, left/right walls, roof & floor (0.82m wide x 2.08m tall x 0.68m deep)
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.08, 0.04), steelMat);
  back.position.set(0, 1.04, -0.32);
  back.receiveShadow = true;

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.08, 0.68), steelMat);
  leftWall.position.set(-0.39, 1.04, 0);
  leftWall.castShadow = true;

  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.08, 0.68), steelMat);
  rightWall.position.set(0.39, 1.04, 0);
  rightWall.castShadow = true;

  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.7), steelMat);
  topPlate.position.set(0, 2.06, 0);

  const floorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.66), darkInnerMat);
  floorPlate.position.set(0, 0.02, 0);

  group.add(back, leftWall, rightWall, topPlate, floorPlate);

  // Hinged Front Door pivoted on left edge (x=-0.38, z=+0.33)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.38, 0, 0.33);

  // Lower solid door panel (y=0.05..1.43)
  const lowerPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, 0.03), steelMat);
  lowerPanel.position.set(0.38, 0.74, 0);
  lowerPanel.castShadow = true;
  doorPivot.add(lowerPanel);

  // Upper solid header panel (y=1.74..2.02)
  const upperPanel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.03), steelMat);
  upperPanel.position.set(0.38, 1.88, 0);
  doorPivot.add(upperPanel);

  // Side vertical stiles framing the eye-level peep slats (y=1.43..1.74)
  for (const sx of [0.05, 0.71]) {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.31, 0.03), steelMat);
    stile.position.set(sx, 1.585, 0);
    doorPivot.add(stile);
  }

  // Horizontal louvered slats at eye height (1.46..1.71) leaving open viewing gaps
  for (const sy of [1.47, 1.54, 1.61, 1.68]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.026, 0.025), steelMat);
    slat.position.set(0.38, sy, 0);
    doorPivot.add(slat);
  }

  // Door handle latch
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.045), darkInnerMat);
  latch.position.set(0.68, 1.05, 0.025);
  doorPivot.add(latch);

  group.add(doorPivot);
  addContactShadow(group, textures, 0.75, 0.58);
  return { group, doorPivot };
}

/**
 * 16. Gaunt Shadow Silhouette for Horror Window Events
 */
export function createWindowSilhouette(): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: 0x040406 });
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.88, 0.24), mat);
  torso.position.y = 0.44;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), mat);
  head.scale.set(0.85, 1.15, 0.9);
  head.position.y = 1.06;
  const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.18, 0.22), mat);
  shoulder.position.y = 0.78;
  g.add(torso, head, shoulder);
  g.visible = false;
  return g;
}

/**
 * 17. Composite 4-part Collectible Glass Apothecary Bottle (bottom-center pivot at y=0)
 */
export function createGlassBottleItem(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const glassMat = makeStd(
    {
      color: 0xdce8e2,
      emissive: 0x354842,
      emissiveIntensity: 0.45,
      roughness: 0.14,
      metalness: 0.12,
    },
    isSoftwareGl,
  );
  const labelMat = makeStd(
    {
      map: textures.paperMap,
      color: 0xe6e0d0,
      roughness: 0.88,
      metalness: 0.02,
    },
    isSoftwareGl,
  );
  const corkMat = makeStd(
    {
      color: 0x6e4e32,
      roughness: 0.92,
      metalness: 0.0,
    },
    isSoftwareGl,
  );

  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.19, 12), glassMat);
  body.position.y = 0.095;
  body.castShadow = !isSoftwareGl;

  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.055, 0.055, 12), glassMat);
  shoulder.position.y = 0.215;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.055, 10), glassMat);
  neck.position.y = 0.268;

  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.015, 0.03, 8), corkMat);
  cork.position.y = 0.305;

  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.09, 12, 1, true, -0.9, 1.8), labelMat);
  label.position.y = 0.1;

  group.add(body, shoulder, neck, cork, label);
  addContactShadow(group, textures, 0.2, 0.48);
  return group;
}

/**
 * 18. Thrown Bottle Projectile Mesh (centered pivot for mid-air spin)
 */
export function createThrownBottleMesh(isSoftwareGl: boolean): THREE.Group {
  const group = new THREE.Group();
  const glassMat = makeStd(
    {
      color: 0xe4ece8,
      emissive: 0x455850,
      emissiveIntensity: 0.5,
      roughness: 0.15,
      metalness: 0.15,
    },
    isSoftwareGl,
  );
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.16, 10), glassMat);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.042, 0.08, 8), glassMat);
  neck.position.y = 0.12;
  group.add(body, neck);
  return group;
}

/**
 * 19. Composite 6-part Mechanical Nurse-Call Alarm / Wind-Up Decoy Stand
 */
export interface AlarmDecoyRig {
  group: THREE.Group;
  hammerPivot: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
}

export function createAlarmDecoy(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): AlarmDecoyRig {
  const group = new THREE.Group();
  const ironMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3b3e44,
      roughness: 0.56,
      metalness: 0.84,
    },
    isSoftwareGl,
  );
  const brassMat = makeStd(
    {
      color: 0xd4b66a,
      roughness: 0.28,
      metalness: 0.9,
    },
    isSoftwareGl,
  );
  const beaconMat = makeStd(
    {
      color: 0x808080,
      emissive: 0x222222,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    },
    isSoftwareGl,
  );

  // Stand column + base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 12), ironMat);
  base.position.y = 0.03;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 1.04, 10), ironMat);
  post.position.y = 0.55;
  post.castShadow = !isSoftwareGl;

  // Timer casing box
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.16), ironMat);
  housing.position.set(0, 1.16, 0);
  housing.castShadow = !isSoftwareGl;

  // Twin brass alarm bells on top
  for (const bx of [-0.08, 0.08]) {
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      brassMat,
    );
    bell.position.set(bx, 1.32, 0);
    group.add(bell);
  }

  // Oscillating striker hammer
  const hammerPivot = new THREE.Group();
  hammerPivot.position.set(0, 1.3, 0);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), ironMat);
  stem.position.y = 0.04;
  const striker = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), brassMat);
  striker.position.y = 0.08;
  hammerPivot.add(stem, striker);

  // Status indicator jewel
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), beaconMat);
  beacon.position.set(0, 1.18, 0.09);

  group.add(base, post, housing, hammerPivot, beacon);
  addContactShadow(group, textures, 0.34, 0.55);
  return { group, hammerPivot, beaconMat };
}

/**
 * 20. Floor Broken Glass Hazard Patch (14 jagged reflective shards flush on y=0.008)
 */
export function createBrokenGlassPatch(
  _textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const shardMat = makeStd(
    {
      color: 0xeef6f8,
      emissive: 0x303c42,
      emissiveIntensity: 0.38,
      roughness: 0.08,
      metalness: 0.72,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    },
    isSoftwareGl,
  );

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 3) * 0.35;
    const r = 0.08 + ((i * 37) % 10) * 0.055;
    const sx = 0.06 + ((i * 19) % 7) * 0.018;
    const sz = 0.035 + ((i * 23) % 5) * 0.012;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(sx, sz * 2.2, 3), shardMat);
    shard.rotation.x = Math.PI / 2;
    shard.rotation.z = a * 1.7;
    shard.scale.set(1.0, 1.0, 0.14);
    shard.position.set(Math.cos(a) * r, 0.016, Math.sin(a) * r);
    group.add(shard);
  }
  return group;
}

/**
 * 21. Composite Tippable Heavy Utility Cart / Barricade Obstacle
 */
export interface BarricadeObstacleRig {
  group: THREE.Group;
  tiltPivot: THREE.Group;
}

export function createBarricadeObstacle(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): BarricadeObstacleRig {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x767c84,
      roughness: 0.45,
      metalness: 0.84,
    },
    isSoftwareGl,
  );
  const padMat = makeStd(
    {
      map: textures.fabricMap,
      color: 0x9c968c,
      roughness: 0.9,
      metalness: 0.05,
    },
    isSoftwareGl,
  );

  // Pivot sits at bottom edge so tipping rotates smoothly onto floor without clipping
  const tiltPivot = new THREE.Group();
  tiltPivot.position.set(0, 0.02, -0.34);

  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.07, 0.68), steelMat);
  deckTop.position.set(0, 0.96, 0.34);
  deckTop.castShadow = !isSoftwareGl;

  const deckMid = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.62), padMat);
  deckMid.position.set(0, 0.46, 0.34);

  const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.64), steelMat);
  railLeft.position.set(-0.66, 1.14, 0.34);
  const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.64), steelMat);
  railRight.position.set(0.66, 1.14, 0.34);

  const legGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.94, 8);
  for (const [lx, lz] of [
    [-0.62, 0.06],
    [0.62, 0.06],
    [-0.62, 0.62],
    [0.62, 0.62],
  ]) {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(lx, 0.48, lz);
    leg.castShadow = !isSoftwareGl;
    tiltPivot.add(leg);
  }

  tiltPivot.add(deckTop, deckMid, railLeft, railRight);
  group.add(tiltPivot);
  addContactShadow(group, textures, 1.0, 0.56);
  return { group, tiltPivot };
}

/**
 * 22. Composite 6-part Improvised Steel Snare / Clamp Trap (bottom-center pivot at y=0)
 */
export interface FloorTrapRig {
  group: THREE.Group;
  leftJaw: THREE.Group;
  rightJaw: THREE.Group;
  plate: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
}

export function createFloorTrap(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): FloorTrapRig {
  const group = new THREE.Group();
  const ironMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x42464c,
      roughness: 0.52,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const ringMat = makeStd(
    {
      color: 0xd94238,
      emissive: 0x6b1812,
      emissiveIntensity: 0.65,
      roughness: 0.32,
      metalness: 0.4,
    },
    isSoftwareGl,
  );

  // Base crossbar & coiled spring cylinder
  const baseBar = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.14), ironMat);
  baseBar.position.y = 0.015;
  const springCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.24, 10), ironMat);
  springCoil.rotation.z = Math.PI / 2;
  springCoil.position.set(0.24, 0.045, 0);

  // Center pressure trigger plate
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.032, 12), ringMat);
  plate.position.y = 0.035;

  // Dual hinged toothed jaws (open flat on ground when armed, snap upright when sprung)
  const makeJaw = (sign: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.04, sign * 0.06);
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.018, 6, 14, Math.PI),
      ironMat,
    );
    arc.rotation.x = sign > 0 ? Math.PI / 2 : -Math.PI / 2;
    pivot.add(arc);
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.045, 4), ironMat);
      tooth.position.set(t * 0.07, 0.022, sign * 0.18);
      pivot.add(tooth);
    }
    return pivot;
  };

  const leftJaw = makeJaw(-1);
  const rightJaw = makeJaw(1);

  group.add(baseBar, springCoil, plate, leftJaw, rightJaw);
  addContactShadow(group, textures, 0.36, 0.5);
  return { group, leftJaw, rightJaw, plate, ringMat };
}

/**
 * 23. Composite 4-part Caged Crimson Emergency Wall Bulkhead Light
 */
export interface EmergencySconceRig {
  group: THREE.Group;
  lensMat: THREE.MeshStandardMaterial;
}

export function createEmergencySconce(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): EmergencySconceRig {
  const group = new THREE.Group();
  const castMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x2d3036,
      roughness: 0.6,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const lensMat = makeStd(
    {
      color: 0xff281c,
      emissive: 0xff1e14,
      emissiveIntensity: 2.0,
      roughness: 0.2,
      metalness: 0.05,
    },
    isSoftwareGl,
  );

  // Wall flange backplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.04), castMat);
  plate.position.set(0, 2.38, 0.02);

  // Hood shroud
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 12), castMat);
  hood.rotation.x = Math.PI / 2;
  hood.position.set(0, 2.38, 0.06);

  // Crimson glass dome
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), lensMat);
  lens.scale.set(1, 1.25, 0.72);
  lens.position.set(0, 2.38, 0.08);

  // Steel protective cage ribs
  for (const angle of [-0.55, 0, 0.55]) {
    const bar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.008, 6, 12, Math.PI), castMat);
    bar.rotation.y = angle;
    bar.position.set(0, 2.38, 0.08);
    group.add(bar);
  }

  group.add(plate, hood, lens);
  return { group, lensMat };
}

/**
 * 24. Volumetric Dust Beam Cone attached in front of handheld flashlight
 */
export function createFlashlightBeamCone(): THREE.Mesh {
  const height = 8.5;
  const geo = new THREE.CylinderGeometry(0.07, 2.35, height, 20, 1, true);
  // Orient apex at origin extending along -Z
  geo.translate(0, -height * 0.5, 0);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    const t = THREE.MathUtils.clamp(-z / height, 0, 1);
    const fade = Math.pow(1 - t, 1.9) * THREE.MathUtils.smoothstep(t, 0.02, 0.18);
    colors[i * 3] = 0.92 * fade;
    colors[i * 3 + 1] = 0.88 * fade;
    colors[i * 3 + 2] = 0.76 * fade;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * 25. Resident-Evil Style 3rd-Person Playable Survivor ("Character_27_HM" FBX + Retargeted Mixamo Clips)
 */
export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'crouchWalk'
  | 'pistolWalk'
  | 'pistolWalkBack'
  | 'hit'
  | 'death';

export interface PlayerRig {
  group: THREE.Group;
  modelPivot: THREE.Group;
  loaded: boolean;
  materials: THREE.MeshStandardMaterial[];
  flashlightLensMat: THREE.MeshStandardMaterial;
  mixer?: THREE.AnimationMixer;
  actions?: Record<PlayerAnimState, THREE.AnimationAction>;
  activeOneShot: 'hit' | 'death' | null;
  deathPlayed: boolean;
}

export function resetPlayerAnimation(rig: PlayerRig): void {
  rig.activeOneShot = null;
  rig.deathPlayed = false;
  if (!rig.mixer || !rig.actions) return;

  rig.actions.hit.stop();
  rig.actions.death.stop();

  const loops: PlayerAnimState[] = [
    'idle',
    'walk',
    'run',
    'crouchWalk',
    'pistolWalk',
    'pistolWalkBack',
  ];
  for (const state of loops) {
    rig.actions[state]
      .reset()
      .setEffectiveWeight(state === 'idle' ? 1 : 0)
      .setEffectiveTimeScale(1)
      .play();
  }
  rig.mixer.update(0);
}

export function createPlayerCharacter(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
  onLoaded?: () => void,
): PlayerRig {
  const group = new THREE.Group();
  const modelPivot = new THREE.Group();
  // Character_27_HM faces +Z natively; rotate PI so local -Z aligns with player camera forward
  modelPivot.rotation.y = Math.PI;
  group.add(modelPivot);

  addContactShadow(group, textures, 0.52, 0.62);

  const texLoader = new THREE.TextureLoader();
  const playerMap = texLoader.load('/assets/player/Character_27_HM.png');
  playerMap.colorSpace = THREE.SRGBColorSpace;
  playerMap.anisotropy = 4;

  const playerMat = makeStd(
    {
      map: playerMap,
      color: 0xf0ede6,
      roughness: 0.74,
      metalness: 0.06,
      side: THREE.DoubleSide,
    },
    isSoftwareGl,
  );

  const flashlightBodyMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x26292e,
      roughness: 0.4,
      metalness: 0.88,
    },
    isSoftwareGl,
  );

  const flashlightLensMat = makeStd(
    {
      color: 0xfff6e0,
      emissive: 0xffe8b8,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.05,
    },
    isSoftwareGl,
  );

  const rig: PlayerRig = {
    group,
    modelPivot,
    loaded: false,
    materials: [playerMat, flashlightBodyMat, flashlightLensMat],
    flashlightLensMat,
    activeOneShot: null,
    deathPlayed: false,
  };

  const manager = new THREE.LoadingManager();
  manager.setURLModifier((url) =>
    url.toLowerCase().includes('character_27_hm.png')
      ? '/assets/player/Character_27_HM.png'
      : url,
  );

  const fbxLoader = new FBXLoader(manager);

  Promise.all([
    new Promise<THREE.Group>((resolve, reject) =>
      fbxLoader.load('/assets/player/Character_27_HM.fbx', resolve, undefined, reject),
    ),
    fetch('/assets/player/player_animations.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<Partial<Record<PlayerAnimState, THREE.AnimationClipJSON>>>;
    }),
  ])
    .then(([fbx, clipsJson]) => {
      let fbxSkinned: THREE.SkinnedMesh | undefined;
      let rightHandBone: THREE.Bone | undefined;

      fbx.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map(() => playerMat)
            : playerMat;
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = true;
          mesh.frustumCulled = false;
        }
        if ((child as THREE.SkinnedMesh).isSkinnedMesh && !fbxSkinned) {
          fbxSkinned = child as THREE.SkinnedMesh;
        }
        if ((child as THREE.Bone).isBone && child.name === 'mixamorigRightHand') {
          rightHandBone = child as THREE.Bone;
        }
      });

      // Attach compact handheld tactical flashlight into right hand (+Y aims forward in pistolWalk)
      if (rightHandBone) {
        const torchGroup = new THREE.Group();
        torchGroup.position.set(0.012, 0.085, 0.014);

        const handle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.02, 0.16, 10),
          flashlightBodyMat,
        );
        const bezel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.028, 0.02, 0.045, 10),
          flashlightBodyMat,
        );
        bezel.position.y = 0.095;
        const lens = new THREE.Mesh(new THREE.CircleGeometry(0.024, 10), flashlightLensMat);
        lens.rotation.x = -Math.PI / 2;
        lens.position.y = 0.119;

        torchGroup.add(handle, bezel, lens);
        rightHandBone.add(torchGroup);
      }

      if (fbxSkinned) {
        const mixer = new THREE.AnimationMixer(fbxSkinned);
        const actions = {} as Record<PlayerAnimState, THREE.AnimationAction>;
        const states: PlayerAnimState[] = [
          'idle',
          'walk',
          'run',
          'crouchWalk',
          'pistolWalk',
          'pistolWalkBack',
          'hit',
          'death',
        ];

        for (const state of states) {
          const raw = clipsJson[state];
          const clip = raw
            ? THREE.AnimationClip.parse(raw)
            : new THREE.AnimationClip(state, 0.5, []);
          const action = mixer.clipAction(clip);

          if (state === 'hit' || state === 'death') {
            action.loop = THREE.LoopOnce;
            action.clampWhenFinished = state === 'death';
          } else {
            action.loop = THREE.LoopRepeat;
            action.setEffectiveWeight(state === 'idle' ? 1 : 0);
            action.play();
          }

          actions[state] = action;
        }

        mixer.addEventListener('finished', (ev) => {
          if (ev.action === actions.hit) {
            ev.action.fadeOut(0.14);
            if (rig.activeOneShot !== 'death') {
              rig.activeOneShot = null;
            }
          }
        });

        rig.mixer = mixer;
        rig.actions = actions;
      }

      fbx.position.set(0.02, 0.005, 0);
      modelPivot.add(fbx);
      rig.loaded = true;
      onLoaded?.();
    })
    .catch((err) => {
      console.error('Failed to load Character_27_HM or player_animations.json:', err);
    });

  return rig;
}

/**
 * 15. Hanging Enameled Subway Station Overhead Sign ("ESTAÇÃO BLACKWOOD · LINHA 04")
 */
export function createSubwaySign(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const rodMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3f454c,
      roughness: 0.45,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const frameMat = makeStd(
    {
      color: 0x202429,
      roughness: 0.55,
      metalness: 0.72,
    },
    isSoftwareGl,
  );
  const signMat = makeStd(
    {
      map: textures.signageMap,
      roughness: 0.34,
      metalness: 0.14,
      emissive: 0x0c171b,
      emissiveIntensity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );

  // Two steel suspension rods from ceiling slab
  for (const sx of [-0.52, 0.52]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 6), rodMat);
    rod.position.set(sx, WALL_HEIGHT - 0.23, 0);
    group.add(rod);
  }

  // Metal housing + double-sided enameled station plaque
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.36, 0.06), frameMat);
  box.position.set(0, WALL_HEIGHT - 0.58, 0);
  box.castShadow = !isSoftwareGl;
  group.add(box);

  const faceGeo = new THREE.PlaneGeometry(1.34, 0.3);
  const front = new THREE.Mesh(faceGeo, signMat);
  front.position.set(0, WALL_HEIGHT - 0.58, 0.038);
  const back = new THREE.Mesh(faceGeo, signMat);
  back.rotation.y = Math.PI;
  back.position.set(0, WALL_HEIGHT - 0.58, -0.038);
  group.add(front, back);

  return group;
}

/**
 * 16. Abandoned Subway Tunnel Track Bed (walkable <= 4cm ballast, creosote ties, twin rusted steel rails)
 */
export function createSubwayTrackStrip(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
  lengthCells: number,
  cellSize = 2.4,
): THREE.Group {
  const group = new THREE.Group();
  const totalLength = Math.max(cellSize, lengthCells * cellSize);

  const ballastMat = makeStd(
    {
      map: textures.courtyardGroundMap,
      normalMap: textures.courtyardGroundNormal,
      roughnessMap: textures.courtyardGroundRoughness,
      color: 0x62666c,
      roughness: 0.96,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    },
    isSoftwareGl,
  );
  const tieMat = makeStd(
    {
      map: textures.barkMap,
      color: 0x3b2d22,
      roughness: 0.92,
      metalness: 0.04,
    },
    isSoftwareGl,
  );
  const railMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x7a6556,
      roughness: 0.42,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const insulatorMat = makeStd(
    {
      color: 0xb58928,
      roughness: 0.55,
      metalness: 0.18,
    },
    isSoftwareGl,
  );

  // Crushed stone ballast bed cleanly offset above floor y=0 to avoid Z-fighting
  const ballast = new THREE.Mesh(new THREE.BoxGeometry(totalLength, 0.012, 1.88), ballastMat);
  ballast.position.y = 0.011;
  ballast.receiveShadow = true;
  group.add(ballast);

  // Instanced creosote wooden crossties sitting cleanly atop ballast (top at 0.032)
  const tieCount = Math.max(2, Math.floor(totalLength / 0.62));
  const tieGeo = new THREE.BoxGeometry(0.16, 0.014, 1.56);
  const tieInst = new THREE.InstancedMesh(tieGeo, tieMat, tieCount);
  tieInst.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const startX = -totalLength * 0.5 + 0.31;
  for (let i = 0; i < tieCount; i++) {
    dummy.position.set(startX + i * 0.62, 0.025, 0);
    dummy.rotation.set(0, ((i % 3) - 1) * 0.012, 0);
    dummy.updateMatrix();
    tieInst.setMatrixAt(i, dummy.matrix);
  }
  tieInst.instanceMatrix.needsUpdate = true;
  tieInst.computeBoundingSphere();
  group.add(tieInst);

  // Twin steel running rails cleanly atop crossties (top at 0.052m)
  for (const rz of [-0.52, 0.52]) {
    const railBase = new THREE.Mesh(new THREE.BoxGeometry(totalLength, 0.008, 0.065), railMat);
    railBase.position.set(0, 0.036, rz);
    const railHead = new THREE.Mesh(new THREE.BoxGeometry(totalLength, 0.016, 0.038), railMat);
    railHead.position.set(0, 0.044, rz);
    railHead.receiveShadow = true;
    group.add(railBase, railHead);
  }

  // Yellow third-rail power warning conduit beside south rail
  const thirdRail = new THREE.Mesh(new THREE.BoxGeometry(totalLength * 0.96, 0.022, 0.042), insulatorMat);
  thirdRail.position.set(0, 0.033, 0.78);
  group.add(thirdRail);

  return group;
}

/**
 * 17. Riveted Steel Subway Station Platform Column (Pilar de Plataforma, pivot at y=0)
 */
export function createSubwayColumn(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3b4248,
      roughness: 0.48,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const hazardMat = makeStd(
    {
      color: 0xc99628,
      roughness: 0.55,
      metalness: 0.15,
    },
    isSoftwareGl,
  );

  // Concrete pedestal plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.44), steelMat);
  plinth.position.y = 0.12;
  plinth.castShadow = !isSoftwareGl;
  plinth.receiveShadow = true;

  // Steel H-beam column shaft (web + 2 flanges)
  const web = new THREE.Mesh(new THREE.BoxGeometry(0.06, WALL_HEIGHT - 0.36, 0.24), steelMat);
  web.position.y = 0.24 + (WALL_HEIGHT - 0.36) * 0.5;
  web.castShadow = !isSoftwareGl;
  for (const fx of [-0.11, 0.11]) {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.05, WALL_HEIGHT - 0.36, 0.28), steelMat);
    flange.position.set(fx, 0.24 + (WALL_HEIGHT - 0.36) * 0.5, 0);
    flange.castShadow = !isSoftwareGl;
    group.add(flange);
  }

  // Yellow safety band at chest level
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.3), hazardMat);
  band.position.y = 1.28;

  // Riveted capital bracket at ceiling
  const capital = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.46), steelMat);
  capital.position.y = WALL_HEIGHT - 0.08;

  group.add(plinth, web, band, capital);
  addContactShadow(group, textures, 0.42, 0.56);
  return group;
}

/**
 * 18. Walkable Abandoned Subway Train Car ("Vagão de Metrô", centered at x=0, z=0, y=0)
 * Open sliding side doors on both North (-Z) and South (+Z) walls let the player walk straight through!
 */
export interface SubwayCarRig {
  group: THREE.Group;
  bulbMat: THREE.MeshStandardMaterial;
  localWallBoxes: ClosedDoorBox[];
  interiorLightOffset: THREE.Vector3;
}

export function createSubwayCar(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
  lengthCells = 4,
  cellSize = CELL_SIZE,
): SubwayCarRig {
  const group = new THREE.Group();
  const totalLen = Math.max(cellSize * 3, lengthCells * cellSize - 0.28);
  const carHalfLen = totalLen * 0.5;
  const carWidth = 2.12;
  const carHalfW = carWidth * 0.5;
  const floorY = 0.115;
  const carHeight = 2.48;

  const hullMat = makeStd(
    {
      map: textures.trainLiveryMap,
      roughnessMap: textures.metalRoughness,
      color: 0xc2c8ce,
      roughness: 0.44,
      metalness: 0.78,
    },
    isSoftwareGl,
  );
  const frameMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x2c3238,
      roughness: 0.55,
      metalness: 0.84,
    },
    isSoftwareGl,
  );
  const interiorMat = makeStd(
    {
      color: 0x727874,
      roughness: 0.72,
      metalness: 0.18,
      side: THREE.DoubleSide,
    },
    isSoftwareGl,
  );
  const floorMat = makeStd(
    {
      map: textures.floorMap,
      roughnessMap: textures.floorRoughness,
      color: 0x3b4248,
      roughness: 0.52,
      metalness: 0.15,
    },
    isSoftwareGl,
  );
  const seatMat = makeStd(
    {
      color: 0x7b2d24,
      roughness: 0.62,
      metalness: 0.08,
    },
    isSoftwareGl,
  );
  const chromeMat = makeStd(
    {
      color: 0xbac2c8,
      roughness: 0.22,
      metalness: 0.92,
    },
    isSoftwareGl,
  );
  const glassMat = makeStd(
    {
      color: 0x728a94,
      roughness: 0.16,
      metalness: 0.22,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
    },
    isSoftwareGl,
  );
  const bulbMat = makeStd(
    {
      color: 0xe8f6ff,
      emissive: 0xbce6ff,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    },
    isSoftwareGl,
  );
  const headlightMat = makeStd(
    {
      color: 0xffd2a0,
      emissive: 0xaa3020,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    },
    isSoftwareGl,
  );

  // 1. Walkable subway car interior floor slab (low sill so player walks right in from platform)
  const carFloor = new THREE.Mesh(new THREE.BoxGeometry(totalLen, 0.05, carWidth), floorMat);
  carFloor.position.set(0, floorY - 0.025, 0);
  carFloor.receiveShadow = true;
  group.add(carFloor);

  // 2. Dual Bogie Trucks & Steel Wheelsets resting along outer side skirts
  for (const bx of [-carHalfLen + 1.55, carHalfLen - 1.55]) {
    const bogieFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.07, 1.38), frameMat);
    bogieFrame.position.set(bx, 0.045, 0);
    group.add(bogieFrame);
    for (const wx of [-0.52, 0.52]) {
      for (const wz of [-0.66, 0.66]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), frameMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(bx + wx, 0.18, wz);
        group.add(wheel);
      }
    }
  }

  // 3. Arched Corrugated Metal Roof + Overhead HVAC Pods
  const roof = new THREE.Mesh(new THREE.BoxGeometry(totalLen + 0.06, 0.14, carWidth + 0.1), frameMat);
  roof.position.set(0, floorY + carHeight + 0.06, 0);
  roof.castShadow = !isSoftwareGl;
  roof.receiveShadow = true;
  group.add(roof);

  for (const hx of [-totalLen * 0.25, totalLen * 0.25]) {
    const hvac = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.18, 1.15), hullMat);
    hvac.position.set(hx, floorY + carHeight + 0.2, 0);
    group.add(hvac);
  }

  // Interior overhead fluorescent ceiling strip
  const lightStrip = new THREE.Mesh(new THREE.BoxGeometry(totalLen * 0.68, 0.04, 0.24), bulbMat);
  lightStrip.position.set(0, floorY + carHeight - 0.03, 0);
  group.add(lightStrip);

  // 4. End Cab Bulkheads (West -X & East +X ends, with front window & twin dim red/amber marker lamps)
  const localWallBoxes: ClosedDoorBox[] = [];
  const endWallThick = 0.16;
  for (const endSign of [-1, 1]) {
    const ex = endSign * (carHalfLen - endWallThick * 0.5);
    const lowerEnd = new THREE.Mesh(new THREE.BoxGeometry(endWallThick, 1.05, carWidth), hullMat);
    lowerEnd.position.set(ex, floorY + 0.525, 0);
    lowerEnd.castShadow = !isSoftwareGl;
    lowerEnd.receiveShadow = true;
    group.add(lowerEnd);

    const upperEnd = new THREE.Mesh(new THREE.BoxGeometry(endWallThick, 0.55, carWidth), hullMat);
    upperEnd.position.set(ex, floorY + carHeight - 0.275, 0);
    group.add(upperEnd);

    for (const pz of [-carHalfW + 0.22, 0, carHalfW - 0.22]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(endWallThick, 0.92, 0.24), frameMat);
      pillar.position.set(ex, floorY + 1.48, pz);
      group.add(pillar);
    }

    const cabGlass = new THREE.Mesh(new THREE.PlaneGeometry(carWidth - 0.5, 0.88), glassMat);
    cabGlass.rotation.y = Math.PI / 2;
    cabGlass.position.set(ex, floorY + 1.48, 0);
    group.add(cabGlass);

    for (const lz of [-0.62, 0.62]) {
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10), headlightMat);
      lamp.rotation.z = Math.PI / 2;
      lamp.position.set(ex + endSign * 0.07, floorY + 0.72, lz);
      group.add(lamp);
    }

    localWallBoxes.push({
      minX: ex - endWallThick * 0.65,
      maxX: ex + endWallThick * 0.65,
      minZ: -carHalfW - 0.05,
      maxZ: carHalfW + 0.05,
    });
  }

  // 5. Side Walls with TWO wide Open Sliding Doorways per side (walk-through design!)
  const doorHalfSpan = 0.76; // 1.52m wide open doorway
  const doorCenters = [-totalLen * 0.24, totalLen * 0.24];
  const wallStart = -carHalfLen + endWallThick;
  const wallEnd = carHalfLen - endWallThick;
  const solidSpans: [number, number][] = [
    [wallStart, doorCenters[0] - doorHalfSpan],
    [doorCenters[0] + doorHalfSpan, doorCenters[1] - doorHalfSpan],
    [doorCenters[1] + doorHalfSpan, wallEnd],
  ];

  const wallThick = 0.1;
  for (const sideSign of [-1, 1]) {
    const wz = sideSign * (carHalfW - wallThick * 0.5);

    // Continuous top header beam running full length above sliding doors
    const header = new THREE.Mesh(new THREE.BoxGeometry(totalLen - endWallThick * 2, 0.44, wallThick), hullMat);
    header.position.set(0, floorY + carHeight - 0.22, wz);
    header.castShadow = !isSoftwareGl;
    group.add(header);

    // Solid side wall segments between doorways (lower body + window sill + cracked glass + passenger bench)
    for (let si = 0; si < solidSpans.length; si++) {
      const [x0, x1] = solidSpans[si];
      const segLen = x1 - x0;
      if (segLen < 0.25) continue;
      const segCx = (x0 + x1) * 0.5;

      // Lower steel side hull
      const lower = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.96, wallThick), hullMat);
      lower.position.set(segCx, floorY + 0.48, wz);
      lower.castShadow = !isSoftwareGl;
      lower.receiveShadow = true;
      group.add(lower);

      // Left & right window mullions
      for (const mx of [x0 + 0.08, x1 - 0.08]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.08, wallThick + 0.02), frameMat);
        mullion.position.set(mx, floorY + 1.5, wz);
        group.add(mullion);
      }

      // Cracked tinted window pane
      if (segLen > 0.45) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(segLen - 0.28, 0.94), glassMat);
        win.position.set(segCx, floorY + 1.5, wz);
        group.add(win);
      }

      // Interior molded passenger bench facing center aisle
      if (segLen > 0.85) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.24, 0.1, 0.42), seatMat);
        bench.position.set(segCx, floorY + 0.42, wz - sideSign * 0.25);
        const backRest = new THREE.Mesh(new THREE.BoxGeometry(segLen - 0.24, 0.46, 0.07), seatMat);
        backRest.position.set(segCx, floorY + 0.68, wz - sideSign * 0.08);
        group.add(bench, backRest);
      }

      // Register collision box for solid wall section (doorways left completely clear!)
      localWallBoxes.push({
        minX: x0,
        maxX: x1,
        minZ: wz - wallThick * 0.85,
        maxZ: wz + wallThick * 0.85,
      });
    }

    // Half-retracted sliding door panel beside each doorway opening
    for (const dcx of doorCenters) {
      const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.98, 0.05), interiorMat);
      doorLeaf.position.set(dcx - doorHalfSpan - 0.26, floorY + 1.02, wz - sideSign * 0.06);
      group.add(doorLeaf);
    }
  }

  // 6. Interior Center-Aisle Vertical Stanchion Poles & Overhead Grab Rails + Instanced Hanging Straps
  const strapCountPerRail = Math.max(4, lengthCells * 2);
  const strapGeo = new THREE.BoxGeometry(0.025, 0.18, 0.018);
  const strapInst = new THREE.InstancedMesh(strapGeo, frameMat, strapCountPerRail * 2);
  const sDummy = new THREE.Object3D();
  let sIdx = 0;

  for (const railZ of [-0.36, 0.36]) {
    const grabRail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, totalLen - 1.4, 8), chromeMat);
    grabRail.rotation.z = Math.PI / 2;
    grabRail.position.set(0, floorY + 2.02, railZ);
    group.add(grabRail);

    for (let s = 0; s < strapCountPerRail; s++) {
      const sx = -carHalfLen + 1.1 + (s / Math.max(1, strapCountPerRail - 1)) * (totalLen - 2.2);
      sDummy.position.set(sx, floorY + 1.91, railZ);
      sDummy.updateMatrix();
      strapInst.setMatrixAt(sIdx++, sDummy.matrix);
    }
  }
  strapInst.instanceMatrix.needsUpdate = true;
  strapInst.computeBoundingSphere();
  group.add(strapInst);

  for (const px of [-totalLen * 0.36, 0, totalLen * 0.36]) {
    for (const pz of [-0.36, 0.36]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, carHeight - 0.06, 8), chromeMat);
      pole.position.set(px, floorY + carHeight * 0.5, pz);
      group.add(pole);
    }
  }

  // Interior route strip placards above center aisle & cab end
  const routeMat = makeStd(
    {
      map: textures.posterAnatomyMap,
      roughness: 0.45,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );
  const cabRouteBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.66), routeMat);
  cabRouteBoard.rotation.y = Math.PI / 2;
  cabRouteBoard.position.set(-carHalfLen + endWallThick + 0.015, floorY + 1.48, 0);
  group.add(cabRouteBoard);

  return {
    group,
    bulbMat,
    localWallBoxes,
    interiorLightOffset: new THREE.Vector3(0, floorY + carHeight - 0.25, 0),
  };
}

/**
 * 19. First-Person Composite Tactical Flashlight Viewmodel (camera-attached)
 */
export interface ViewmodelFlashlightRig {
  group: THREE.Group;
  lensMat: THREE.MeshStandardMaterial;
  ringMat: THREE.MeshStandardMaterial;
}

export function createViewmodelFlashlight(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): ViewmodelFlashlightRig {
  const group = new THREE.Group();

  const bodyMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x1e2228,
      roughness: 0.38,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const gripMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x121418,
      roughness: 0.82,
      metalness: 0.35,
    },
    isSoftwareGl,
  );
  const bezelMat = makeStd(
    {
      map: textures.metalMap,
      color: 0x424952,
      roughness: 0.32,
      metalness: 0.92,
    },
    isSoftwareGl,
  );
  const brassMat = makeStd(
    {
      color: 0x9b8248,
      roughness: 0.36,
      metalness: 0.86,
    },
    isSoftwareGl,
  );
  const lensMat = makeStd(
    {
      color: 0xfef4dc,
      emissive: 0xffe4ad,
      emissiveIntensity: 2.2,
      roughness: 0.14,
      metalness: 0.08,
    },
    isSoftwareGl,
  );
  const ringMat = makeStd(
    {
      color: 0x5ef2ff,
      emissive: 0x2ec8d6,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    },
    isSoftwareGl,
  );

  // Orient barrel along -Z toward view direction (length ~0.27m)
  const rigRoot = new THREE.Group();
  rigRoot.rotation.x = Math.PI / 2;
  group.add(rigRoot);

  // Rubberized knurled main grip shaft
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.023, 0.15, 14), gripMat);
  barrel.position.y = 0.015;
  rigRoot.add(barrel);

  // Machined grip ribs
  for (const gy of [-0.04, -0.015, 0.01, 0.035]) {
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0245, 0.01, 14), bodyMat);
    rib.position.y = gy;
    rigRoot.add(rib);
  }

  // Tail-cap & brass lanyard collar
  const tailCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.03, 14), bodyMat);
  tailCap.position.y = 0.095;
  const tailRing = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0245, 0.006, 14), brassMat);
  tailRing.position.y = 0.078;
  rigRoot.add(tailCap, tailRing);

  // Side power switch + status LED ring
  const switchBase = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.028, 0.014), bodyMat);
  switchBase.position.set(0, -0.05, -0.024);
  const switchBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 10), brassMat);
  switchBtn.rotation.x = Math.PI / 2;
  switchBtn.position.set(0, -0.05, -0.031);
  const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0022, 6, 16), ringMat);
  statusRing.rotation.x = Math.PI / 2;
  statusRing.position.y = -0.062;
  rigRoot.add(switchBase, switchBtn, statusRing);

  // Ribbed heatsink collar + flared tactical crown bezel
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.024, 0.034, 14), bodyMat);
  collar.position.y = -0.076;
  rigRoot.add(collar);

  for (const fy of [-0.068, -0.078, -0.088]) {
    const fin = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.0025, 6, 16), bezelMat);
    fin.rotation.x = Math.PI / 2;
    fin.position.y = fy;
    rigRoot.add(fin);
  }

  const headHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.044, 14), bezelMat);
  headHousing.position.y = -0.114;
  rigRoot.add(headHousing);

  // Recessed chrome reflector rim & glowing lens disk
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.0035, 8, 18), bezelMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.136;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 16), lensMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.y = -0.133;
  rigRoot.add(rim, lens);

  // Ensure viewmodel never self-shadows or casts blocky silhouettes onto the scene flashlight
  group.traverse((obj) => {
    obj.castShadow = false;
    obj.receiveShadow = false;
  });

  return { group, lensMat, ringMat };
}

/**
 * 20. Flickering Overhead Subway Exit Direction Sign ("SAÍDA · EMERGÊNCIA")
 */
export interface ExitDirectionSignRig {
  group: THREE.Group;
  signMat: THREE.MeshStandardMaterial;
}

export function createExitDirectionSign(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): ExitDirectionSignRig {
  const group = new THREE.Group();
  const frameMat = makeStd(
    {
      map: textures.metalMap,
      color: 0x22262b,
      roughness: 0.54,
      metalness: 0.78,
    },
    isSoftwareGl,
  );
  const signMat = makeStd(
    {
      map: textures.exitSignMap,
      emissiveMap: textures.exitSignMap,
      emissive: 0xff4c3b,
      emissiveIntensity: 1.7,
      roughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );

  for (const sx of [-0.36, 0.36]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 6), frameMat);
    rod.position.set(sx, WALL_HEIGHT - 0.21, 0);
    group.add(rod);
  }

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.32, 0.08), frameMat);
  box.position.set(0, WALL_HEIGHT - 0.54, 0);
  group.add(box);

  const faceGeo = new THREE.PlaneGeometry(0.88, 0.26);
  const front = new THREE.Mesh(faceGeo, signMat);
  front.position.set(0, WALL_HEIGHT - 0.54, 0.048);
  const back = new THREE.Mesh(faceGeo, signMat);
  back.rotation.y = Math.PI;
  back.position.set(0, WALL_HEIGHT - 0.54, -0.048);
  group.add(front, back);

  return { group, signMat };
}

/**
 * 21. Dark Subway Tunnel End Portal Archway + Steel Track Buffer Stop + Marker Lamps
 * (rotY = Math.PI/2 faces East along +X; -Math.PI/2 faces West along -X)
 */
export function createTunnelPortal(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = makeStd(
    {
      map: textures.stoneBrickMap,
      normalMap: textures.stoneBrickNormal,
      color: 0x3b4046,
      roughness: 0.92,
      metalness: 0.08,
    },
    isSoftwareGl,
  );
  const steelMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x34383e,
      roughness: 0.55,
      metalness: 0.85,
    },
    isSoftwareGl,
  );
  const voidMat = new THREE.MeshBasicMaterial({
    color: 0x010203,
  });
  const markerMat = makeStd(
    {
      color: 0xff2c20,
      emissive: 0xff261a,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    },
    isSoftwareGl,
  );
  const hazardMat = makeStd(
    {
      color: 0xc99628,
      roughness: 0.55,
      metalness: 0.2,
    },
    isSoftwareGl,
  );

  // Heavy concrete tunnel portal frame flush against the track end wall
  for (const px of [-1.02, 1.02]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.32, WALL_HEIGHT - 0.04, 0.36), concreteMat);
    pier.position.set(px, (WALL_HEIGHT - 0.04) * 0.5, 0.16);
    pier.receiveShadow = true;
    group.add(pier);
  }
  const archHeader = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.44, 0.38), concreteMat);
  archHeader.position.set(0, WALL_HEIGHT - 0.24, 0.17);
  group.add(archHeader);

  // Pitch-black recessed tunnel void plane so the tunnel reads as continuing into darkness
  const darkVoid = new THREE.Mesh(new THREE.PlaneGeometry(1.88, WALL_HEIGHT - 0.42), voidMat);
  darkVoid.position.set(0, (WALL_HEIGHT - 0.42) * 0.5, 0.04);
  group.add(darkVoid);

  // Yellow & black clearance beam + red tunnel marker lamps
  const warnBeam = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.1, 0.08), hazardMat);
  warnBeam.position.set(0, 2.58, 0.34);
  group.add(warnBeam);

  for (const lx of [-0.72, 0.72]) {
    const lampHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), steelMat);
    lampHousing.rotation.x = Math.PI / 2;
    lampHousing.position.set(lx, 2.42, 0.36);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), markerMat);
    bulb.position.set(lx, 2.42, 0.4);
    group.add(lampHousing, bulb);
  }

  // Steel railway end buffer stop across the twin rails
  const bufferCross = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.12), hazardMat);
  bufferCross.position.set(0, 0.62, 0.54);
  group.add(bufferCross);
  for (const bx of [-0.52, 0.52]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.1), steelMat);
    leg.position.set(bx, 0.32, 0.46);
    leg.rotation.x = 0.28;
    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 10), steelMat);
    bumper.rotation.x = Math.PI / 2;
    bumper.position.set(bx, 0.62, 0.62);
    group.add(leg, bumper);
  }

  return group;
}

/**
 * 22. Blocked Subway Street Exit Stairway / Escalator with Half-Pulled Shutter & Hazard Tape
 * (back flush near z=0, extends outward toward +Z)
 */
export function createBlockedStairway(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const concreteMat = makeStd(
    {
      map: textures.stoneBrickMap,
      normalMap: textures.stoneBrickNormal,
      color: 0x454a50,
      roughness: 0.9,
      metalness: 0.06,
    },
    isSoftwareGl,
  );
  const treadMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x3b4046,
      roughness: 0.78,
      metalness: 0.48,
    },
    isSoftwareGl,
  );
  const chromeMat = makeStd(
    {
      map: textures.metalMap,
      color: 0x8d969e,
      roughness: 0.34,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const shutterMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x4d5258,
      roughness: 0.65,
      metalness: 0.82,
    },
    isSoftwareGl,
  );
  const darkVoidMat = new THREE.MeshBasicMaterial({ color: 0x050709 });
  const tapeMat = makeStd(
    {
      map: textures.hazardTapeMap,
      roughness: 0.48,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );

  // Dark upper stairwell recess backdrop
  const recess = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.75), darkVoidMat);
  recess.position.set(0, 1.4, 0.04);
  group.add(recess);

  // Concrete side walls / balustrades flanking the 7 rising steps
  for (const sx of [-0.68, 0.68]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.06, 1.1), concreteMat);
    cheek.position.set(sx, 0.53, 0.57);
    cheek.castShadow = !isSoftwareGl;
    cheek.receiveShadow = true;
    group.add(cheek);

    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.85, 0.32), concreteMat);
    upperWall.position.set(sx, 1.98, 0.22);
    group.add(upperWall);

    // Angled brushed steel handrail rising with the flight
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 8), chromeMat);
    rail.rotation.x = Math.PI / 2 + 0.56;
    rail.position.set(sx, 1.28, 0.58);
    group.add(rail);
  }

  // Overhead arch lintel
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.26, 0.92), concreteMat);
  lintel.position.set(0, 2.78, 0.48);
  group.add(lintel);

  // 7 ribbed metal-edged concrete steps climbing toward the upper recess
  const stepCount = 7;
  for (let i = 0; i < stepCount; i++) {
    const stepH = 0.16;
    const stepD = 0.135;
    const yCenter = (i + 0.5) * stepH;
    const zCenter = 1.05 - i * stepD;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.24, stepH, stepD + 0.04), concreteMat);
    riser.position.set(0, yCenter * 0.5 + i * stepH * 0.5, zCenter);
    riser.receiveShadow = true;
    const nosing = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.028, 0.04), treadMat);
    nosing.position.set(0, (i + 1) * stepH - 0.012, zCenter + stepD * 0.5);
    group.add(riser, nosing);
  }

  // Half-pulled corrugated security shutter gate with slatted ribs
  const shutterBody = new THREE.Mesh(new THREE.BoxGeometry(1.28, 1.26, 0.045), shutterMat);
  shutterBody.position.set(0, 2.02, 0.88);
  shutterBody.castShadow = !isSoftwareGl;
  group.add(shutterBody);

  for (let ry = 1.48; ry <= 2.55; ry += 0.15) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.27, 0.024, 0.062), shutterMat);
    slat.position.set(0, ry, 0.88);
    group.add(slat);
  }
  const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.075), chromeMat);
  bottomBar.position.set(0, 1.39, 0.88);
  group.add(bottomBar);

  // Crossbar caution barrier + yellow/black ACESSO INTERDITADO tape
  for (const px of [-0.58, 0.58]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.08, 0.055), shutterMat);
    post.position.set(px, 0.54, 1.06);
    group.add(post);
  }
  const barrierCore = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.13, 0.045), shutterMat);
  barrierCore.position.set(0, 0.96, 1.06);
  const tapeFront = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.115), tapeMat);
  tapeFront.position.set(0, 0.96, 1.086);
  group.add(barrierCore, tapeFront);

  addContactShadow(group, textures, 0.9, 0.5);
  return group;
}

/**
 * 23. Automated Subway Ticket Vending Machine with Backlit CRT Screen
 * (back flush near z=0, faces +Z)
 */
export function createTicketMachine(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x222c38,
      roughness: 0.52,
      metalness: 0.65,
    },
    isSoftwareGl,
  );
  const trimMat = makeStd(
    {
      map: textures.metalMap,
      color: 0x5c646d,
      roughness: 0.36,
      metalness: 0.88,
    },
    isSoftwareGl,
  );
  const screenMat = makeStd(
    {
      map: textures.ticketScreenMap,
      emissiveMap: textures.ticketScreenMap,
      emissive: 0x6ce8ff,
      emissiveIntensity: 0.72,
      roughness: 0.22,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );
  const ledMat = makeStd(
    {
      color: 0xffa438,
      emissive: 0xff8c1a,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    },
    isSoftwareGl,
  );

  // Main upright steel cabinet
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.82, 0.46), bodyMat);
  cabinet.position.set(0, 0.91, 0.26);
  cabinet.castShadow = !isSoftwareGl;
  cabinet.receiveShadow = true;
  group.add(cabinet);

  // Protective top hood visor
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.56), trimMat);
  canopy.position.set(0, 1.84, 0.3);
  canopy.rotation.x = 0.06;
  group.add(canopy);

  // Recessed screen bezel & glowing display
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.04), trimMat);
  bezel.position.set(0, 1.36, 0.48);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.35), screenMat);
  screen.position.set(0, 1.36, 0.504);
  group.add(bezel, screen);

  // Sloped keypad & contactless card reader shelf
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.07, 0.14), trimMat);
  shelf.position.set(0, 1.0, 0.52);
  shelf.rotation.x = 0.24;
  const readerPad = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.025), bodyMat);
  readerPad.position.set(0.2, 1.08, 0.5);
  const readerLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.015), ledMat);
  readerLed.position.set(0.2, 1.115, 0.515);
  group.add(shelf, readerPad, readerLed);

  // Lower stainless ticket/coin pickup hopper
  const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.05), trimMat);
  hopper.position.set(-0.08, 0.58, 0.48);
  const slotVoid = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.09, 0.02),
    new THREE.MeshBasicMaterial({ color: 0x05070a }),
  );
  slotVoid.position.set(-0.08, 0.57, 0.502);
  group.add(hopper, slotVoid);

  addContactShadow(group, textures, 0.62, 0.52);
  return group;
}

/**
 * 24. Illuminated Wall-Mounted Subway Line 04 Route Map Lightbox
 * (back flush near z=0, faces +Z)
 */
export function createLitMetroMap(
  textures: SanatoriumTextures,
  isSoftwareGl: boolean,
): THREE.Group {
  const group = new THREE.Group();
  const frameMat = makeStd(
    {
      map: textures.metalMap,
      roughnessMap: textures.metalRoughness,
      color: 0x4b525a,
      roughness: 0.42,
      metalness: 0.84,
    },
    isSoftwareGl,
  );
  const mapMat = makeStd(
    {
      map: textures.metroRouteMap,
      emissiveMap: textures.metroRouteMap,
      emissive: 0xdff4ff,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    },
    isSoftwareGl,
  );

  // Brushed aluminum wall lightbox frame
  const housing = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.78, 0.085), frameMat);
  housing.position.set(0, 1.62, 0.048);
  housing.castShadow = !isSoftwareGl;
  group.add(housing);

  // Top power conduit pipe to ceiling
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.15, 6), frameMat);
  conduit.position.set(0, 2.55, 0.032);
  group.add(conduit);

  // Backlit Line 04 map glass face
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.68), mapMat);
  face.position.set(0, 1.62, 0.095);
  group.add(face);

  return group;
}

