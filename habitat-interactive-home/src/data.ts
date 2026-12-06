import type { Device, Room, PresetId } from "./types";
export const rooms: Room[] = [
  {
    id: "all",
    name: "전체 집 개요",
    english: "Entire home",
    area: 108,
    center: [0, 0, 0],
  },
  {
    id: "living",
    name: "거실",
    english: "Living room",
    area: 22.8,
    center: [0, 0, 1.7],
  },
  {
    id: "bedroom",
    name: "안방",
    english: "Bedroom",
    area: 20.4,
    center: [-4, 0, -2],
  },
  {
    id: "study",
    name: "서재",
    english: "Study",
    area: 15.9,
    center: [0, 0, -2.6],
  },
  {
    id: "kitchen",
    name: "주방·다이닝",
    english: "Kitchen & dining",
    area: 25.9,
    center: [4, 0, -1],
  },
  {
    id: "bathroom",
    name: "욕실",
    english: "Bathroom",
    area: 15.6,
    center: [-4, 0, 2.5],
  },
  {
    id: "balcony",
    name: "발코니",
    english: "Balcony",
    area: 7.4,
    center: [4, 0, 3.5],
  },
];
export const initialDevices: Device[] = [
  {
    id: "living-pendant",
    name: "거실 링 펜던트 조명",
    room: "living",
    type: "light",
    on: true,
    value: 75,
    temperature: 3000,
    watts: 42,
    position: [0, 2.5, 1.3],
  },
  {
    id: "living-floor",
    name: "소파 플로어 램프",
    room: "living",
    type: "light",
    on: true,
    value: 55,
    temperature: 2700,
    watts: 12,
    position: [-1.35, 1.65, 3.4],
  },
  {
    id: "living-strip",
    name: "TV 무드등",
    room: "living",
    type: "light",
    on: true,
    value: 40,
    temperature: 3200,
    watts: 18,
    position: [0.2, 0.65, -0.53],
  },
  {
    id: "living-tv",
    name: "거실 TV",
    room: "living",
    type: "tv",
    on: false,
    value: 35,
    mode: "아트 갤러리",
    watts: 120,
    position: [0.25, 1.35, -0.6],
  },
  {
    id: "living-ac",
    name: "거실 에어컨",
    room: "living",
    type: "ac",
    on: true,
    value: 24,
    mode: "냉방",
    watts: 820,
    position: [1.55, 2.28, -0.62],
  },
  {
    id: "living-robot",
    name: "로봇청소기",
    room: "living",
    type: "robot",
    on: false,
    value: 85,
    mode: "전체 집 청소",
    watts: 35,
    position: [1.75, 0.16, 3.65],
  },
  {
    id: "living-speaker",
    name: "스마트 스피커",
    room: "living",
    type: "speaker",
    on: false,
    value: 30,
    mode: "잔잔한 재즈",
    watts: 8,
    position: [1.45, 0.66, -0.42],
  },
  {
    id: "bedroom-main",
    name: "침실 천장등",
    room: "bedroom",
    type: "light",
    on: true,
    value: 60,
    temperature: 3000,
    watts: 28,
    position: [-4, 2.6, -1.6],
  },
  {
    id: "bedroom-bedside",
    name: "침대 독서등",
    room: "bedroom",
    type: "light",
    on: false,
    value: 45,
    temperature: 2700,
    watts: 7,
    position: [-5.4, 0.95, -3.1],
  },
  {
    id: "bedroom-ac",
    name: "침실 에어컨",
    room: "bedroom",
    type: "ac",
    on: false,
    value: 25,
    mode: "수면",
    watts: 650,
    position: [-2.17, 2.25, -2.7],
  },
  {
    id: "bedroom-curtain",
    name: "침실 커튼",
    room: "bedroom",
    type: "curtain",
    on: true,
    value: 70,
    watts: 0,
    position: [-5.79, 1.5, -1.25],
  },
  {
    id: "study-main",
    name: "서재 펜던트 조명",
    room: "study",
    type: "light",
    on: false,
    value: 80,
    temperature: 4000,
    watts: 24,
    position: [0, 2.55, -2.65],
  },
  {
    id: "study-desk",
    name: "책상 스탠드",
    room: "study",
    type: "light",
    on: true,
    value: 65,
    temperature: 4000,
    watts: 9,
    position: [0.8, 1.25, -3.7],
  },
  {
    id: "kitchen-main",
    name: "식탁 펜던트 조명",
    room: "kitchen",
    type: "light",
    on: true,
    value: 75,
    temperature: 3000,
    watts: 25,
    position: [3.65, 2.4, 0.85],
  },
  {
    id: "kitchen-task",
    name: "수납장 작업등",
    room: "kitchen",
    type: "light",
    on: true,
    value: 90,
    temperature: 4000,
    watts: 16,
    position: [4, 1.65, -3.95],
  },
  {
    id: "kitchen-fridge",
    name: "양문형 냉장고",
    room: "kitchen",
    type: "fridge",
    on: true,
    value: 4,
    mode: "스마트 신선 보관",
    watts: 90,
    position: [5.25, 1.1, -3.85],
  },
  {
    id: "kitchen-hood",
    name: "레인지 후드",
    room: "kitchen",
    type: "hood",
    on: false,
    value: 2,
    mode: "자동",
    watts: 180,
    position: [3.25, 1.9, -4.05],
  },
  {
    id: "kitchen-oven",
    name: "빌트인 오븐",
    room: "kitchen",
    type: "oven",
    on: false,
    value: 180,
    mode: "상하 가열",
    watts: 1500,
    position: [3.25, 0.5, -3.95],
  },
  {
    id: "bathroom-main",
    name: "욕실 거울 조명",
    room: "bathroom",
    type: "light",
    on: false,
    value: 85,
    temperature: 4000,
    watts: 18,
    position: [-5.73, 2, 1.75],
  },
  {
    id: "bathroom-heater",
    name: "스마트 온수기",
    room: "bathroom",
    type: "heater",
    on: true,
    value: 45,
    mode: "절약",
    watts: 1200,
    position: [-3.15, 2.1, 0.92],
  },
  {
    id: "balcony-main",
    name: "발코니 벽등",
    room: "balcony",
    type: "light",
    on: false,
    value: 65,
    temperature: 3000,
    watts: 12,
    position: [5.73, 1.9, 3.1],
  },
  {
    id: "balcony-washer",
    name: "세탁건조 일체형",
    room: "balcony",
    type: "washer",
    on: false,
    value: 40,
    mode: "표준 세탁",
    watts: 500,
    position: [5.3, 0.53, 3.65],
  },
];
export function applyPreset(devices: Device[], preset: PresetId): Device[] {
  return devices.map((d) => {
    if (preset === "away") return { ...d, on: d.type === "fridge" };
    if (preset === "night")
      return {
        ...d,
        on: ["bedroom-bedside", "bedroom-ac", "kitchen-fridge"].includes(d.id),
        ...(d.type === "light" ? { value: 20 } : {}),
        ...(d.type === "curtain" ? { value: 0 } : {}),
      };
    if (preset === "movie")
      return {
        ...d,
        on: [
          "living-tv",
          "living-strip",
          "living-floor",
          "living-ac",
          "kitchen-fridge",
        ].includes(d.id),
        ...(d.type === "light"
          ? { value: d.id === "living-strip" ? 35 : 18 }
          : {}),
        ...(d.type === "curtain" ? { value: 0 } : {}),
      };
    const original = initialDevices.find((v) => v.id === d.id)!;
    return { ...original };
  });
}
export const STORAGE_KEY = "habitat-home-v1";
export function readDevices(): Device[] {
  const defaults = () => initialDevices.map((device) => ({ ...device }));
  const limits: Partial<Record<Device["type"], readonly [number, number]>> = {
    hood: [1, 3],
    washer: [20, 60],
    oven: [80, 250],
    ac: [16, 30],
    fridge: [2, 8],
    heater: [35, 65],
  };
  const modes: Partial<Record<Device["type"], readonly string[]>> = {
    ac: ["냉방", "난방", "송풍", "수면"],
    tv: ["아트 갤러리", "영화", "음악"],
    washer: ["표준 세탁", "섬세 세탁", "빠른 세탁"],
    oven: ["상하 가열", "열풍", "그릴"],
    robot: ["전체 집 청소", "가장자리 청소", "스폿 청소"],
    speaker: ["잔잔한 재즈", "자연 백색소음", "피아노"],
    hood: ["자동", "수동"],
    heater: ["절약", "급속 가열"],
    fridge: ["스마트 신선 보관", "홀리데이", "급속 냉각"],
  };
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "null",
    );
    if (!Array.isArray(saved)) return defaults();
    const entries = (saved as unknown[]).filter(
      (entry): entry is Record<string, unknown> =>
        typeof entry === "object" &&
        entry !== null &&
        !Array.isArray(entry) &&
        typeof (entry as Record<string, unknown>).id === "string",
    );
    return initialDevices.map((device) => {
      const old = entries.find((entry) => entry.id === device.id);
      if (
        !old ||
        typeof old.on !== "boolean" ||
        typeof old.value !== "number" ||
        !Number.isFinite(old.value)
      )
        return { ...device };
      const [minimum, maximum] = limits[device.type] ?? [0, 100];
      const restored: Device = {
        ...device,
        on: old.on,
        value: Math.max(minimum, Math.min(maximum, old.value)),
      };
      if (
        device.type === "light" &&
        typeof old.temperature === "number" &&
        Number.isFinite(old.temperature)
      ) {
        restored.temperature = Math.max(2700, Math.min(6500, old.temperature));
      }
      if (
        typeof old.mode === "string" &&
        modes[device.type]?.includes(old.mode)
      )
        restored.mode = old.mode;
      return restored;
    });
  } catch {
    return defaults();
  }
}
