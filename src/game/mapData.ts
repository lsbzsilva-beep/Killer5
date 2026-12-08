export const MAP_ROWS = [
  '1111111111111111111111',
  '1000010000000010000001',
  '1000000000000000000001',
  '1000010000000010000001',
  '1101111101111111101111',
  '1000000000000000000001',
  '1000010000000000000001',
  '1000000000000000000001',
  '1000000000000000000001',
  '1000000000000000000001',
  '1000010000000000000001',
  '1101111110111111101111',
  '1000010000000010000001',
  '1000000000000000000001',
  '1000010000000010000001',
  '1000010000000010000001',
  '1111111111111111111111',
] as const;

export const MAP_WIDTH = 22;
export const MAP_HEIGHT = 17;
export const CELL_SIZE = 2.4;
export const WALL_HEIGHT = 3.1;

export const LEVEL_STORAGE_KEY = 'blackwood_subway_level_v3';

export interface DoorPlacement {
  id: string;
  gridX: number;
  gridZ: number;
  /** 'ew' = hallway runs East-West (jambs North/South); 'ns' = hallway runs North-South (jambs West/East) */
  axis: 'ew' | 'ns';
  label: string;
}

export const DOOR_PLACEMENTS: DoorPlacement[] = [
  { id: 'door-start-e', gridX: 5, gridZ: 2, axis: 'ew', label: 'Portão (Cabine Controle)' },
  { id: 'door-start-s', gridX: 2, gridZ: 4, axis: 'ns', label: 'Portão (Saguão Oeste)' },
  { id: 'door-sub-w', gridX: 14, gridZ: 2, axis: 'ew', label: 'Portão (Subestação)' },
  { id: 'door-sub-s', gridX: 17, gridZ: 4, axis: 'ns', label: 'Portão (Via 01 Norte)' },
  { id: 'door-bill-n', gridX: 2, gridZ: 11, axis: 'ns', label: 'Portão (Bilheteria)' },
  { id: 'door-bill-e', gridX: 5, gridZ: 13, axis: 'ew', label: 'Portão (Sala Técnica)' },
  { id: 'door-tech-e', gridX: 14, gridZ: 13, axis: 'ew', label: 'Portão (Saguão Saída)' },
  { id: 'door-exit-n', gridX: 17, gridZ: 11, axis: 'ns', label: 'Portão (Via 02 Leste)' },
];

export interface TrainCarPlacement {
  id: string;
  /** Center position in grid cell coordinates */
  x: number;
  z: number;
  lengthCells: number;
  label: string;
}

export const TRAIN_CAR_PLACEMENTS: TrainCarPlacement[] = [
  { id: 'train-n1', x: 9.5, z: 6.5, lengthCells: 4, label: 'Vagão 401 (Via 01)' },
  { id: 'train-n2', x: 16.5, z: 6.5, lengthCells: 4, label: 'Vagão 402 (Via 01)' },
  { id: 'train-s1', x: 9.5, z: 10.5, lengthCells: 4, label: 'Vagão 403 (Via 02)' },
  { id: 'train-s2', x: 16.5, z: 10.5, lengthCells: 4, label: 'Vagão 404 (Via 02)' },
];

export interface PropPlacement {
  x: number;
  z: number;
  rotY?: number;
  kind:
    | 'lamp'
    | 'chair'
    | 'gurney'
    | 'pipe'
    | 'battery'
    | 'medkit'
    | 'iv'
    | 'cabinet'
    | 'window'
    | 'breaker'
    | 'escalator'
    | 'ticketMachine'
    | 'routeMap';
  id: string;
}

export interface WallArtPlacement {
  x: number;
  z: number;
  rotY: number;
  kind: 'notice' | 'anatomy' | 'graffiti';
}

export interface FloorStainPlacement {
  x: number;
  z: number;
  rotY: number;
  scale: number;
}

export const LAMP_PLACEMENTS: PropPlacement[] = [
  { id: 'lamp-1', x: 2.5, z: 2.3, kind: 'lamp' },    // Cabine Controle
  { id: 'lamp-2', x: 9.5, z: 2.2, kind: 'lamp' },    // Corredor Norte / Escada Rua
  { id: 'lamp-3', x: 17.5, z: 2.2, kind: 'lamp' },   // Subestação Elétrica
  { id: 'lamp-4', x: 3.0, z: 7.5, kind: 'lamp' },    // Saguão de Catracas Oeste
  { id: 'lamp-5', x: 8.5, z: 8.5, kind: 'lamp' },    // Plataforma Central (Oeste)
  { id: 'lamp-6', x: 14.5, z: 8.5, kind: 'lamp' },   // Plataforma Central (Centro)
  { id: 'lamp-7', x: 19.2, z: 8.5, kind: 'lamp' },   // Plataforma Central (Leste)
  { id: 'lamp-8', x: 2.5, z: 13.5, kind: 'lamp' },   // Bilheteria
  { id: 'lamp-9', x: 9.5, z: 13.5, kind: 'lamp' },   // Sala Técnica Sul
  { id: 'lamp-10', x: 18.0, z: 14.0, kind: 'lamp' }, // Saguão Saída Leste
];

export const PROP_PLACEMENTS: PropPlacement[] = [
  // Cabine de Controle (Spawn)
  { id: 'gurney-start', x: 1.75, z: 1.75, rotY: 0, kind: 'gurney' },
  { id: 'chair-start', x: 3.4, z: 3.3, rotY: -2.4, kind: 'chair' },
  { id: 'map-start', x: 1.0, z: 2.8, rotY: Math.PI / 2, kind: 'routeMap' },

  // Corredor Norte / Acesso Rua Interditado
  { id: 'esc-north', x: 9.8, z: 1.0, rotY: 0, kind: 'escalator' },
  { id: 'tkt-n1', x: 7.5, z: 1.0, rotY: 0, kind: 'ticketMachine' },
  { id: 'tkt-n2', x: 12.2, z: 1.0, rotY: 0, kind: 'ticketMachine' },
  { id: 'map-north', x: 11.1, z: 1.0, rotY: 0, kind: 'routeMap' },
  { id: 'cabinet-hall', x: 13.5, z: 1.22, rotY: 0, kind: 'cabinet' },

  // Subestação Elétrica (Nordeste)
  { id: 'gurney-sub', x: 19.6, z: 2.8, rotY: Math.PI / 2, kind: 'gurney' },
  { id: 'cabinet-sub', x: 15.8, z: 1.22, rotY: 0, kind: 'cabinet' },

  // Saguão Oeste & Linha de Catracas rumo à Plataforma Central
  { id: 'esc-west', x: 1.0, z: 6.5, rotY: Math.PI / 2, kind: 'escalator' },
  { id: 'tkt-w1', x: 1.0, z: 8.2, rotY: Math.PI / 2, kind: 'ticketMachine' },
  { id: 'tkt-w2', x: 1.0, z: 9.2, rotY: Math.PI / 2, kind: 'ticketMachine' },
  { id: 'map-west', x: 1.0, z: 5.2, rotY: Math.PI / 2, kind: 'routeMap' },
  { id: 'iv-1', x: 5.9, z: 7.55, rotY: Math.PI / 2, kind: 'iv' },
  { id: 'iv-2', x: 5.9, z: 8.35, rotY: Math.PI / 2, kind: 'iv' },
  { id: 'iv-3', x: 5.9, z: 9.15, rotY: Math.PI / 2, kind: 'iv' },
  { id: 'iv-4', x: 5.9, z: 9.85, rotY: Math.PI / 2, kind: 'iv' },

  // Plataforma Central em Ilha (entre Via 01 z=6 e Via 02 z=10)
  { id: 'chair-pc1', x: 8.5, z: 8.15, rotY: Math.PI, kind: 'chair' },
  { id: 'chair-pc2', x: 13.5, z: 8.15, rotY: Math.PI, kind: 'chair' },
  { id: 'chair-pc3', x: 17.5, z: 8.15, rotY: Math.PI, kind: 'chair' },
  { id: 'chair-pc4', x: 11.2, z: 8.85, rotY: 0, kind: 'chair' },
  { id: 'chair-pc5', x: 15.5, z: 8.85, rotY: 0, kind: 'chair' },
  { id: 'map-plat-e', x: 21.0, z: 8.5, rotY: -Math.PI / 2, kind: 'routeMap' },

  // Bilheteria (Sudoeste) & Sala Técnica (Sul)
  { id: 'cabinet-key', x: 1.35, z: 13.5, rotY: Math.PI / 2, kind: 'cabinet' },
  { id: 'gurney-tech', x: 11.2, z: 13.5, rotY: 0.3, kind: 'gurney' },
  { id: 'cabinet-tech', x: 7.5, z: 12.22, rotY: 0, kind: 'cabinet' },

  // Saguão da Saída de Emergência (Sudeste)
  { id: 'esc-exit', x: 16.5, z: 16.0, rotY: Math.PI, kind: 'escalator' },
  { id: 'tkt-exit', x: 15.4, z: 16.0, rotY: Math.PI, kind: 'ticketMachine' },
  { id: 'map-exit', x: 21.0, z: 13.8, rotY: -Math.PI / 2, kind: 'routeMap' },
  { id: 'iv-5', x: 18.2, z: 14.5, rotY: 0, kind: 'iv' },
  { id: 'iv-6', x: 19.7, z: 14.5, rotY: 0, kind: 'iv' },

  // Tubulações industriais com vazamento de vapor
  { id: 'pipe-1', x: 1.0, z: 3.4, rotY: Math.PI / 2, kind: 'pipe' },
  { id: 'pipe-2', x: 21.0, z: 5.5, rotY: -Math.PI / 2, kind: 'pipe' },
  { id: 'pipe-3', x: 13.5, z: 5.0, rotY: 0, kind: 'pipe' },
  { id: 'pipe-4', x: 21.0, z: 9.5, rotY: -Math.PI / 2, kind: 'pipe' },
  { id: 'pipe-5', x: 6.0, z: 14.5, rotY: Math.PI / 2, kind: 'pipe' },

  // Grades de ventilação para a rua
  { id: 'window-1', x: 6.8, z: 1.0, rotY: 0, kind: 'window' },
  { id: 'window-2', x: 19.4, z: 1.0, rotY: 0, kind: 'window' },
  { id: 'window-3', x: 1.0, z: 10.2, rotY: Math.PI / 2, kind: 'window' },
  { id: 'window-4', x: 21.0, z: 12.4, rotY: -Math.PI / 2, kind: 'window' },
  { id: 'breaker-deco', x: 5.0, z: 5.0, rotY: 0, kind: 'breaker' },
];

export interface EmergencyLightPlacement {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

export const EMERGENCY_LIGHT_PLACEMENTS: EmergencyLightPlacement[] = [
  { id: 'em-start', x: 1.0, z: 2.0, rotY: Math.PI / 2 },
  { id: 'em-hall', x: 10.5, z: 1.0, rotY: 0 },
  { id: 'em-plat-n', x: 21.0, z: 5.5, rotY: -Math.PI / 2 },
  { id: 'em-plat-c', x: 21.0, z: 7.5, rotY: -Math.PI / 2 },
  { id: 'em-bill', x: 4.9, z: 13.5, rotY: -Math.PI / 2 },
  { id: 'em-exit', x: 21.0, z: 15.2, rotY: -Math.PI / 2 },
];

export const WALL_ART_PLACEMENTS: WallArtPlacement[] = [
  { x: 2.5, z: 1.0, rotY: 0, kind: 'notice' },
  { x: 8.6, z: 1.0, rotY: 0, kind: 'anatomy' },
  { x: 12.5, z: 4.0, rotY: Math.PI, kind: 'graffiti' },
  { x: 7.0, z: 5.0, rotY: 0, kind: 'notice' },
  { x: 15.2, z: 5.0, rotY: 0, kind: 'graffiti' },
  { x: 3.5, z: 12.0, rotY: 0, kind: 'notice' },
  { x: 11.5, z: 12.0, rotY: 0, kind: 'graffiti' },
  { x: 9.5, z: 16.0, rotY: Math.PI, kind: 'anatomy' },
  { x: 18.2, z: 16.0, rotY: Math.PI, kind: 'graffiti' },
];

export const FLOOR_STAIN_PLACEMENTS: FloorStainPlacement[] = [
  { x: 3.2, z: 2.4, rotY: 0.4, scale: 1.3 },
  { x: 3.8, z: 7.8, rotY: -0.3, scale: 1.7 },
  { x: 9.5, z: 6.5, rotY: 0.7, scale: 1.8 },
  { x: 12.5, z: 8.5, rotY: -0.5, scale: 1.9 },
  { x: 16.5, z: 10.5, rotY: 1.1, scale: 1.8 },
  { x: 2.4, z: 13.5, rotY: 0.9, scale: 1.5 },
  { x: 19.0, z: 15.0, rotY: -0.4, scale: 1.5 },
];

export const PICKUP_PLACEMENTS: PropPlacement[] = [
  { id: 'bat-1', x: 3.6, z: 1.6, kind: 'battery' },    // Cabine Controle
  { id: 'bat-2', x: 9.5, z: 6.5, kind: 'battery' },    // Dentro do Vagão 401!
  { id: 'bat-3', x: 16.5, z: 10.5, kind: 'battery' },  // Dentro do Vagão 404!
  { id: 'medkit-1', x: 19.4, z: 1.7, kind: 'medkit' }, // Subestação
  { id: 'medkit-2', x: 9.5, z: 10.5, kind: 'medkit' }, // Dentro do Vagão 403!
];

export interface LockerPlacement {
  id: string;
  x: number;
  z: number;
  rotY: number;
}

export const LOCKER_PLACEMENTS: LockerPlacement[] = [
  { id: 'locker-1', x: 3.8, z: 1.16, rotY: 0 },           // Cabine Controle
  { id: 'locker-2', x: 15.5, z: 1.16, rotY: 0 },          // Subestação
  { id: 'locker-3', x: 3.8, z: 5.16, rotY: 0 },           // Saguão Oeste
  { id: 'locker-4', x: 11.5, z: 8.5, rotY: Math.PI / 2 }, // Plataforma Central (Ilha)
  { id: 'locker-5', x: 1.16, z: 14.5, rotY: Math.PI / 2 },// Bilheteria
  { id: 'locker-6', x: 13.2, z: 15.84, rotY: Math.PI },   // Sala Técnica Sul
];

// Chave da Saída dentro da Bilheteria Oeste
export const KEY_SPAWN = {
  x: 2.4 * CELL_SIZE,
  z: 13.6 * CELL_SIZE,
  y: 0.72,
};

// Disjuntor Principal dentro da Subestação Elétrica (Nordeste)
export const BREAKER_PANEL_POS = {
  x: 17.5 * CELL_SIZE,
  z: 1.02 * CELL_SIZE,
  rotY: 0,
  interactX: 17.5 * CELL_SIZE,
  interactZ: 1.7 * CELL_SIZE,
};

// Jogador inicia dentro da Cabine de Controle (Noroeste)
export const PLAYER_SPAWN = {
  x: 2.5 * CELL_SIZE,
  z: 2.2 * CELL_SIZE,
  yaw: -Math.PI / 2,
};

// Assassino inicia na Plataforma Central / Sala Técnica Leste
export const CREATURE_SPAWN = {
  x: 16.5 * CELL_SIZE,
  z: 8.5 * CELL_SIZE,
};

export const EXIT_DOOR_CELL = {
  x: 19.5,
  z: 15.88,
  rotY: Math.PI,
  triggerX: 19.5 * CELL_SIZE,
  triggerZ: 15.45 * CELL_SIZE,
};

export interface PickupItemPlacement {
  id: string;
  x: number;
  z: number;
}

export const BOTTLE_PLACEMENTS: PickupItemPlacement[] = [
  { id: 'bottle-1', x: 2.3, z: 3.3 },
  { id: 'bottle-2', x: 8.2, z: 2.8 },
  { id: 'bottle-3', x: 16.5, z: 6.5 }, // Dentro do Vagão 402
  { id: 'bottle-4', x: 4.2, z: 8.5 },
  { id: 'bottle-5', x: 3.4, z: 14.5 },
  { id: 'bottle-6', x: 18.2, z: 13.2 },
];

export const ALARM_PLACEMENTS: PickupItemPlacement[] = [
  { id: 'alarm-1', x: 7.2, z: 5.4 },
  { id: 'alarm-2', x: 10.5, z: 8.5 },
  { id: 'alarm-3', x: 16.0, z: 8.5 },
  { id: 'alarm-4', x: 9.5, z: 14.2 },
];

export const GLASS_PATCH_PLACEMENTS: PickupItemPlacement[] = [
  { id: 'glass-1', x: 6.5, z: 2.5 },
  { id: 'glass-2', x: 4.5, z: 7.4 },
  { id: 'glass-3', x: 9.8, z: 8.5 },
  { id: 'glass-4', x: 14.5, z: 8.5 },
  { id: 'glass-5', x: 13.5, z: 5.5 },
  { id: 'glass-6', x: 8.5, z: 13.5 },
  { id: 'glass-7', x: 18.6, z: 13.8 },
];

export interface BarricadePlacement {
  id: string;
  gridX: number;
  gridZ: number;
  axis: 'ns' | 'ew';
}

export const BARRICADE_PLACEMENTS: BarricadePlacement[] = [
  { id: 'bar-1', gridX: 8, gridZ: 4, axis: 'ns' },
  { id: 'bar-2', gridX: 9, gridZ: 11, axis: 'ns' },
];

export const TRAP_PLACEMENTS: PickupItemPlacement[] = [
  { id: 'trap-1', x: 1.7, z: 3.3 },
  { id: 'trap-2', x: 12.2, z: 2.6 },
  { id: 'trap-3', x: 12.5, z: 8.5 },
  { id: 'trap-4', x: 10.5, z: 14.5 },
];

export const SEARCH_WAYPOINTS: { gx: number; gz: number }[] = [
  { gx: 2, gz: 2 },
  { gx: 9, gz: 2 },
  { gx: 17, gz: 2 },
  { gx: 3, gz: 7 },
  { gx: 9, gz: 6 },   // Dentro Vagão 401
  { gx: 16, gz: 6 },  // Dentro Vagão 402
  { gx: 8, gz: 8 },   // Plataforma Central Oeste
  { gx: 14, gz: 8 },  // Plataforma Central Leste
  { gx: 9, gz: 10 },  // Dentro Vagão 403
  { gx: 16, gz: 10 }, // Dentro Vagão 404
  { gx: 2, gz: 13 },  // Bilheteria
  { gx: 10, gz: 13 }, // Sala Técnica
  { gx: 18, gz: 14 }, // Saguão Saída
];

export interface LevelConfig {
  version: number;
  name: string;
  rows: string[];
  trackRows?: number[];
  doors: DoorPlacement[];
  trainCars: TrainCarPlacement[];
  lamps: PropPlacement[];
  emergencyLights: EmergencyLightPlacement[];
  props: PropPlacement[];
  wallArt: WallArtPlacement[];
  floorStains: FloorStainPlacement[];
  pickups: PropPlacement[];
  bottles: PickupItemPlacement[];
  alarms: PickupItemPlacement[];
  glassPatches: PickupItemPlacement[];
  barricades: BarricadePlacement[];
  traps: PickupItemPlacement[];
  lockers: LockerPlacement[];
  searchWaypoints: { gx: number; gz: number }[];
  keySpawn: { x: number; z: number; y: number };
  breakerPanelPos: { x: number; z: number; rotY: number; interactX: number; interactZ: number };
  playerSpawn: { x: number; z: number; yaw: number };
  creatureSpawn: { x: number; z: number };
  exitDoorCell: { x: number; z: number; rotY?: number; triggerX: number; triggerZ: number };
}

export const DEFAULT_LEVEL_CONFIG: LevelConfig = {
  version: 3,
  name: 'Estação de Metrô Blackwood (Plataforma Central)',
  rows: [...MAP_ROWS],
  trackRows: [6, 10],
  doors: DOOR_PLACEMENTS.map((d) => ({ ...d })),
  trainCars: TRAIN_CAR_PLACEMENTS.map((t) => ({ ...t })),
  lamps: LAMP_PLACEMENTS.map((l) => ({ ...l })),
  emergencyLights: EMERGENCY_LIGHT_PLACEMENTS.map((e) => ({ ...e })),
  props: PROP_PLACEMENTS.map((p) => ({ ...p })),
  wallArt: WALL_ART_PLACEMENTS.map((w) => ({ ...w })),
  floorStains: FLOOR_STAIN_PLACEMENTS.map((s) => ({ ...s })),
  pickups: PICKUP_PLACEMENTS.map((p) => ({ ...p })),
  bottles: BOTTLE_PLACEMENTS.map((b) => ({ ...b })),
  alarms: ALARM_PLACEMENTS.map((a) => ({ ...a })),
  glassPatches: GLASS_PATCH_PLACEMENTS.map((g) => ({ ...g })),
  barricades: BARRICADE_PLACEMENTS.map((b) => ({ ...b })),
  traps: TRAP_PLACEMENTS.map((t) => ({ ...t })),
  lockers: LOCKER_PLACEMENTS.map((l) => ({ ...l })),
  searchWaypoints: SEARCH_WAYPOINTS.map((w) => ({ ...w })),
  keySpawn: { ...KEY_SPAWN },
  breakerPanelPos: { ...BREAKER_PANEL_POS },
  playerSpawn: { ...PLAYER_SPAWN },
  creatureSpawn: { ...CREATURE_SPAWN },
  exitDoorCell: { ...EXIT_DOOR_CELL },
};

export function cloneLevelConfig(cfg: LevelConfig): LevelConfig {
  return {
    version: cfg.version,
    name: cfg.name,
    rows: [...cfg.rows],
    trackRows: [...(cfg.trackRows ?? [6, 10])],
    doors: cfg.doors.map((d) => ({ ...d })),
    trainCars: (cfg.trainCars ?? TRAIN_CAR_PLACEMENTS).map((t) => ({ ...t })),
    lamps: cfg.lamps.map((l) => ({ ...l })),
    emergencyLights: cfg.emergencyLights.map((e) => ({ ...e })),
    props: cfg.props.map((p) => ({ ...p })),
    wallArt: cfg.wallArt.map((w) => ({ ...w })),
    floorStains: cfg.floorStains.map((s) => ({ ...s })),
    pickups: cfg.pickups.map((p) => ({ ...p })),
    bottles: cfg.bottles.map((b) => ({ ...b })),
    alarms: cfg.alarms.map((a) => ({ ...a })),
    glassPatches: cfg.glassPatches.map((g) => ({ ...g })),
    barricades: cfg.barricades.map((b) => ({ ...b })),
    traps: cfg.traps.map((t) => ({ ...t })),
    lockers: cfg.lockers.map((l) => ({ ...l })),
    searchWaypoints: cfg.searchWaypoints.map((w) => ({ ...w })),
    keySpawn: { ...cfg.keySpawn },
    breakerPanelPos: { ...cfg.breakerPanelPos },
    playerSpawn: { ...cfg.playerSpawn },
    creatureSpawn: { ...cfg.creatureSpawn },
    exitDoorCell: { ...cfg.exitDoorCell },
  };
}

export function inferDoorAxis(rows: readonly string[], gx: number, gz: number): 'ew' | 'ns' {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const wallAt = (x: number, z: number) =>
    x < 0 || z < 0 || x >= w || z >= h || rows[z][x] === '1';
  const nWall = wallAt(gx, gz - 1);
  const sWall = wallAt(gx, gz + 1);
  const wWall = wallAt(gx - 1, gz);
  const eWall = wallAt(gx + 1, gz);
  if ((nWall || sWall) && !wWall && !eWall) return 'ew';
  if ((wWall || eWall) && !nWall && !sWall) return 'ns';
  return 'ew';
}

export function inferWallFacing(
  rows: readonly string[],
  gx: number,
  gz: number,
): { rotY: number; wallDir: 'n' | 's' | 'w' | 'e' | null } {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  const wallAt = (x: number, z: number) =>
    x < 0 || z < 0 || x >= w || z >= h || rows[z][x] === '1';
  if (wallAt(gx, gz - 1)) return { rotY: 0, wallDir: 'n' };
  if (wallAt(gx, gz + 1)) return { rotY: Math.PI, wallDir: 's' };
  if (wallAt(gx - 1, gz)) return { rotY: Math.PI / 2, wallDir: 'w' };
  if (wallAt(gx + 1, gz)) return { rotY: -Math.PI / 2, wallDir: 'e' };
  return { rotY: 0, wallDir: null };
}

export function findNearestWalkableCell(
  rows: readonly string[],
  targetGx: number,
  targetGz: number,
): { gx: number; gz: number } {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  let bestGx = Math.max(1, Math.min(w - 2, Math.round(targetGx)));
  let bestGz = Math.max(1, Math.min(h - 2, Math.round(targetGz)));
  if (rows[bestGz]?.[bestGx] === '0') return { gx: bestGx, gz: bestGz };

  let bestDist = Infinity;
  for (let z = 1; z < h - 1; z++) {
    for (let x = 1; x < w - 1; x++) {
      if (rows[z]?.[x] === '0') {
        const d = Math.hypot(x - targetGx, z - targetGz);
        if (d < bestDist) {
          bestDist = d;
          bestGx = x;
          bestGz = z;
        }
      }
    }
  }
  return { gx: bestGx, gz: bestGz };
}

export function sanitizeLevelConfig(raw: unknown): LevelConfig {
  if (!raw || typeof raw !== 'object') {
    return cloneLevelConfig(DEFAULT_LEVEL_CONFIG);
  }
  const obj = raw as Partial<LevelConfig>;
  const rawRows = Array.isArray(obj.rows) && obj.rows.length >= 6 ? obj.rows : [...MAP_ROWS];
  const height = Math.max(6, Math.min(28, rawRows.length));
  const width = Math.max(6, Math.min(32, typeof rawRows[0] === 'string' ? rawRows[0].length : MAP_WIDTH));

  const rows: string[] = [];
  for (let z = 0; z < height; z++) {
    const src = typeof rawRows[z] === 'string' ? rawRows[z] : '';
    let rowStr = '';
    for (let x = 0; x < width; x++) {
      const isBorder = z === 0 || z === height - 1 || x === 0 || x === width - 1;
      if (isBorder) {
        rowStr += '1';
      } else {
        rowStr += src[x] === '1' ? '1' : '0';
      }
    }
    rows.push(rowStr);
  }

  let walkableCount = 0;
  for (let z = 1; z < height - 1; z++) {
    for (let x = 1; x < width - 1; x++) {
      if (rows[z][x] === '0') walkableCount++;
    }
  }
  if (walkableCount === 0) {
    const chars = rows[1].split('');
    chars[1] = '0';
    chars[Math.min(width - 2, 2)] = '0';
    rows[1] = chars.join('');
  }

  const inGrid = (gx: number, gz: number) => gx >= 1 && gz >= 1 && gx < width - 1 && gz < height - 1;
  const inCellCoord = (x: number, z: number) => x >= 0.8 && z >= 0.8 && x <= width - 0.8 && z <= height - 0.8;

  const base = cloneLevelConfig(DEFAULT_LEVEL_CONFIG);
  const clampPoint = (pt: { x: number; z: number } | undefined, fallback: { x: number; z: number }) => {
    const x = typeof pt?.x === 'number' && Number.isFinite(pt.x) ? pt.x : fallback.x;
    const z = typeof pt?.z === 'number' && Number.isFinite(pt.z) ? pt.z : fallback.z;
    const gx = Math.floor(x / CELL_SIZE);
    const gz = Math.floor(z / CELL_SIZE);
    if (rows[gz]?.[gx] === '0') {
      return { x, z };
    }
    const cell = findNearestWalkableCell(rows, gx, gz);
    return { x: (cell.gx + 0.5) * CELL_SIZE, z: (cell.gz + 0.5) * CELL_SIZE };
  };

  const pSpawnClamped = clampPoint(obj.playerSpawn, base.playerSpawn);
  const cSpawnClamped = clampPoint(obj.creatureSpawn, base.creatureSpawn);
  const kSpawnClamped = clampPoint(obj.keySpawn, base.keySpawn);

  const waypoints = Array.isArray(obj.searchWaypoints)
    ? obj.searchWaypoints.filter((w) => inGrid(w.gx, w.gz) && rows[w.gz][w.gx] === '0')
    : base.searchWaypoints.filter((w) => inGrid(w.gx, w.gz) && rows[w.gz][w.gx] === '0');

  if (waypoints.length === 0) {
    for (let z = 1; z < height - 1; z += 2) {
      for (let x = 1; x < width - 1; x += 2) {
        if (rows[z][x] === '0') waypoints.push({ gx: x, gz: z });
      }
    }
    if (waypoints.length === 0) {
      waypoints.push(findNearestWalkableCell(rows, Math.floor(width / 2), Math.floor(height / 2)));
    }
  }

  const breaker = obj.breakerPanelPos ?? base.breakerPanelPos;
  const exit = obj.exitDoorCell ?? base.exitDoorCell;

  return {
    version: 3,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : base.name,
    rows,
    trackRows: Array.isArray(obj.trackRows)
      ? obj.trackRows.filter((rz) => typeof rz === 'number' && rz >= 1 && rz < height - 1)
      : [...(base.trackRows ?? [6, 10])],
    doors: (Array.isArray(obj.doors) ? obj.doors : base.doors).filter(
      (d) => inGrid(d.gridX, d.gridZ) && rows[d.gridZ][d.gridX] === '0',
    ),
    trainCars: (Array.isArray(obj.trainCars) ? obj.trainCars : base.trainCars).filter((t) =>
      inCellCoord(t.x, t.z),
    ),
    lamps: (Array.isArray(obj.lamps) ? obj.lamps : base.lamps).filter((l) => inCellCoord(l.x, l.z)),
    emergencyLights: (Array.isArray(obj.emergencyLights) ? obj.emergencyLights : base.emergencyLights).filter((e) =>
      inCellCoord(e.x, e.z),
    ),
    props: (Array.isArray(obj.props) ? obj.props : base.props).filter((p) => inCellCoord(p.x, p.z)),
    wallArt: (Array.isArray(obj.wallArt) ? obj.wallArt : base.wallArt).filter((w) => inCellCoord(w.x, w.z)),
    floorStains: (Array.isArray(obj.floorStains) ? obj.floorStains : base.floorStains).filter((s) =>
      inCellCoord(s.x, s.z),
    ),
    pickups: (Array.isArray(obj.pickups) ? obj.pickups : base.pickups).filter((p) => inCellCoord(p.x, p.z)),
    bottles: (Array.isArray(obj.bottles) ? obj.bottles : base.bottles).filter((b) => inCellCoord(b.x, b.z)),
    alarms: (Array.isArray(obj.alarms) ? obj.alarms : base.alarms).filter((a) => inCellCoord(a.x, a.z)),
    glassPatches: (Array.isArray(obj.glassPatches) ? obj.glassPatches : base.glassPatches).filter((g) =>
      inCellCoord(g.x, g.z),
    ),
    barricades: (Array.isArray(obj.barricades) ? obj.barricades : base.barricades).filter(
      (b) => inGrid(b.gridX, b.gridZ) && rows[b.gridZ][b.gridX] === '0',
    ),
    traps: (Array.isArray(obj.traps) ? obj.traps : base.traps).filter((t) => inCellCoord(t.x, t.z)),
    lockers: (Array.isArray(obj.lockers) ? obj.lockers : base.lockers).filter((l) => inCellCoord(l.x, l.z)),
    searchWaypoints: waypoints,
    keySpawn: {
      x: kSpawnClamped.x,
      z: kSpawnClamped.z,
      y: typeof obj.keySpawn?.y === 'number' ? obj.keySpawn.y : 0.72,
    },
    breakerPanelPos: {
      x: Math.max(CELL_SIZE, Math.min((width - 1) * CELL_SIZE, breaker.x)),
      z: Math.max(CELL_SIZE, Math.min((height - 1) * CELL_SIZE, breaker.z)),
      rotY: typeof breaker.rotY === 'number' ? breaker.rotY : 0,
      interactX: Math.max(CELL_SIZE, Math.min((width - 1) * CELL_SIZE, breaker.interactX)),
      interactZ: Math.max(CELL_SIZE, Math.min((height - 1) * CELL_SIZE, breaker.interactZ)),
    },
    playerSpawn: {
      x: pSpawnClamped.x,
      z: pSpawnClamped.z,
      yaw: typeof obj.playerSpawn?.yaw === 'number' ? obj.playerSpawn.yaw : -Math.PI / 2,
    },
    creatureSpawn: cSpawnClamped,
    exitDoorCell: {
      x: Math.max(1, Math.min(width - 1, exit.x)),
      z: Math.max(1, Math.min(height - 1, exit.z)),
      rotY: typeof exit.rotY === 'number' ? exit.rotY : 0,
      triggerX: Math.max(CELL_SIZE, Math.min((width - 1) * CELL_SIZE, exit.triggerX)),
      triggerZ: Math.max(CELL_SIZE, Math.min((height - 1) * CELL_SIZE, exit.triggerZ)),
    },
  };
}

export function loadSavedLevelConfig(): LevelConfig {
  try {
    const raw = window.localStorage.getItem(LEVEL_STORAGE_KEY);
    if (!raw) return cloneLevelConfig(DEFAULT_LEVEL_CONFIG);
    return sanitizeLevelConfig(JSON.parse(raw));
  } catch {
    return cloneLevelConfig(DEFAULT_LEVEL_CONFIG);
  }
}

export function exportLevelAsMapDataTs(cfg: LevelConfig): string {
  const w = cfg.rows[0]?.length ?? MAP_WIDTH;
  const h = cfg.rows.length;
  return [
    `export const MAP_ROWS = ${JSON.stringify(cfg.rows, null, 2)} as const;`,
    `export const MAP_WIDTH = ${w};`,
    `export const MAP_HEIGHT = ${h};`,
    `export const DOOR_PLACEMENTS = ${JSON.stringify(cfg.doors, null, 2)};`,
    `export const TRAIN_CAR_PLACEMENTS = ${JSON.stringify(cfg.trainCars, null, 2)};`,
    `export const LAMP_PLACEMENTS = ${JSON.stringify(cfg.lamps, null, 2)};`,
    `export const EMERGENCY_LIGHT_PLACEMENTS = ${JSON.stringify(cfg.emergencyLights, null, 2)};`,
    `export const PROP_PLACEMENTS = ${JSON.stringify(cfg.props, null, 2)};`,
    `export const PICKUP_PLACEMENTS = ${JSON.stringify(cfg.pickups, null, 2)};`,
    `export const LOCKER_PLACEMENTS = ${JSON.stringify(cfg.lockers, null, 2)};`,
    `export const BOTTLE_PLACEMENTS = ${JSON.stringify(cfg.bottles, null, 2)};`,
    `export const ALARM_PLACEMENTS = ${JSON.stringify(cfg.alarms, null, 2)};`,
    `export const GLASS_PATCH_PLACEMENTS = ${JSON.stringify(cfg.glassPatches, null, 2)};`,
    `export const BARRICADE_PLACEMENTS = ${JSON.stringify(cfg.barricades, null, 2)};`,
    `export const TRAP_PLACEMENTS = ${JSON.stringify(cfg.traps, null, 2)};`,
    `export const SEARCH_WAYPOINTS = ${JSON.stringify(cfg.searchWaypoints, null, 2)};`,
    `export const KEY_SPAWN = ${JSON.stringify(cfg.keySpawn, null, 2)};`,
    `export const BREAKER_PANEL_POS = ${JSON.stringify(cfg.breakerPanelPos, null, 2)};`,
    `export const PLAYER_SPAWN = ${JSON.stringify(cfg.playerSpawn, null, 2)};`,
    `export const CREATURE_SPAWN = ${JSON.stringify(cfg.creatureSpawn, null, 2)};`,
    `export const EXIT_DOOR_CELL = ${JSON.stringify(cfg.exitDoorCell, null, 2)};`,
  ].join('\n\n');
}

export interface ClosedDoorBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export function isWallAtGrid(gx: number, gz: number, rows: readonly string[] = MAP_ROWS): boolean {
  const h = rows.length;
  const w = rows[0]?.length ?? 0;
  if (gx < 0 || gz < 0 || gx >= w || gz >= h) return true;
  return rows[gz][gx] === '1';
}

export function isWallAtWorld(
  wx: number,
  wz: number,
  radius = 0.38,
  closedDoorBoxes?: ClosedDoorBox[],
  rows: readonly string[] = MAP_ROWS,
): boolean {
  const minGx = Math.floor((wx - radius) / CELL_SIZE);
  const maxGx = Math.floor((wx + radius) / CELL_SIZE);
  const minGz = Math.floor((wz - radius) / CELL_SIZE);
  const maxGz = Math.floor((wz + radius) / CELL_SIZE);

  for (let gz = minGz; gz <= maxGz; gz++) {
    for (let gx = minGx; gx <= maxGx; gx++) {
      if (isWallAtGrid(gx, gz, rows)) return true;
    }
  }

  if (closedDoorBoxes && closedDoorBoxes.length > 0) {
    for (let i = 0; i < closedDoorBoxes.length; i++) {
      const box = closedDoorBoxes[i];
      if (
        wx + radius > box.minX &&
        wx - radius < box.maxX &&
        wz + radius > box.minZ &&
        wz - radius < box.maxZ
      ) {
        return true;
      }
    }
  }
  return false;
}

export function hasLineOfSight(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  closedDoorBoxes?: ClosedDoorBox[],
  rows: readonly string[] = MAP_ROWS,
): boolean {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.05) return true;
  const steps = Math.ceil(dist / 0.18);
  const sx = dx / steps;
  const sz = dz / steps;
  for (let i = 1; i < steps; i++) {
    const px = x1 + sx * i;
    const pz = z1 + sz * i;
    if (isWallAtWorld(px, pz, 0.04, closedDoorBoxes, rows)) return false;
  }
  return true;
}
