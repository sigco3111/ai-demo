import { useId } from 'react';
import { ArrowDownToLine, Focus, ScanEye, ShieldCheck, Undo2, Users } from 'lucide-react';
import type { SimulationState, UnitState } from '../types';
import { AIRCRAFT_TIMING, CARGO_LIFT_LATEST_START, cargoFlightTime } from '../simulation/aircraft';
import { cargoRescueBlocker } from '../simulation/cargoRescue';
import type { DashboardProps } from './types';
import './CargoRescueIntervention.css';

type Props = Pick<DashboardProps, 'state' | 'command' | 'select' | 'camera' | 'setView' | 'setTouring'>;

function rescueStage(state: SimulationState, cargo?: UnitState) {
  if (!cargo) return '중량 드론 사용 불가';
  const time = cargoFlightTime(cargo);
  const rescue = AIRCRAFT_TIMING.roofRescue;
  const flight = AIRCRAFT_TIMING.cargo;
  // The passenger flag stays latched after handoff to preserve the return route.
  if (cargo.airRescueDelivered) {
    if (time < rescue.groundRetract) return '지상 인계 완료 · 빈 바스켓 회수';
    return time < rescue.mission ? '지상 인계 완료 · 복귀 회수' : '이번 회차 인양 완료 · 비행체 회수됨';
  }
  if (cargo.airRescuePassenger) {
    if (time < rescue.groundApproach) return '바스켓에 인원 탑승 · 지상 인계 구역으로 운반';
    return time < rescue.groundLower ? '지상 인계 · 인원 탑승 바스켓 내리기' : '지상 인계 · 인원이 바스켓에서 내림';
  }
  if (cargo.airReturning) {
    if ((cargo.airRescueBoarding ?? 0) > 0) return '인계 취소 · 인원이 옥상으로 복귀';
    return (cargo.airLiftDeployment ?? 0) > 0 ? '인계 취소 · 빈 바스켓 회수' : '비행체 복귀 회수';
  }
  if ((cargo.airRescueBoarding ?? 0) > 0) {
    return state.approvals.lift ? '옥상 인원 바스켓 탑승' : '인계 취소 · 인원이 옥상으로 복귀';
  }
  if ((cargo.airLiftDeployment ?? 0) > 0) {
    return state.approvals.lift ? '빈 바스켓 내리기 · 옥상 인계' : '인계 취소 · 빈 바스켓 회수';
  }
  if (cargo.status === 'standby') return '공항 운반차 대기 중';
  if (cargo.status === 'recalled') return '공항 운반차 철수 완료';
  if (cargo.status === 'returning') return '공항 운반차 철수 중';
  if (cargo.status === 'enroute') return '공항 운반차 현장 이동 중';
  if (cargo.status === 'deploying') return '공항 운반차 전개 중';
  if (cargo.status === 'fault') return '장비 고장 잠금';
  if (time === 0) return '비행체 이륙 대기';
  if (time < flight.launch) return '비행체 수직 이륙';
  if (time < flight.transit) return '옥상 수신 구역으로 비행';
  if (time < flight.approach) return '옥상 수신 구역 접근';
  if (time < flight.delivery) return '옥상에 물자 투하';
  if (time <= CARGO_LIFT_LATEST_START) return '물자 전달 완료 · 옥상 인계 대기';
  if (time < flight.retract) return '탑승 시간 초과 · 슬링 회수';
  return time < flight.mission ? '수송기 복귀 중' : '이번 회차 물자 비행 종료';
}

function pendingReason(cargo: UnitState, delivered: number) {
  if (cargo.status === 'standby' || cargo.status === 'recalled') return '이번 회차 승인됨, 운반차 출동 대기';
  if (cargo.status === 'enroute') return '이번 회차 승인됨, 운반차 도착 대기';
  if (cargo.status === 'deploying') return '이번 회차 승인됨, 운반차 전개 대기';
  return delivered < 4 || cargoFlightTime(cargo) < AIRCRAFT_TIMING.cargo.delivery
    ? '이번 회차 승인됨, 옥상 물자 전달 대기' : '이번 회차 승인됨, 옥상 바스켓 인계 대기';
}

export function CargoRescueIntervention({ state, command, select, camera, setView, setTouring }: Props) {
  const id = useId();
  const cargo = state.units.find(unit => unit.kind === 'cargo');
  const blocker = cargoRescueBlocker(state);
  const boarding = (cargo?.airRescueBoarding ?? 0) > 0;
  const basketDeployed = (cargo?.airLiftDeployment ?? 0) > 0;
  const occupied = !!cargo?.airRescuePassenger && !cargo.airRescueDelivered;
  const pending = !!cargo?.airRescueRequested;
  const active = state.approvals.lift || boarding || basketDeployed || occupied;
  const disabled = !!blocker || pending || active || !!cargo?.airRescueDelivered;
  const canCancel = !state.complete && !cargo?.airRescueDelivered && (pending || active);
  const reason = state.complete || cargo?.airRescueDelivered ? blocker
    : occupied && cargo?.airRescueRecovery ? '인원 회수 중, 지상 인계를 계속 완료'
      : occupied ? '인원이 바스켓 안에 있음, 지상 인계 대기'
        : cargo?.airReturning && (boarding || basketDeployed) ? '인계 취소됨, 안전 회수 진행 중'
          : pending && cargo ? blocker ?? pendingReason(cargo, state.metrics.delivered)
            : state.approvals.lift ? '이번 회차 인양 승인됨'
              : blocker ?? '아직 승인되지 않음';
  const status = cargo?.airRescueDelivered ? 'complete' : cargo?.airReturning ? 'recovery'
    : active ? 'active' : pending ? 'pending' : 'idle';
  return (
    <section className="cargo-rescue-intervention" aria-labelledby={`${id}-title`}>
      <div className="cargo-rescue-heading">
        <h3 id={`${id}-title`}><Users size={15} aria-hidden="true" />중량 드론 인양</h3>
        <div className="cargo-rescue-view-actions">
          <button
            type="button" className="cargo-rescue-icon" title="중량 드론 위치 찾기" aria-label="중량 드론 위치 찾기"
            disabled={!cargo} onClick={() => { if (cargo) { select(cargo.id); camera('focus'); } }}
          ><Focus size={15} aria-hidden="true" /></button>
          <button
            type="button" className="cargo-rescue-icon" title="중량 드론 따라가기" aria-label="중량 드론 따라가기"
            disabled={!cargo} onClick={() => { if (cargo) { select(cargo.id); setTouring(false); setView('follow'); camera('focus'); } }}
          ><ScanEye size={15} aria-hidden="true" /></button>
        </div>
      </div>
      <label className="cargo-rescue-opt-in">
        <span>인원 운반 · 고위험 컨셉트</span>
        <input
          className="cargo-rescue-checkbox" type="checkbox" checked={state.flags.liftConcept}
          aria-describedby={`${id}-risk`}
          onChange={event => command({ type: 'flag', key: 'liftConcept', value: event.target.checked })}
        />
      </label>
      <div className="cargo-rescue-progress" aria-live="polite" aria-atomic="true" data-state={status}>
        <p className="cargo-rescue-stage"><ArrowDownToLine size={15} aria-hidden="true" /><strong>{rescueStage(state, cargo)}</strong></p>
        <p className="cargo-rescue-reason" id={`${id}-reason`}>{reason}</p>
      </div>
      <div className="cargo-rescue-actions">
        {state.life.detected && !state.life.confirmed && !state.complete && !state.life.rescued && (
          <button type="button" onClick={() => command({ type: 'confirm-life' })}>
            <ShieldCheck size={14} aria-hidden="true" />생명 신호 수동 검토
          </button>
        )}
        <button
          type="button" className="cargo-rescue-authorize" disabled={disabled}
          aria-describedby={`${id}-reason ${id}-risk`} onClick={() => command({ type: 'request-cargo-rescue' })}
        ><ShieldCheck size={14} aria-hidden="true" />이번 회차 인양 승인</button>
        {canCancel && (
          <button
            type="button" disabled={cargo?.airReturning} aria-describedby={`${id}-reason`}
            onClick={() => command({ type: 'flag', key: 'liftConcept', value: false })}
          ><Undo2 size={14} aria-hidden="true" />{basketDeployed || boarding || occupied ? '인계 취소 후 회수' : '이번 회차 승인 취소'}</button>
        )}
      </div>
      <p className="cargo-rescue-risk" id={`${id}-risk`}>고위험 연구 컨셉트, 공학적 검증 전이며 안전 이동 인원에 포함하지 않습니다.</p>
    </section>
  );
}
