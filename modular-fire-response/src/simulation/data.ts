import type { UnitKind, UnitState, UnitStatus, Vec3 } from '../types';
import { STAGING, STATION_LAYOUT, WATER_SOURCES } from '../spatial/layout';
import { crewForCarrier } from '../spatial/crew';

export const PHASES = ['경보 발생', '동시 출동', '현장 전개', '협동 대응', '순환 보장', '구조 마무리'];
export const KIND_LABELS: Record<UnitKind, string> = {
  water: '급수 모듈', booster: '이동 증압', boom: '양고 분사', power: '에너지 보장', dog: '로봇견', tools: '파괴구조 도구',
  'fire-drone': '소화 드론', recon: '정찰 드론', cargo: '중량 드론', ladder: '사다리 구조',
};
export const STATUS_LABELS: Record<UnitStatus, string> = {
  standby: '대기', enroute: '현장 이동', deploying: '전개', working: '작업', refilling: '보급', returning: '복귀', fault: '제한됨', recalled: '철수 완료',
};
export const STATIONS = STATION_LAYOUT;
export const WATER_POINTS: Vec3[] = WATER_SOURCES.map(source => source.bay);
const ALLOCATIONS: [string, UnitKind, string][] = [
  ['W01', 'water', 'NORTH'], ['W02', 'water', 'WEST'], ['W03', 'water', 'EAST'],
  ['B01', 'boom', 'NORTH'], ['P01', 'power', 'WEST'], ['D01', 'dog', 'NORTH'],
  ['T01', 'tools', 'WEST'], ['F01', 'fire-drone', 'EAST'], ['R01', 'recon', 'NORTH'],
  ['C01', 'cargo', 'EAST'], ['L01', 'ladder', 'EAST'], ['M01', 'booster', 'WEST'],
];
export const stagingFor = (id: string): Vec3 => [...STAGING[id].position];
export function createUnits(): UnitState[] {
  return ALLOCATIONS.map(([id, kind, station]) => {
    const layout = STATION_LAYOUT.find(s => s.id === station)!;
    const peers = ALLOCATIONS.filter(a => a[2] === station);
    const localIndex = peers.findIndex(a => a[0] === id);
    const home: Vec3 = [...layout.homes[localIndex]];
    return { id, name: `${KIND_LABELS[kind]} ${id}`, kind, station, position: [...home], home, heading: layout.homeHeading,
      destination: stagingFor(id), battery: 100, water: kind === 'water' ? 900 : 0,
      capacity: kind === 'water' ? 900 : 0, status: 'standby', task: '조달 대기', route: [], travel: 0, deployment: 0,
      ...(crewForCarrier(id).length ? { crewProgress: 0, crewReturning: false } : {}),
      ...(kind === 'fire-drone' || kind === 'cargo' ? { airTime: 0, airReturning: false, airReturnFrom: 0, airReturnTime: 0 } : {}),
      ...(kind === 'cargo' ? { airLiftDeployment: 0 } : {}) };
  });
}
