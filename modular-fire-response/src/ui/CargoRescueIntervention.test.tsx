import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Dashboard } from './Dashboard';
import { advance, applyCommand, createInitialState } from '../simulation';
import { cargoFlightTime } from '../simulation/aircraft';
import type { Command, SimulationState, ViewMode } from '../types';
import type { DashboardProps } from './types';

afterEach(cleanup);

function props(state = createInitialState(), selectedId = 'incident'): DashboardProps {
  return {
    state, selectedId, command: vi.fn(), select: vi.fn(), view: 'overview',
    setView: vi.fn(), camera: vi.fn(), touring: false, setTouring: vi.fn(), contextLost: false,
  };
}

function discoveredLife() {
  let state = applyCommand(createInitialState(), { type: 'mode', value: 'command' });
  state = applyCommand(state, { type: 'dispatch', id: 'R01' });
  while (!state.life.detected && state.time < 60) state = advance(state, 0.5);
  if (!state.life.detected) throw new Error('The real reconnaissance sortie did not detect life');
  return state;
}

function eligibleState() {
  let state = applyCommand(discoveredLife(), { type: 'confirm-life' });
  state = applyCommand(state, { type: 'flag', key: 'liftConcept', value: true });
  return state;
}

function intervention() {
  return within(screen.getByRole('region', { name: '중량 드론 인양' }));
}

function authorization() {
  return intervention().getByRole('button', { name: '이번 회차 인양 승인' }) as HTMLButtonElement;
}

function renderSurface(p: DashboardProps) {
  render(<Dashboard {...p} />);
  if (p.selectedId === 'incident') fireEvent.click(screen.getByRole('button', { name: '개입' }));
}

function renderHost(initial: SimulationState, initialSelection = 'incident') {
  const commands: Command[] = [];
  const camera = vi.fn();
  let current = initial;
  let update: (seconds: number) => void;
  function Host() {
    const [state, setState] = useState(initial);
    const [selectedId, select] = useState(initialSelection);
    const [view, setView] = useState<ViewMode>('overview');
    const [touring, setTouring] = useState(false);
    current = state;
    update = seconds => setState(previous => advance(previous, seconds));
    return <Dashboard
      state={state} selectedId={selectedId} select={select} view={view} setView={setView}
      command={command => { commands.push(command); setState(previous => applyCommand(previous, command)); }}
      camera={camera} touring={touring} setTouring={setTouring} contextLost={false}
    />;
  }
  render(<Host />);
  if (initialSelection === 'incident') fireEvent.click(screen.getByRole('button', { name: '개입' }));
  const advanceBy = (seconds: number) => act(() => update(seconds));
  return {
    commands, camera, advanceBy,
    advanceToCargoTime(time: number) {
      const cargo = () => current.units.find(unit => unit.id === 'C01')!;
      while (cargoFlightTime(cargo()) === 0 && current.time < 160 && current.playing) advanceBy(0.5);
      if (cargoFlightTime(cargo()) === 0) throw new Error('C01 has not been explicitly dispatched and launched');
      advanceBy(Math.max(0, time - cargoFlightTime(cargo())) / current.speed);
    },
  };
}

describe('cargo rescue intervention discovery and deliberate commands', () => {
  it.each(['incident', 'C01'])('exposes a single dedicated intervention in %s', selectedId => {
    const p = props(createInitialState(), selectedId);
    renderSurface(p);
    expect(intervention().getByRole('heading', { name: '중량 드론 인양' })).toBeTruthy();
    expect(screen.getAllByRole('checkbox', { name: '인원 운반 · 고위험 컨셉트' })).toHaveLength(1);
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('인원 운반 컨셉트 활성화 대기 중')).toBeTruthy();
    expect(p.command).not.toHaveBeenCalled();
  });

  it('makes opting in a flag change only, without confirming, dispatching, or authorizing', () => {
    const p = props(discoveredLife());
    renderSurface(p);
    fireEvent.click(intervention().getByRole('checkbox', { name: '인원 운반 · 고위험 컨셉트' }));
    expect(p.command).toHaveBeenCalledExactlyOnceWith({ type: 'flag', key: 'liftConcept', value: true });
    expect(p.camera).not.toHaveBeenCalled();
    expect(p.setView).not.toHaveBeenCalled();
  });

  it('allows an explicit preauthorization before C01 dispatch without unrelated effects', () => {
    const p = props(applyCommand(eligibleState(), { type: 'toggle-play' }));
    renderSurface(p);
    expect(authorization().disabled).toBe(false);
    fireEvent.click(authorization());
    expect(p.command).toHaveBeenCalledExactlyOnceWith({ type: 'request-cargo-rescue' });
    expect(screen.getByRole('button', { name: '시연 계속' })).toBeTruthy();
    expect(p.select).not.toHaveBeenCalled();
    expect(p.setView).not.toHaveBeenCalled();
  });

  it.each(['중량 드론 위치 찾기', '중량 드론 따라가기'])('provides a named %s control without simulation commands', label => {
    const p = props();
    renderSurface(p);
    const button = intervention().getByRole('button', { name: label });
    expect(button.getAttribute('title')).toBe(label);
    fireEvent.click(button);
    expect(p.select).toHaveBeenCalledWith('C01');
    if (label.startsWith('중량 드론 위치 찾기')) expect(p.camera).toHaveBeenCalledWith('focus');
    else {
      expect(p.setView).toHaveBeenCalledWith('follow');
      expect(p.setTouring).toHaveBeenCalledWith(false);
    }
    expect(p.command).not.toHaveBeenCalled();
  });

  it('reframes an already selected C01 on every follow request', () => {
    const p = props(createInitialState(), 'C01');
    p.view = 'follow';
    renderSurface(p);
    const button = intervention().getByRole('button', { name: '중량 드론 따라가기' });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(p.camera).toHaveBeenCalledTimes(2);
    expect(p.camera).toHaveBeenLastCalledWith('focus');
    expect(p.setView).toHaveBeenLastCalledWith('follow');
    expect(p.command).not.toHaveBeenCalled();
  });

  it('shows a confirmation action only after a real life detection and keeps authorization disabled until then', () => {
    const host = renderHost(applyCommand(discoveredLife(), { type: 'toggle-play' }));
    fireEvent.click(intervention().getByRole('checkbox', { name: '인원 운반 · 고위험 컨셉트' }));
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('생명 신호 수동 검토 대기 중')).toBeTruthy();
    fireEvent.click(intervention().getByRole('button', { name: '생명 신호 수동 검토' }));
    expect(authorization().disabled).toBe(false);
    expect(intervention().queryByRole('button', { name: '생명 신호 수동 검토' })).toBeNull();
    expect(host.commands).toEqual([
      { type: 'flag', key: 'liftConcept', value: true }, { type: 'confirm-life' },
    ]);
    expect(screen.getByRole('button', { name: '시연 계속' })).toBeTruthy();
  });

  it('does not offer confirmation before reconnaissance has found a signal', () => {
    const state = applyCommand(createInitialState(), { type: 'flag', key: 'liftConcept', value: true });
    renderSurface(props(state));
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('정찰의 인원 단서 발견 대기 중')).toBeTruthy();
    expect(intervention().queryByRole('button', { name: '생명 신호 수동 검토' })).toBeNull();
  });
});

describe('simulation-backed cargo rescue UI', () => {
  it('retains preauthorization across both surfaces and visibly advances through supplies, boarding, and ground handoff', () => {
    const host = renderHost(applyCommand(eligibleState(), { type: 'toggle-play' }));
    fireEvent.click(authorization());
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('이번 회차 승인됨, 운반차 출동 대기')).toBeTruthy();
    expect(intervention().getByRole('button', { name: '이번 회차 승인 취소' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '시연 계속' })).toBeTruthy();
    fireEvent.click(intervention().getByRole('button', { name: '중량 드론 위치 찾기' }));
    expect(screen.getByRole('heading', { name: '중량 드론 C01', level: 2 })).toBeTruthy();
    expect(intervention().getByText('이번 회차 승인됨, 운반차 출동 대기')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '출동' }));
    expect(intervention().getByText('이번 회차 승인됨, 운반차 도착 대기')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '시연 계속' }));
    host.advanceToCargoTime(10);
    expect(intervention().getByText('이번 회차 승인됨, 옥상 물자 전달 대기')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    host.advanceToCargoTime(34);
    expect(screen.getByText('물자 전달').textContent).toContain('4');
    host.advanceToCargoTime(35);
    expect(intervention().getByText('빈 바스켓 내리기 · 옥상 인계')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    host.advanceToCargoTime(37.5);
    expect(intervention().getByText('옥상 인원 바스켓 탑승')).toBeTruthy();
    host.advanceToCargoTime(39);
    expect(intervention().getByText('바스켓에 인원 탑승 · 지상 인계 구역으로 운반')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    host.advanceToCargoTime(59.5);
    expect(intervention().getByText('지상 인계 · 인원 탑승 바스켓 내리기')).toBeTruthy();
    host.advanceToCargoTime(62.5);
    expect(intervention().getByText('지상 인계 · 인원이 바스켓에서 내림')).toBeTruthy();
    host.advanceToCargoTime(64);
    expect(intervention().getByText('지상 인계 완료 · 빈 바스켓 회수')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    expect(screen.getByText('안전 이동').textContent).toContain('0');
    host.advanceToCargoTime(72);
    expect(intervention().getByText('이번 회차 인양 완료 · 비행체 회수됨')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    expect(host.commands.filter(command => command.type === 'request-cargo-rescue')).toHaveLength(1);
  });

  it('cancels pending authorization without recalling supplies or reviving authorization on recheck', () => {
    const host = renderHost(eligibleState(), 'C01');
    fireEvent.click(authorization());
    fireEvent.click(screen.getByRole('button', { name: '출동' }));
    host.advanceToCargoTime(10);
    fireEvent.click(intervention().getByRole('button', { name: '이번 회차 승인 취소' }));
    expect(host.commands.at(-1)).toEqual({ type: 'flag', key: 'liftConcept', value: false });
    expect(host.commands.some(command => command.type === 'recall')).toBe(false);
    expect((intervention().getByRole('checkbox') as HTMLInputElement).checked).toBe(false);
    fireEvent.click(intervention().getByRole('checkbox'));
    expect(authorization().disabled).toBe(false);
    expect(intervention().queryByRole('button', { name: '이번 회차 승인 취소' })).toBeNull();
    host.advanceToCargoTime(36);
    expect(intervention().getByText('물자 전달 완료 · 옥상 인계 대기')).toBeTruthy();
    host.advanceToCargoTime(64);
    expect(intervention().getByText('이번 회차 물자 비행 종료')).toBeTruthy();
    expect(screen.getByText('물자 전달').textContent).toContain('4');
    expect(authorization().disabled).toBe(true);
    expect(host.commands.filter(command => command.type === 'request-cargo-rescue')).toHaveLength(1);
  });

  it('keeps the occupied recovery visible and finishes the ground handoff after cancellation', () => {
    const host = renderHost(eligibleState(), 'C01');
    fireEvent.click(authorization());
    fireEvent.click(screen.getByRole('button', { name: '출동' }));
    host.advanceToCargoTime(39);
    fireEvent.click(intervention().getByRole('button', { name: '인계 취소 후 회수' }));
    expect(host.commands.at(-1)).toEqual({ type: 'flag', key: 'liftConcept', value: false });
    expect(intervention().getByText('인원 회수 중, 지상 인계를 계속 완료')).toBeTruthy();
    expect(intervention().getByText('바스켓에 인원 탑승 · 지상 인계 구역으로 운반')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
    host.advanceToCargoTime(64);
    expect(intervention().getByText('지상 인계 완료 · 빈 바스켓 회수')).toBeTruthy();
    expect(intervention().getByText('이번 회차 옥상 인양이 완료되었습니다')).toBeTruthy();
    expect(intervention().queryByText('인계 취소됨, 안전 회수 진행 중')).toBeNull();
    expect(screen.getByText('안전 이동').textContent).toContain('0');
    host.advanceToCargoTime(67);
    expect(intervention().getByText('지상 인계 완료 · 복귀 회수')).toBeTruthy();
    expect(intervention().getByText('이번 회차 옥상 인양이 완료되었습니다')).toBeTruthy();
    host.advanceToCargoTime(72);
    expect(intervention().getByText('이번 회차 인양 완료 · 비행체 회수됨')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
  });

  it('shows withdrawal when ladder completion revokes authorization during boarding', () => {
    let state = applyCommand(eligibleState(), { type: 'dispatch', id: 'L01' });
    while (state.units.find(unit => unit.id === 'L01')!.status !== 'working' && state.time < 100) state = advance(state, 0.5);
    state = applyCommand(state, { type: 'approve', key: 'rescue' });
    state = applyCommand(state, { type: 'request-cargo-rescue' });
    let probe = applyCommand(state, { type: 'dispatch', id: 'C01' });
    while (!(probe.units.find(unit => unit.id === 'C01')!.airTime ?? 0) && probe.time < 150) probe = advance(probe, 0.5);
    const launchDelay = probe.time - state.time - (probe.units.find(unit => unit.id === 'C01')!.airTime ?? 0);
    state = advance(state, 70 - launchDelay - 38);
    state = applyCommand(state, { type: 'dispatch', id: 'C01' });
    const host = renderHost(state, 'C01');
    host.advanceToCargoTime(37.5);
    expect(intervention().getByText('옥상 인원 바스켓 탑승')).toBeTruthy();
    host.advanceBy(1);
    expect(intervention().getByText('인계 취소 · 인원이 옥상으로 복귀')).toBeTruthy();
    expect(intervention().queryByText('옥상 인원 바스켓 탑승')).toBeNull();
    expect(intervention().getByText('이번 회차 사다리 구조가 완료되어 인양 임무를 추가할 수 없습니다')).toBeTruthy();
    expect(authorization().disabled).toBe(true);
  });

  it('explains a fault without offering a replacement authorization', () => {
    let state = eligibleState();
    state = applyCommand(state, { type: 'request-cargo-rescue' });
    state = applyCommand(state, { type: 'flag', key: 'droneFault', value: true });
    const host = renderHost(state);
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('드론 고장, 인양 임무 추가 금지')).toBeTruthy();
    expect(intervention().queryByRole('button', { name: '이번 회차 승인 취소' })).toBeNull();
    fireEvent.click(authorization());
    expect(host.commands).toHaveLength(0);
  });

  it('explains the expired pickup window without resetting or dispatching another sortie', () => {
    let state = applyCommand(eligibleState(), { type: 'dispatch', id: 'C01' });
    while ((state.units.find(unit => unit.id === 'C01')!.airTime ?? 0) < 40 && !state.complete) state = advance(state, 0.5);
    const p = props(state);
    renderSurface(p);
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('이번 회차 옥상 인계 시간을 놓쳤습니다')).toBeTruthy();
    fireEvent.click(authorization());
    expect(p.command).not.toHaveBeenCalled();
  });

  it('explains the completed demo and does not silently restart it', () => {
    const p = props(advance(eligibleState(), 180));
    renderSurface(p);
    expect(authorization().disabled).toBe(true);
    expect(intervention().getByText('이번 회차 시연이 종료되었습니다')).toBeTruthy();
    fireEvent.click(authorization());
    expect(p.command).not.toHaveBeenCalled();
  });
});
