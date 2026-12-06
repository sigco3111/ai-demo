import type { Command, SimulationState, UnitKind, UnitState, Vec3 } from '../types';
import { createUnits, KIND_LABELS, PHASES, stagingFor, WATER_POINTS } from './data';
import { distance, planRoute } from './routing';
import { moveVehicle, prepareTraffic, trafficOrder } from './traffic';
import { advanceAircraft, advanceAircraftLift, AIRCRAFT_TIMING, beginAircraftReturn, cargoFlightTime, cargoLiftReady, cargoMissionDuration, FIRE_HOSE_DEMO_FLOW_LPS, fireAircraftReadyCount, fireHoseChainReady, isAircraftCarrier } from './aircraft';
import { cargoRescueBlocker } from './cargoRescue';
import { crewForCarrier, crewReady, crewTravelSeconds } from '../spatial/crew';
import { STAGING } from '../spatial/layout';
import { turnAngle } from './geometry';
export { KIND_LABELS, PHASES, STATUS_LABELS, STATIONS, WATER_POINTS } from './data';
export { cargoFlightTime, cargoMissionDuration } from './aircraft';

type Unit = UnitState & { refillTrip?: boolean; cycles?: number; energyClock?: number; travelHold?: boolean; returningHome?: boolean;
  airPendingRoute?: { destination: Vec3; returning: boolean }; crewPendingRoute?: { destination: Vec3; returning: boolean } };
type State = SimulationState & { rescueProgress?: number };
const active = (u: UnitState) => u.status === 'working' && u.battery > 8 && !u.airReturning && (u.kind !== 'dog' || crewReady(u));
const available = (s: State, kind: UnitKind) => s.units.find(u => u.kind === kind && active(u));
const airborne = (u: UnitState) => u.kind === 'recon' || u.kind === 'fire-drone' || u.kind === 'cargo';
const requestedFlow = (s: State) => {
  if (s.time < 48) return 0;
  const drone = available(s, 'fire-drone');
  return (available(s, 'boom') ? 24 : 0) + (drone && fireHoseChainReady(drone) ? FIRE_HOSE_DEMO_FLOW_LPS : 0) + (s.phase >= 3 && available(s, 'dog') ? 3 : 0);
};
const waterDemand = (s: State) => s.water.connected ? requestedFlow(s) : 0;

function refreshFault(s: State, u: Unit) {
  if (u.travelHold || !['working', 'fault'].includes(u.status)) return;
  const fault = (airborne(u) && s.flags.droneFault) || (u.kind === 'fire-drone' && !s.flags.airConcept) || (u.kind === 'power' && s.flags.powerFault);
  if (fault || u.battery <= 8) {
    u.status = 'fault'; u.task = fault ? '안전 잠금, 고장 해제 대기 중' : '배터리 부족, 에너지 보급 대기 중';
  } else if (u.status === 'fault' && !u.airReturning) { u.status = 'working'; u.task = `${KIND_LABELS[u.kind]} 작업 재개`; }
  if (u.status === 'fault') beginAircraftReturn(u);
}

function log(s: State, id: string, text: string, level: 'info' | 'success' | 'warning' = 'info') {
  if (s.events.some(e => e.id === id)) return;
  s.events.push({ id, time: s.time, text, level });
  if (s.events.length > 80) s.events.shift();
}

function clearCargoRescueRequests(s: State) {
  s.units.forEach(unit => { if (unit.airRescueRequested) unit.airRescueRequested = false; });
}

function updateCargoRescueRequest(s: State) {
  const cargo = s.units.find(unit => unit.kind === 'cargo');
  if (!cargo?.airRescueRequested) return;
  if (s.approvals.lift) { cargo.airRescueRequested = false; return; }
  const blocker = cargoRescueBlocker(s);
  if (blocker) {
    cargo.airRescueRequested = false;
    log(s, `cargo-rescue-revoked-${s.time}`, `이번 회차 인양 실행 승인이 취소되었습니다: ${blocker}.`, 'warning');
    return;
  }
  if (!cargoLiftReady(cargo) || s.metrics.delivered < 4) return;
  cargo.airRescueRequested = false;
  s.approvals.lift = true;
  log(s, `cargo-rescue-start-${s.time}`, '수동 인양 승인 발효: 옥상 물자 인계 완료, 사람 1명을 태울 바스켓을 내려 맞이합니다.', 'success');
}

export function createInitialState(): SimulationState {
  return { time: 0, playing: true, speed: 1, mode: 'guided', phase: 0, complete: false, units: createUnits(),
    water: { buffer: 900, capacity: 1800, inflow: 0, outflow: 0, totalUsed: 0, interruptedFor: 0,
      connected: false, sourceAvailable: true, refillCycles: 0 },
    flags: { blockedRoad: false, lowWater: false, droneFault: false, powerFault: false, airConcept: true, liftConcept: false },
    approvals: { dispatch: false, connection: false, rescue: false, lift: false },
    life: { detected: false, confirmed: false, rescued: 0, source: '수색 대기 중' },
    events: [{ id: 'alarm', time: 0, text: '고층 건물 화재 경보: 다관할 모듈식 협동 대응 시작.', level: 'warning' }],
    metrics: { firstRecon: null, firstArrival: null, delivered: 0, energySwaps: 0 } };
}

const parkedAtPost = (u: Unit) => distance(u.position, STAGING[u.id].position) < .001
  && Math.abs(turnAngle(u.heading ?? STAGING[u.id].heading, STAGING[u.id].heading)) < .005;

function routeUnit(s: State, u: Unit, destination: Vec3, returning = false) {
  u.destination = [...destination];
  if (u.airReturning) {
    u.airPendingRoute = { destination: [...destination], returning };
    u.crewReturning = false;
    delete u.crewPendingRoute;
    u.returningHome = returning; u.route = []; u.status = 'returning';
    u.task = '비행체 회수 후 차량 이동 대기 중';
    return;
  }
  delete u.airPendingRoute;
  if ((u.crewProgress ?? 0) > 0) {
    // Redispatch at the same berth reverses the walk without moving through crew.
    if (!returning && distance(destination, STAGING[u.id].position) < .001 && parkedAtPost(u)) {
      delete u.crewPendingRoute;
      u.crewReturning = false; u.returningHome = false; u.travelHold = false;
      u.route = []; u.status = 'deploying'; u.task = '현장 복귀 / 소방대원 하차 배치';
    } else {
      u.crewPendingRoute = { destination: [...destination], returning };
      u.crewReturning = true; u.returningHome = returning; u.travelHold = false;
      u.route = []; u.status = 'returning'; u.task = '소방대원 전원 탑승 후 출발 대기 중';
    }
    return;
  }
  delete u.crewPendingRoute;
  u.crewReturning = false;
  u.route = planRoute(u.position, destination, s.flags.blockedRoad);
  u.travelHold = false; u.returningHome = returning;
  u.travel = 0; u.deployment = 0;
  if (!u.route.length) {
    u.travelHold = true;
    u.status = 'fault'; u.task = '도로 통행 불가, 현장에서 안전 대기';
    log(s, `unreachable-${u.id}`, `${u.name}: 도로 통행 불가, 전진을 멈춥니다.`, 'warning');
    return;
  }
  u.status = returning ? 'returning' : 'enroute';
  u.task = returning ? '소방서로 복귀' : u.refillTrip ? '수원으로 이동해 급수' : '계획 도로를 따라 현장으로 출동';
}

function dispatch(s: State, u: Unit) {
  if (!['standby', 'recalled', 'returning'].includes(u.status)) return;
  if (u.battery <= 8) { log(s, `battery-dispatch-${u.id}`, `${u.name} 배터리 부족으로 출동할 수 없습니다.`, 'warning'); return; }
  u.refillTrip = false;
  routeUnit(s, u, stagingFor(u.id));
  const crew = crewForCarrier(u.id).length;
  log(s, `dispatch-${u.id}-${Math.floor(s.time)}`, `${u.name}${u.station === 'NORTH' ? '북' : u.station === 'WEST' ? '서' : '동'}역에서 출동${crew ? `, 차량 동승 소방대원 ${crew}명` : ''}.`);
}

function scheduleDispatch(s: State) {
  if (!s.approvals.dispatch) return;
  const firstResponse = new Set(['R01', 'W01', 'M01', 'B01', 'D01', 'T01']);
  const pending = s.units.filter(u => u.status === 'standby' && (firstResponse.has(u.id) || s.life.detected));
  if (s.life.detected && pending.some(u => !firstResponse.has(u.id))) {
    log(s, 'support-dispatch', '예비계획 증원: 생명 신호가 고층 구조, 물자, 에너지, 순환 급수 모듈 출동을 촉발했습니다.', 'success');
  }
  pending.forEach(u => dispatch(s, u));
}

function moveUnit(s: State, u: Unit, dt: number) {
  if (u.airReturning || u.crewPendingRoute || (u.crewProgress ?? 0) > 0 || (u.status !== 'enroute' && u.status !== 'returning')) return;
  if (u.battery <= 0) { u.status = 'fault'; u.travelHold = true; u.task = '주행 배터리 소진, 현장에서 구조 대기'; return; }
  u.battery = Math.max(0, u.battery - dt * 0.12);
  if (!moveVehicle(s, u, dt)) return;
  if (u.status === 'returning') { u.status = 'recalled'; u.task = '철수 완료, 현장 작업에 참여하지 않음'; return; }
  if (u.refillTrip) { u.status = 'refilling'; u.task = '수원 급수'; return; }
  u.status = 'deploying'; u.task = '주차 후 전개'; u.deployment = 0;
  if (s.metrics.firstArrival === null) s.metrics.firstArrival = s.time;
  log(s, `arrival-${u.id}`, `${u.name} 지정 작업 위치에 도착했습니다.`, 'success');
}

function advanceCrew(s: State, u: Unit, dt: number) {
  const duration = crewTravelSeconds(u.id);
  if (!duration) return;
  const progress = u.crewProgress ?? 0;
  const pending = u.crewPendingRoute;
  if (pending && !u.airReturning) {
    u.crewProgress = Math.max(0, progress - dt / duration);
    if (u.crewProgress < .000001) {
      u.crewProgress = 0;
      log(s, `crew-boarded-${u.id}-${s.time.toFixed(1)}`, `${u.name}: 소방대원 전원 탑승, 출발할 수 있습니다.`, 'success');
      routeUnit(s, u, pending.destination, pending.returning);
    }
    return;
  }
  // Returning aircraft still need their ground team; finish walking to the posts.
  if (u.travelHold || (!u.airReturning && !['deploying', 'working', 'fault'].includes(u.status)) || !parkedAtPost(u)) return;
  u.crewReturning = false;
  u.crewProgress = Math.min(1, progress + dt / duration);
  if (1 - u.crewProgress < .000001) u.crewProgress = 1;
  if (!progress) log(s, `crew-exit-${u.id}-${s.time.toFixed(1)}`, `${u.name}: 주차 완료, 소방대원 ${crewForCarrier(u.id).length}명이 차례로 하차해 배치됩니다.`);
  if (progress < 1 && u.crewProgress === 1) log(s, `crew-ready-${u.id}-${s.time.toFixed(1)}`, `${u.name}: 차량 동승 소방대원이 지상 배치 위치에 도착했습니다.`, 'success');
}

function permissions(s: State) {
  if (s.mode !== 'guided') return;
  if (!s.approvals.dispatch) {
    s.approvals.dispatch = true;
    log(s, 'guided-dispatch', '지휘관이 분단별 예비계획 승인: 1차 정찰, 급수, 이동 증압, 분사, 수색과 파괴구조 모듈이 동시 출동.', 'success');
  }
  if (s.time >= 38 && !s.approvals.connection) {
    s.approvals.connection = true;
    log(s, 'guided-connection', '지휘관 승인: 이동 증압차가 완충 수조와 분사 배관 연결을 구축합니다.', 'success');
  }
  if (s.time >= 60 && s.life.detected && !s.life.confirmed) {
    s.life.confirmed = true;
    log(s, 'guided-confirm', '지휘관이 현장 회신 검토: 고립자 확인.', 'success');
  }
  if (s.time >= 72 && s.life.confirmed && !s.approvals.rescue) {
    s.approvals.rescue = true;
    log(s, 'guided-rescue', '지휘관 승인: 사다리로 인명 구조, 컨셉트 운반은 승인하지 않음.', 'success');
  }
}

function equipment(s: State, dt: number) {
  prepareTraffic(s);
  trafficOrder(s).forEach(u => moveUnit(s, u, dt));
  for (const unit of s.units) {
    const u = unit as Unit;
    advanceCrew(s, u, dt);
    if (u.travelHold) continue;
    if (u.status === 'deploying') {
      u.deployment += dt;
      const readyAt = u.kind === 'recon' ? 0 : u.kind === 'dog' ? 48 : u.kind === 'water' ? 24 : 35;
      if (u.deployment >= (u.kind === 'recon' ? 1 : 5) && s.time >= readyAt && (u.kind !== 'dog' || crewReady(u))) {
        u.status = 'working'; u.task = `${KIND_LABELS[u.kind]} 준비 완료`;
      }
    }
    if (['recalled', 'standby', 'returning', 'enroute', 'refilling', 'deploying'].includes(u.status)) continue;
    refreshFault(s, u);
    if (active(u)) u.battery = Math.max(0, u.battery - dt * (airborne(u) ? 0.7 : u.kind === 'power' ? 0.25 : s.flags.powerFault ? 0.7 : 0.28));
  }
  const power = available(s, 'power');
  if (power && !s.flags.powerFault) {
    power.task = '배터리 교체 / 모듈 충전';
    for (const unit of s.units) {
      const u = unit as Unit;
      if (u.kind === 'power' || u.travelHold || !['working', 'fault'].includes(u.status) || u.battery >= 68) continue;
      u.energyClock = (u.energyClock ?? 0) + dt;
      if (u.energyClock >= 5) {
        u.battery = Math.min(100, u.battery + 28); u.energyClock = 0; s.metrics.energySwaps++;
        log(s, `energy-${s.metrics.energySwaps}`, `${u.name} 에너지 보급 완료, 사용 가능한 항속 복구.`, 'success');
      }
    }
  }
  // Consume the request before advancing flight time so the 39-second boundary remains valid.
  updateCargoRescueRequest(s);
  aircraft(s, dt);
  const recon = available(s, 'recon'), dog = available(s, 'dog');
  if (!s.life.detected && (recon || dog)) {
    s.life.detected = true; s.life.source = recon ? '드론 열화상 회신' : '로봇견 생명 수색 회신';
    s.metrics.firstRecon = s.time;
    log(s, 'life-detected', '생명 신호 의심 감지: 감지는 확인이 아니며 지휘관 검토를 기다립니다.', 'warning');
  }
  if (dog) dog.task = '실내 생명 수색 / 환경 정찰';
  if (recon) recon.task = '공중 열화상과 화재 현장 측량';
  const tools = available(s, 'tools'); if (tools) tools.task = '파괴구조와 구조 통로 구축';
  const cargo = available(s, 'cargo');
  if (!cargo || cargo.airRescuePassenger || cargo.airRescueDelivered || !s.flags.liftConcept || s.flags.droneFault
    || !s.life.confirmed || s.life.rescued || cargoFlightTime(cargo) >= AIRCRAFT_TIMING.cargo.retract) s.approvals.lift = false;
}

function cargoRescueTask(u: UnitState) {
  const t = cargoFlightTime(u), timing = AIRCRAFT_TIMING.roofRescue;
  const task = t < timing.groundApproach ? '컨셉트 옥상 이송: 바스켓에 인원 탑승 / 지상 인계 구역으로 이송'
    : t < timing.groundLower ? '컨셉트 옥상 이송: 지상 인계 / 바스켓 내리기'
      : t < timing.groundDelivery ? '컨셉트 옥상 이송: 지상 인계 / 인원이 바스켓에서 내림'
        : t < timing.groundRetract ? '컨셉트 옥상 이송: 지상 인계 완료 / 빈 바스켓 회수'
          : t < timing.mission ? '컨셉트 옥상 이송: 수송기 복귀 회수' : '컨셉트 옥상 이송 완료 / 수송기 회수됨';
  return u.airReturning ? `${task} / 운반차 현장 대기` : task;
}

function aircraft(s: State, dt: number) {
  for (const unit of s.units) {
    const u = unit as Unit;
    if (!isAircraftCarrier(u)) continue;
    if (!active(u)) beginAircraftReturn(u);
    const previous = u.airTime ?? 0;
    const previousFlight = cargoFlightTime(u), previousLift = u.airLiftDeployment ?? 0, previousBoarding = u.airRescueBoarding ?? 0;
    const hadPassenger = u.airRescuePassenger, hadDelivered = u.airRescueDelivered;
    const outcome = advanceAircraft(u, dt);
    advanceAircraftLift(u, dt, s.approvals.lift && s.flags.liftConcept && !s.flags.droneFault && s.life.confirmed && !s.life.rescued);
    const current = u.airTime ?? 0;
    if (u.kind === 'fire-drone' && active(u) && current > previous) {
      AIRCRAFT_TIMING.fire.launchOffsets.forEach((offset, index) => {
        const role = index < 2 ? `${index + 1}호 지지기` : '3호 말단 분사기';
        if ((offset === 0 && previous === 0) || (previous < offset && current >= offset)) {
          log(s, `air-launch-${u.id}-${index + 1}-${s.time.toFixed(1)}`,
            `${u.name}: ${role}${index < 2 ? '차례로 이륙해 구간별로 지지하며 호스를 풉니다.' : '마지막으로 이륙해 호스 말단 노즐을 운반합니다.'}`);
        }
        const arrival = offset + AIRCRAFT_TIMING.fire.route;
        if (previous < arrival && current >= arrival) {
          log(s, `air-ready-${u.id}-${index + 1}-${s.time.toFixed(1)}`,
            `${u.name}: ${role}${index < 2 ? '제자리, 해당 호스 구간의 무게를 담당합니다.' : '제자리, 하중 호스 연결 준비 완료.'}`, 'success');
        }
      });
    }
    if (u.kind === 'cargo' && previous === 0 && current > 0 && !u.airReturning) {
      log(s, `air-launch-${u.id}-${s.time.toFixed(1)}`, `${u.name}: 비행체가 공항 운반차에서 이륙했습니다.`);
    }
    if (outcome === 'delivered' && s.metrics.delivered === 0) {
      s.metrics.delivered = 4;
      log(s, 'cargo-delivered', '중량 수송기가 옥상 투하 완료, 물자 4세트가 옥상 인계 구역에서 접수되었습니다.', 'success');
    }
    if (u.kind === 'cargo') {
      if (!hadPassenger && !u.airReturning && previousLift === 0 && (u.airLiftDeployment ?? 0) > 0) {
        log(s, 'roof-rescue-lowering', '컨셉트 옥상 이송: 수동 승인 후 빈 바스켓을 내리고 옥상 인원이 인계를 준비합니다.');
      }
      if (!hadPassenger && previousBoarding === 0 && (u.airRescueBoarding ?? 0) > 0) {
        log(s, 'roof-rescue-boarding', '컨셉트 옥상 이송: 바스켓이 옥상 인계 지점에 도착, 인원 1명이 탑승을 시작합니다.');
      }
      if (!hadPassenger && u.airRescuePassenger) {
        log(s, 'roof-rescue-boarded', '컨셉트 옥상 이송: 인원 1명이 탑승 완료, 지상 인계 구역으로 이송. 사다리 구조 통계에는 포함하지 않습니다.', 'success');
      }
      if (u.airRescuePassenger && previousFlight < AIRCRAFT_TIMING.roofRescue.groundApproach && cargoFlightTime(u) >= AIRCRAFT_TIMING.roofRescue.groundApproach) {
        log(s, 'roof-rescue-ground-approach', '컨셉트 옥상 이송: 지상 인계 구역 도착, 인원 탑승 바스켓을 내립니다.');
      }
      if (!hadDelivered && u.airRescueDelivered) {
        log(s, 'roof-rescue-delivered', '컨셉트 옥상 이송: 인원 1명이 바스켓에서 내려 지상 인계 완료, 별도 기록하며 사다리 구조 통계에는 포함하지 않습니다.', 'success');
      }
    }
    if (outcome === 'landed') {
      log(s, `air-landed-${u.id}-${s.time.toFixed(1)}`, `${u.name}: 비행체 회수됨${u.airPendingRoute && (u.crewProgress ?? 0) > 0 ? ', 소방대원 탑승 대기 중' : ', 운반차 대기 중'}.`, 'success');
      const pending = u.airPendingRoute;
      if (pending) { routeUnit(s, u, pending.destination, pending.returning); continue; }
    }
    if (u.airReturning) {
      u.task = u.kind === 'fire-drone' ? '지지기와 말단기 복귀 / 호스 회수, 공항 차량 대기'
        : u.airRescuePassenger || u.airRescueDelivered ? cargoRescueTask(u)
          : (u.airRescueBoarding ?? 0) > 0 ? '옥상 인계 취소: 인원이 옥상으로 복귀 / 운반차 현장 대기'
            : (u.airLiftDeployment ?? 0) > 0 ? '옥상 인계 취소: 빈 바스켓 회수 / 운반차 현장 대기' : '수송기 복귀 회수, 운반차 현장 대기';
      continue;
    }
    if (u.kind === 'cargo' && active(u)) {
      const t = cargoFlightTime(u), timing = AIRCRAFT_TIMING.cargo;
      u.task = u.airRescuePassenger || u.airRescueDelivered ? cargoRescueTask(u)
        : s.approvals.lift && s.flags.liftConcept ? (u.airLiftDeployment ?? 0) < 1
          ? '컨셉트 옥상 이송: 빈 바스켓 내리기 / 옥상 인계' : '컨셉트 옥상 이송: 옥상 인원 바스켓 탑승'
          : t < timing.launch ? '중량 수송기 수직 이륙' : t < timing.transit ? '중량 수송기 항로 비행'
            : t < timing.approach ? '수송기가 옥상 수신 구역에 접근' : t < timing.delivery ? '옥상에 물자 4세트 투하'
              : t < timing.retract ? '옥상 물자 인계 / 슬링 회수' : t < cargoMissionDuration(u) ? '수송기 복귀 회수' : '옥상 물자 4세트 인도 완료 / 수송기 회수됨';
    }
  }
}

function updateConnection(s: State) {
  const connected = s.approvals.connection && !!available(s, 'booster');
  if (connected !== s.water.connected) {
    log(s, `water-${connected ? 'connected' : 'disconnected'}-${s.time.toFixed(1)}`,
      connected ? '이동 증압차 배치 완료: 완충 수조와 현장 분사 배관 연결.' : '이동 증압차 작업 중지: 배관 감압, 완충 수량은 유지.', connected ? 'success' : 'warning');
  }
  s.water.connected = connected;
  if (!connected) { s.water.inflow = 0; s.water.outflow = 0; }
}

function updateFireHoseTask(s: State) {
  const drone = available(s, 'fire-drone');
  if (!drone) return;
  const ready = fireAircraftReadyCount(drone);
  if (fireHoseChainReady(drone)) {
    drone.task = waterDemand(s) > 0 && s.water.outflow > 0.001
      ? '컨셉트 시연: 2대 구간 지지 / 말단 분사기 물 분사'
      : '컨셉트 호스 준비: 2대 구간 지지 / 말단이 배관과 급수 대기';
    return;
  }
  const t = drone.airTime ?? 0;
  const launched = t > 0 ? AIRCRAFT_TIMING.fire.launchOffsets.filter(offset => t >= offset).length : 0;
  drone.task = ready > 0 ? `구간 지지: ${ready}/2대 지지 배치 / 말단 분사기 대기 중`
    : `차례로 이륙: ${launched}/3대 / 호스 구간 방출과 지지`;
}

function supply(s: State, dt: number) {
  const w = s.water;
  w.sourceAvailable = !s.flags.lowWater;
  w.inflow = 0; w.outflow = 0;
  updateConnection(s);
  for (const unit of s.units) {
    const u = unit as Unit;
    if (u.kind !== 'water') continue;
    if (u.status === 'refilling') {
      u.task = w.sourceAvailable ? '수원 급수' : '수원 부족, 회복 대기 중';
      if (!w.sourceAvailable) continue;
      u.water = Math.min(u.capacity, u.water + 100 * dt);
      if (u.water >= u.capacity) {
        u.cycles = (u.cycles ?? 0) + 1; w.refillCycles++;
        log(s, `refill-${u.id}-${u.cycles}`, `${u.name} 급수 완료, 도로를 따라 현장으로 복귀.`, 'success');
        u.refillTrip = false; routeUnit(s, u, stagingFor(u.id));
      }
    } else if (active(u) && w.connected) {
      const transfer = Math.min(u.water, 32 * dt, w.capacity - w.buffer);
      u.water -= transfer; w.buffer += transfer; w.inflow += transfer / dt;
      u.task = transfer > 0 ? '이동 증압차 완충 수조에 급수' : '만탄 대기 / 연결 유지';
      if (u.water <= 0.001) {
        u.water = 0; u.refillTrip = true;
        const source = [...WATER_POINTS].sort((a, b) => distance(a, u.position) - distance(b, u.position))[0];
        routeUnit(s, u, source);
        log(s, `refill-depart-${u.id}-${u.cycles ?? 0}`, `${u.name} 인터페이스를 떠나 급수, 이동 증압차 완충 수조는 급수를 계속합니다.`);
      }
    }
  }
  const boom = available(s, 'boom');
  const demanded = requestedFlow(s);
  const used = Math.min(w.buffer, waterDemand(s) * dt);
  w.buffer -= used; w.totalUsed += used; w.outflow = used / dt;
  if (s.approvals.connection && demanded > 0 && w.outflow < demanded - 0.001) {
    w.interruptedFor += dt;
    log(s, 'water-interruption', '증압 또는 완충 수량 부족: 분사 유량 저하, 급수 회복 대기 중.', 'warning');
  }
  if (boom) boom.task = w.outflow > 0 ? '양고 분사로 화세 억제' : '배관과 급수 대기 중';
  updateFireHoseTask(s);
  const booster = available(s, 'booster');
  if (booster) booster.task = w.connected ? w.outflow > 0 ? '이동 증압 / 안정압 급수' : '증압 모듈 급수 대기' : '배관 연결 승인 대기 중';
}

function rescue(s: State, dt: number) {
  const ladder = available(s, 'ladder');
  if (!s.life.confirmed || !s.approvals.rescue || !ladder || s.life.rescued) return;
  s.rescueProgress = (s.rescueProgress ?? 0) + dt;
  ladder.task = '사다리 접근 / 인원 이동';
  if (s.rescueProgress >= 70) {
    s.life.rescued = 2; s.approvals.lift = false; clearCargoRescueRequests(s); ladder.task = '고립자 2명 이동 완료';
    log(s, 'rescue-complete', '사다리 구조 완료: 고립자 2명을 지상 안전 구역으로 이동.', 'success');
  }
}

export function advance(state: SimulationState, dt: number): SimulationState {
  if (!state.playing || state.complete || !Number.isFinite(dt) || dt <= 0) return state;
  const s: State = structuredClone(state);
  const endTime = Math.min(180, Number((s.time + dt * s.speed).toFixed(9)));
  let remaining = endTime - s.time;
  // Substeps prevent resource or authorization events being skipped at high speed.
  while (remaining > 0.00001) {
    const step = Math.min(0.1, remaining); remaining -= step; s.time = Math.min(180, s.time + step);
    permissions(s); scheduleDispatch(s); equipment(s, step); supply(s, step); rescue(s, step);
    const phase = s.time < 2 ? 0 : s.time < 28 ? 1 : s.time < 48 ? 2 : s.time < 95 ? 3 : s.time < 150 ? 4 : 5;
    if (phase !== s.phase) { s.phase = phase; log(s, `phase-${phase}`, `단계 진입: ${PHASES[phase]}.`); }
  }
  s.time = endTime;
  if (s.time >= 180) {
    s.complete = true; s.playing = false; s.approvals.lift = false; clearCargoRescueRequests(s);
    log(s, 'complete', s.life.rescued ? '시연 종료: 인명 구조 완료, 보장 지표를 검토하세요.' : '시연 시간 종료: 구조 조건 미충족, 성공적인 구조로 기록하지 않습니다.', s.life.rescued ? 'success' : 'warning');
  }
  return s;
}

export function applyCommand(state: SimulationState, command: Command): SimulationState {
  if (command.type === 'reset') return createInitialState();
  const s: State = structuredClone(state);
  switch (command.type) {
    case 'toggle-play': if (!s.complete) s.playing = !s.playing; break;
    case 'speed': if ([0.5, 1, 2, 4].includes(command.value)) s.speed = command.value; break;
    case 'mode': s.mode = command.value; log(s, `mode-${s.mode}-${s.time}`, s.mode === 'guided' ? '안내 모드 전환: 핵심 승인은 보이는 지휘 이벤트로 진행됩니다.' : '지휘 모드 전환: 수동 승인 대기 중.'); break;
    case 'confirm-life':
      if (s.life.detected) { s.life.confirmed = true; log(s, 'manual-confirm', '지휘관 수동 검토: 생명 신호 확인.', 'success'); }
      else log(s, 'confirm-denied', '아직 생명 신호가 감지되지 않아 확인할 수 없습니다.', 'warning');
      break;
    case 'request-cargo-rescue': {
      const cargo = s.units.find(unit => unit.kind === 'cargo');
      if (cargo?.airRescueRequested || s.approvals.lift) break;
      const blocker = cargoRescueBlocker(s);
      if (!cargo || blocker) {
        log(s, `cargo-rescue-denied-${s.time}`, `중량 드론 인양 미승인: ${blocker ?? '중량 드론 사용 불가'}.`, 'warning');
        break;
      }
      cargo.airRescueRequested = true;
      log(s, `cargo-rescue-request-${s.time}`, '수동 개입: C01의 이번 회차 옥상 인양 승인. 물자 인계와 수신 조건이 충족되면 실행합니다.', 'success');
      break;
    }
    case 'approve':
      if (command.key === 'lift' && (s.complete || s.life.rescued > 0 || !s.flags.liftConcept || s.flags.droneFault || !s.life.confirmed || !s.units.some(cargoLiftReady))) {
        log(s, `lift-denied-${s.time}`, '컨셉트 옥상 이송이 스위치, 생명 확인 또는 하역 후 잔여 호버링 시간 조건을 충족하지 못해 승인을 거부합니다.', 'warning'); break;
      }
      s.approvals[command.key] = true;
      if (command.key === 'lift') clearCargoRescueRequests(s);
      log(s, `approve-${command.key}-${s.time}`, `수동 승인: ${({ dispatch: '출동', connection: '급수 연결', rescue: '인명 구조', lift: '컨셉트 옥상 이송 시험(별도 기록, 사다리 구조 제외)' })[command.key]}.`, 'success');
      if (command.key === 'dispatch') scheduleDispatch(s);
      break;
    case 'dispatch': { const u = s.units.find(u => u.id === command.id); if (u) dispatch(s, u); break; }
    case 'recall': {
      const u = s.units.find(u => u.id === command.id) as Unit | undefined;
      if (u?.airRescueRequested) u.airRescueRequested = false;
      if (u && !['recalled', 'standby'].includes(u.status) && (u.status !== 'returning' || u.airPendingRoute?.returning === false)) {
        if (u.kind === 'ladder') s.rescueProgress = 0;
        if (u.kind === 'cargo') s.approvals.lift = false;
        beginAircraftReturn(u);
        u.refillTrip = false; routeUnit(s, u, u.home, true);
        log(s, `recall-${u.id}-${s.time}`, `${u.name}${u.airReturning ? '현재 임무를 취소하고 비행체 회수와 인원 탑승 후 복귀합니다.' : u.crewReturning ? '지상 소방대원을 소집 중이며 전원 탑승 후 복귀합니다.' : '현재 임무를 취소하고 도로를 따라 복귀합니다.'}`, 'warning');
      }
      break;
    }
    case 'flag':
      s.flags[command.key] = command.value;
      log(s, `flag-${command.key}-${s.time}`, `${({ blockedRoad: '도로 차단', lowWater: '수원 부족', droneFault: '드론 고장', powerFault: '에너지 고장', airConcept: '공중 컨셉트 시연', liftConcept: '컨셉트 운반' })[command.key]}: ${command.value ? '켜기' : '끄기'}.`, command.value ? 'warning' : 'info');
      if (command.key === 'blockedRoad') s.units.filter(u => !u.airReturning && (['enroute', 'returning'].includes(u.status) || (u as Unit).travelHold)).forEach(u => routeUnit(s, u, u.destination, u.status === 'returning' || (u as Unit).returningHome));
      if (command.key === 'liftConcept' && !command.value) {
        s.approvals.lift = false;
        s.units.filter(u => u.kind === 'cargo' && (u.airRescuePassenger || u.airRescueDelivered || (u.airLiftDeployment ?? 0) > 0 || (u.airRescueBoarding ?? 0) > 0))
          .forEach(u => beginAircraftReturn(u));
      }
      if (command.key === 'droneFault' && command.value) s.approvals.lift = false;
      if (command.key === 'lowWater') s.water.sourceAvailable = !command.value;
      s.units.forEach(u => refreshFault(s, u));
      break;
  }
  updateCargoRescueRequest(s);
  updateConnection(s);
  s.water.outflow = Math.min(s.water.outflow, waterDemand(s));
  updateFireHoseTask(s);
  return s;
}
