// Shared geometric, stage, and world metadata constants
// All worlds share the exact same suitcase interior footprint and hinge coordinates.

export const CASE_DIM = {
  // Studio floor is at Y = 0
  FEET_HEIGHT: 0.08,
  WIDTH: 6.2,          // X: -3.10 to +3.10
  DEPTH: 4.4,          // Z: -2.20 to +2.20
  BASE_HEIGHT: 1.12,   // Y: 0.08 to 1.20
  LID_HEIGHT: 0.68,    // closed Y: 1.20 to 1.88
  WALL: 0.24,          // wall thickness

  // Derived seam & hinge line
  SEAM_Y: 1.20,        // FEET_HEIGHT + BASE_HEIGHT
  HINGE_Z: -2.20,      // rear outer seam line

  // Lid open angle: -103 deg around +X tilts lid back 13 deg past vertical,
  // facing inner backdrop slightly upward and forward without obstructing the scene.
  LID_OPEN_ANGLE: (-103 * Math.PI) / 180,

  // Shared interior stage tray bounds (exact same footprint for all 4 worlds)
  INNER_W: 5.66,       // X: -2.83 to +2.83
  INNER_D: 3.86,       // Z: -1.93 to +1.93
  STAGE_Y: 0.94,       // diorama mat rests here; base rim at 1.20 gives crisp 0.26 lip

  // Lid inner backdrop frame (in lidPivot local coordinates, where hinge is at (0,0,0))
  // Lid extends local Z from 0 to +4.40, local Y from 0 to +0.68.
  // Inner roof face sits around local Y = 0.50 (facing -Y when closed, facing +Z slightly +Y when open).
  LID_INNER_W: 5.56,
  LID_INNER_D: 3.76,
  LID_BACKDROP_Y: 0.48,
  LID_BACKDROP_Z: 2.20,
};

export const WORLDS_META = [
  {
    id: 'clay-ramen',
    numeral: 'I',
    name: '雨夜一碗面',
    styleTag: '手工黏土 · 定格',
    dialAngle: (-60 * Math.PI) / 180,
  },
  {
    id: 'paper-station',
    numeral: 'II',
    name: '森林末班车',
    styleTag: '立体纸雕 · 绘本',
    dialAngle: (-20 * Math.PI) / 180,
  },
  {
    id: 'voxel-rooftop',
    numeral: 'III',
    name: '屋顶观星人',
    styleTag: '体素 · 复古立体',
    dialAngle: (20 * Math.PI) / 180,
  },
  {
    id: 'manga-desk',
    numeral: 'IV',
    name: '午夜未结案',
    styleTag: '黑白漫画 · 速写',
    dialAngle: (60 * Math.PI) / 180,
  },
];

export const CAMERA_PRESET = {
  // Signature 3/4 elevated view framing the ENTIRE open suitcase (lid top, base feet, brass dial) with museum breathing room
  POSITION: [4.35, 6.25, 11.65],
  TARGET: [0.0, 2.32, -0.45],
  FOV: 34,
  MIN_DISTANCE: 5.6,
  MAX_DISTANCE: 22.0,
  MIN_POLAR: 0.24,
  MAX_POLAR: Math.PI / 2 - 0.08,
};
