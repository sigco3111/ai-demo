export type KoiVariety = 'kohaku' | 'showa' | 'golden-ogon' | 'platinum';

export interface KoiVarietyMeta {
  id: KoiVariety;
  name: string;
  subtitle: string;
  accentColor: string;
}

export const KOI_VARIETIES: readonly KoiVarietyMeta[] = [
  {
    id: 'kohaku',
    name: '红白',
    subtitle: '白底绯红',
    accentColor: '#e4422a',
  },
  {
    id: 'showa',
    name: '昭和',
    subtitle: '墨红雪白',
    accentColor: '#d93726',
  },
  {
    id: 'golden-ogon',
    name: '黄金',
    subtitle: '流光金鳞',
    accentColor: '#f1bd3f',
  },
  {
    id: 'platinum',
    name: '白金',
    subtitle: '银辉珠光',
    accentColor: '#dbe9f2',
  },
] as const;

export interface WhirlpoolState {
  active: boolean;
  x: number;
  z: number;
  strength: number; // 0..1 smooth transition
  radius: number;
  spinSign: number; // +1 or -1
}

export interface PondBounds {
  halfWidth: number;
  halfDepth: number;
  floorY: number;
  waterY: number;
}

export interface PondCallbacks {
  onFishCountChange?: (count: number) => void;
  onSplash?: (intensity: number, worldX: number, worldZ: number) => void;
  onWaterRipple?: (intensity: number, musical: boolean) => void;
  onRainDrop?: () => void;
  onSwimEnergy?: (energy: number, fishCount: number) => void;
}
