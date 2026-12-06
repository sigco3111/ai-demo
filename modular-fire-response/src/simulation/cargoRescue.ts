import type { SimulationState } from '../types';
import { CARGO_LIFT_LATEST_START } from './aircraft';

export function cargoRescueBlocker(state: SimulationState): string | null {
  const cargo = state.units.find(unit => unit.kind === 'cargo');
  if (state.complete) return '이번 회차 시연이 종료되었습니다';
  if (!cargo) return '중량 드론 사용 불가';
  if (cargo.airRescueDelivered) return '이번 회차 옥상 인양이 완료되었습니다';
  if (cargo.airRescuePassenger) return '인원이 바스켓 안에 있음, 지상 인계 대기 중';
  if (state.life.rescued > 0) return '이번 회차 사다리 구조가 완료되어 인양 임무를 추가할 수 없습니다';
  if (!state.flags.liftConcept) return '인원 운반 컨셉트 활성화 대기 중';
  if (state.flags.droneFault) return '드론 고장, 인양 임무 추가 금지';
  if (cargo.battery <= 8) return 'C01 배터리 부족, 에너지 보급 대기 중';
  if (cargo.airReturning || cargo.status === 'returning') return 'C01 회수 또는 철수 중';
  if (!['standby', 'enroute', 'deploying', 'working', 'recalled'].includes(cargo.status)) return 'C01 현재 사용 불가';
  const time = cargo.airTime ?? 0;
  if (!Number.isFinite(time) || time < 0) return 'C01 출동 상태가 유효하지 않음';
  if (time > CARGO_LIFT_LATEST_START + 0.00000001) return '이번 회차 옥상 인계 시간을 놓쳤습니다';
  if (!state.life.confirmed) return state.life.detected ? '생명 신호 수동 검토 대기 중' : '정찰의 인원 단서 발견 대기 중';
  if ((cargo.airLiftDeployment ?? 0) > 0 || (cargo.airRescueBoarding ?? 0) > 0) return '옥상 바스켓 인계가 이미 시작되었습니다';
  return null;
}
