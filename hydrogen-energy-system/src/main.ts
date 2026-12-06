import '@fontsource/rajdhani/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './style.css';
import { EnergyScene } from './scene';
import { simulate, defaults, storageCapacity, type Controls } from './simulation';
import { devices } from './devices';
import { palette, carrierNames, type Carrier } from './palette';

const icons: Record<string, string> = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  network: '<rect x="8" y="2" width="8" height="6" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
  chart: '<path d="M3 3v18h18M6 15l4-5 4 3 6-8"/>',
  settings: '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
  leaf: '<path d="M20 3C6 1 1 8 6 15s16 4 14-12ZM5 20 16 8"/>',
  tank: '<ellipse cx="12" cy="5" rx="7" ry="3"/><path d="M5 5v14c0 4 14 4 14 0V5M5 11c0 4 14 4 14 0"/>',
  activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  wind: '<path d="M3 8h12a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h5a3 3 0 1 1-3 3"/>',
  temp: '<path d="M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0Z"/><path d="M12 8v9"/>',
  rotate: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10v10M3 7l9 5 9-5M7 4l10 6"/>',
  target: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 15v6h16v-6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/><path d="M12 7v5l3 2"/>',
};
const icon = (name: string, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.activity}</svg>`;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element: ${selector}`);
  return element;
};
const format = (n: number, digits = 1) => n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const carriers = Object.keys(carrierNames) as Carrier[];
const controls = { ...defaults };
let stored = 2480;
let state = simulate(controls, stored);
let paused = false;
let speed = 1;
let selected = 'electrolyzer';
let scene: EnergyScene | undefined;
let elapsed = 0;
let filtered: Carrier | null = null;
const logEntries: { time: string; text: string }[] = [{ time: '00:00:00', text: '시뮬레이션 초기화 완료 · 5종 에너지 흐름 보존 검사 통과' }];
const history: { second: number; generation: number; demand: number; hydrogen: number }[] = [];
for (const [key, value] of Object.entries(palette)) document.documentElement.style.setProperty(`--${key}`, value);

function slider(key: keyof Controls, label: string, min: number, max: number, step: number, unit: string, symbol: string) {
  return `<div class="slider-control ${['electric', 'heat', 'cold'].includes(key) ? `load-slider carrier-${key === 'electric' ? 'electricity' : key}` : ''}">
    <label for="control-${key}"><span>${icon(symbol)}${label}</span><span class="slider-reading"><output id="value-${key}" for="control-${key}">${controls[key]}</output><small>${unit}</small></span></label>
    <input id="control-${key}" data-control="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${controls[key]}" aria-label="${label}">
    <div class="range-limits"><span>${min}${unit}</span><span>${max}${unit}</span></div>
  </div>`;
}

$('#app').innerHTML = `
  <header class="topbar">
    <a class="brand" href="./" aria-label="H2 NEXUS 홈"><span class="brand-symbol">H<sub>2</sub><span></span></span><span class="brand-name">NEXUS<span>종합 에너지 스마트 관리 플랫폼</span></span></a>
    <nav class="top-nav" aria-label="메인 내비게이션">
      <button class="nav-tab active" data-view="overview">${icon('grid')}개요 모니터링</button>
      <button class="nav-tab" data-view="topology">${icon('network')}에너지 토폴로지</button>
      <button class="nav-tab" data-view="logs">${icon('chart')}운전 기록</button>
    </nav>
    <div class="top-status"><span class="online-dot"></span><span>로컬 시뮬레이션 온라인</span><span class="top-divider"></span><time id="clock"></time><button class="icon-button" id="about" title="시뮬레이션 모델 설명" aria-label="시뮬레이션 모델 설명">${icon('info')}</button></div>
  </header>
  <aside class="rail" aria-label="바로 가기 도구">
    <button class="rail-button active" data-view="overview" title="개요 모니터링" aria-label="개요 모니터링">${icon('cube')}</button>
    <button class="rail-button" data-view="topology" title="에너지 토폴로지" aria-label="에너지 토폴로지">${icon('network')}</button>
    <button class="rail-button" id="control-focus" title="기상과 부하 제어" aria-label="기상과 부하 제어">${icon('settings')}</button>
    <button class="rail-button" data-view="logs" title="운전 기록" aria-label="운전 기록">${icon('chart')}</button>
    <div class="rail-bottom"><span class="rail-line"></span><span class="rail-version">V1.0</span></div>
  </aside>
  <main>
    <div class="page-heading">
      <div><div class="eyebrow"><span></span>INTEGRATED ENERGY DIGITAL TWIN</div><h1>종합 에너지 디지털 트윈<span>다중 에너지 협동, 한 화면에서 관리</span></h1></div>
      <div class="site-info"><span class="site-pin"></span>저탄소 시범 단지 <span class="site-code">SITE / 01</span><span class="mode-tag">계통 연계 운전</span></div>
    </div>
    <div class="workspace">
      <div class="main-column">
        <section class="metrics" aria-label="시스템 핵심 지표">
          <article class="metric"><div class="metric-title"><span>총 발전 출력</span>${icon('bolt')}</div><div class="metric-value"><strong id="metric-generation">0</strong><span>kW</span><svg class="mini-bars" viewBox="0 0 75 30" aria-hidden="true"><path d="M3 26V21M11 26V15M19 26V18M27 26V11M35 26V14M43 26V6M51 26V10M59 26V3M67 26V7" stroke="currentColor" stroke-width="4"/></svg></div><div class="metric-sub"><span class="dot yellow"></span>태양광 · 풍력 · 열병합발전 · 연료전지</div></article>
          <article class="metric"><div class="metric-title"><span>재생에너지 비중</span>${icon('leaf')}</div><div class="metric-value"><strong id="metric-renewable">0</strong><span>%</span><span class="metric-orbit">${icon('leaf')}</span></div><div class="metric-sub">재생 발전 / 단지 총 발전</div></article>
          <article class="metric"><div class="metric-title"><span>수소 저장 상태</span>${icon('tank')}</div><div class="metric-value"><strong id="metric-storage">62.0</strong><span>%</span><div class="tank-meter"><i id="tank-level"></i></div></div><div class="metric-sub"><span class="dot green"></span><span id="metric-kg">74.4</span> kg <span class="sub-separator">/</span> 120.0 kg</div></article>
          <article class="metric"><div class="metric-title"><span>전력망 교환 출력</span>${icon('activity')}</div><div class="metric-value"><strong id="metric-grid">0</strong><span>kW</span><span class="grid-direction" id="grid-direction">↗</span></div><div class="metric-sub"><span class="dot blue"></span><span id="grid-label">외부 전력망 실시간 평형</span></div></article>
        </section>
        <section class="scene-card" aria-labelledby="scene-title">
          <div class="scene-toolbar"><div class="panel-title"><span class="section-mark"></span><h2 id="scene-title">단지 실시간 전경</h2><span class="small-tag">3D LIVE</span></div><div class="scene-actions"><button class="text-button" id="label-toggle" aria-pressed="true">${icon('layers')}장비 라벨</button><button class="icon-button" id="fullscreen" title="전체 화면 보기" aria-label="전체 화면 보기">${icon('expand')}</button></div></div>
          <div class="scene-stage" id="scene">
            <div class="scene-coordinate"><span>에너지 협동 시범 스테이션</span><small>DIGITAL TWIN / 01</small></div>
            <div class="scene-live"><span class="online-dot"></span><span id="scene-live-text">실시간 시뮬레이션</span><span id="fps">-- FPS</span></div>
            <div class="scene-loading" id="scene-loading"><span class="loader"></span>에너지 단지를 구축하는 중…</div>
            <div class="compass" aria-hidden="true"><span>N</span><i></i><b>북동</b></div>
            <div class="scene-hint">${icon('rotate')}드래그 회전 <span>·</span> 휠 확대/축소 <span>·</span> 장비를 클릭해 매개변수 보기</div>
            <div class="view-controls" aria-label="카메라 제어">
              <button class="icon-button" id="view-reset" title="시점 리셋" aria-label="시점 리셋">${icon('target')}</button>
              <button class="icon-button" id="view-top" title="위에서 보기" aria-label="위에서 보기">${icon('layers')}</button>
              <span></span><button class="icon-button" id="zoom-in" title="확대" aria-label="확대">+</button>
              <button class="icon-button" id="zoom-out" title="축소" aria-label="축소">−</button>
              <span></span><button class="icon-button" id="auto-rotate" title="자동 회전" aria-label="자동 회전" aria-pressed="false">${icon('rotate')}</button>
            </div>
          </div>
          <div class="scene-bottom"><div class="energy-legend"><span class="legend-label">에너지 흐름 레이어</span><button class="legend-all active" data-carrier="all">전체</button>${carriers.map(key => `<button class="legend-item" data-carrier="${key}" style="--carrier:var(--${key})" aria-pressed="false"><i></i>${carrierNames[key]}</button>`).join('')}</div><div class="simulation-actions"><button id="pause" class="text-button" aria-label="시뮬레이션 일시 정지">${icon('pause')}<span>일시 정지</span></button><select id="sim-speed" aria-label="시뮬레이션 속도"><option value="1">1× 속도</option><option value="10">10× 속도</option><option value="60">60× 속도</option></select></div></div>
        </section>
        <div class="analysis-row">
          <section class="panel trend-panel"><div class="panel-heading"><div class="panel-title"><span class="section-mark"></span><h2>출력 운전 추이</h2></div><span class="live-caption"><span class="online-dot"></span>최근 60초</span></div><div class="chart-legend"><span><i class="yellow"></i>발전 출력</span><span><i class="blue"></i>소비 출력</span><span><i class="green"></i>수소 생산 출력</span><small>kW</small></div><div class="chart" id="trend-chart" role="img" aria-label="최근 60초 발전·소비·수소 생산 출력 추이"></div></section>
          <section class="panel balance-panel"><div class="panel-heading"><div class="panel-title"><span class="section-mark"></span><h2>에너지 수지</h2></div><span class="balanced">${icon('check')}보존 검증</span></div><div id="balance-rows"></div><div class="balance-footer"><span>전 스테이션 에너지 잔차</span><strong id="residual">0.000 kW</strong><button id="balance-info" class="icon-button" aria-label="에너지 수지 계산 설명 보기" title="계산 설명 보기">${icon('info')}</button></div></section>
        </div>
      </div>
      <aside class="right-column">
        <section class="panel controls-panel"><div class="panel-heading"><div class="panel-title"><span class="section-mark"></span><h2>기상과 부하</h2></div><button class="icon-button" id="reset-controls" aria-label="기상과 부하 리셋" title="기상과 부하 리셋">${icon('reset')}</button></div><div class="controls-inner"><div class="control-section-title"><span>환경 조건</span><span class="micro">WEATHER</span></div><div class="weather-presets"><button class="preset active" data-preset="sunny">${icon('sun')}맑음</button><button class="preset" data-preset="cloudy">흐림</button><button class="preset" data-preset="night">야간</button></div>
          ${slider('irradiance', '태양 일사량', 0, 1100, 10, 'W/m²', 'sun')}
          ${slider('wind', '환경 풍속', 0, 30, 0.1, 'm/s', 'wind')}
          ${slider('temperature', '환경 온도', -10, 45, 1, '°C', 'temp')}
          <div class="control-section-title load-title"><span>사용자 측 부하</span><span class="micro">DEMAND</span></div>
          ${slider('electric', '전기 부하', 0, 160, 1, '%', 'bolt')}
          ${slider('heat', '열 부하', 0, 160, 1, '%', 'temp')}
          ${slider('cold', '냉방 부하', 0, 160, 1, '%', 'activity')}
          <div class="control-note"><span class="online-dot"></span>매개변수를 조절하면 에너지 흐름과 장비 상태가 실시간으로 연동됩니다</div></div>
        </section>
        <section class="panel device-panel" aria-labelledby="device-heading"><div class="panel-heading"><div class="panel-title"><span class="section-mark"></span><h2 id="device-heading">장비 운전 매개변수</h2></div><span class="micro">INSPECTOR</span></div><div class="device-inner"><label class="sr-only" for="device-select">에너지 장비 선택</label><select id="device-select">${devices.map(d => `<option value="${d.id}" ${d.id === selected ? 'selected' : ''}>${d.name} / ${d.code}</option>`).join('')}</select><div class="device-identity"><span class="device-symbol">${icon('tank')}</span><div><h3 id="device-name"></h3><span id="device-english"></span></div><span class="device-status" id="device-status">운전</span></div><div class="device-values" id="device-values"></div><div class="device-conversion"><span>에너지 변환</span><p id="device-formula"></p></div><button id="device-detail" class="detail-button">장비 원리와 상세 보기 ${icon('chevron')}</button></div></section>
      </aside>
    </div>
    <footer class="footer"><span><span class="online-dot"></span>시스템 정상 운전 <i>·</i> <span id="equipment-count">10</span> 대 장비가 시뮬레이션에 접속됨</span><span>로컬 물리 모델 · 데이터는 시뮬레이션 값 <i>|</i> 시뮬레이션 시간 <b id="elapsed">00:00:00</b></span><span>H₂ NEXUS <small>ENERGY OS / 1.0</small></span></footer>
  </main>
  <dialog id="modal"><div class="modal-heading"><div><span class="eyebrow" id="modal-eyebrow">ENERGY NEXUS</span><h2 id="modal-title"></h2></div><button id="modal-close" class="icon-button" aria-label="닫기">${icon('close')}</button></div><div id="modal-body"></div></dialog>
  <div class="toast" id="toast" role="status"></div>
`;

let toastTimer: ReturnType<typeof setTimeout>;
function toast(text: string) {
  $('#toast').textContent = text;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2600);
}

function duration(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, Math.floor(seconds) % 60].map(n => String(n).padStart(2, '0')).join(':');
}

function log(text: string) {
  logEntries.unshift({ time: duration(elapsed), text });
  if (logEntries.length > 150) logEntries.pop();
}

function openModal(title: string, body: string, eyebrow = 'SYSTEM OVERVIEW') {
  $('#modal-title').textContent = title;
  $('#modal-eyebrow').textContent = eyebrow;
  $('#modal-body').innerHTML = body;
  $<HTMLDialogElement>('#modal').showModal();
}

function modelInfo() {
  openModal('근거 있는 에너지 보존', `
    <p class="modal-intro">이것은 로컬 인터랙티브 물리 시뮬레이션입니다. 모든 운전 매개변수는 동일한 결정론적 계산 모델에서 나오며 실제 현장 장비와 연결되어 있지 않습니다.</p>
    <div class="model-grid"><article><h3>전기 수지</h3><p>태양광 + 풍력 + CHP + 연료전지 + 전력망 순 입력 = 사용자 전기 부하 + 전해조 + 히트펌프 + 압축식 냉각 소비 전력.</p></article><article><h3>열과 냉각의 물리적 경계</h3><p>히트펌프 출력 = 소비 전력 + 환경 흡열. 냉량은 제거한 사용자 측 열을 말하며, 응축 배열 = 냉량 + 구동 전기/열. 냉각은 에너지를 만들어 내지 않습니다.</p></article><article><h3>수소 저장</h3><p>수소는 저위발열량 33.33 kWh/kg로 계량. 저장량 변화 = (수소 생산 출력 - 수소 사용 출력) × 시간. 용량 4,000 kWh, 과충전 및 초과 사용 금지.</p></article><article><h3>경계와 가정</h3><p>정상 상태 출력과 동적 수소 저장을 결합. 기동/정지 지연, 배관 압력 강하, 기체 상태 방정식, 수처리는 시뮬레이션하지 않음. 순 수소 생산 효율에는 보조 전력이 포함됨. 엔지니어링 설계 계산을 대체하지 않습니다.</p></article></div>
    <div class="equation-block"><span>전 스테이션 제1법칙</span><p>재생 전력 + 천연가스 + 구매 전력 + 환경 흡열 + 사용자 측 제거 열 + 저장 수소 방출<br>= 사용자 전기·열 부하 + 응축 배열 + 장비 손실 + 판매 전력 + 저장 수소 충전</p><strong>현재 잔차 ${format(Math.abs(state.residuals.total), 6)} kW</strong></div>
    <div class="efficiency-table"><span>전해 순효율 <b>68%</b></span><span>CHP 전기 / 열 <b>36% / 46%</b></span><span>연료전지 전기 / 열 <b>52% / 32%</b></span><span>흡수식 냉각 COP <b>0.72</b></span></div>`, 'PHYSICS / ENERGY CONSERVATION');
}

function topology() {
  openModal('다섯 가지 에너지 흐름, 하나의 협동 시스템', `
    <p class="modal-intro">아래 장비를 클릭하면 3D 단지로 이동해 실시간 운전 매개변수를 볼 수 있습니다. 모든 출력은 kW 기준이며 수소와 천연가스는 저위발열량 기준을 사용합니다.</p>
    <div class="topology-source"><span>태양광 / 풍력</span><b>→</b><span class="carrier-electricity">전기 모선 ↔ 외부 전력망</span><b>→</b><span>사용자 전기 부하</span></div>
    <div class="topology-grid">${devices.filter(d => !['solar', 'wind', 'load', 'gas'].includes(d.id)).map(d => `<button class="topology-device" data-select="${d.id}" style="--carrier:var(--${d.carrier})"><span>${d.code}</span><h3>${d.name}</h3><p>${d.formula}</p><strong>${format(d.values(state)[0][1])} <small>${d.values(state)[0][2]}</small></strong></button>`).join('')}</div>
    <p class="topology-note">${icon('info')}잔열은 난방과 흡수식 냉각에 우선 사용되며, 히트펌프와 압축식 냉각이 부족분을 보충합니다. 잉여 재생 전력은 수소 생산에 우선 사용하고 전력망이 나머지 출력 평형을 담당합니다.</p>`, 'ENERGY FLOW / TOPOLOGY');
  document.querySelectorAll<HTMLButtonElement>('[data-select]').forEach(button => button.addEventListener('click', () => {
    selectDevice(button.dataset.select!);
    ($('#modal') as HTMLDialogElement).close();
  }));
}

function showLogs() {
  openModal('운전 기록', `<div class="log-toolbar"><p class="modal-intro">이번 세션의 매개변수 조정과 조작을 기록합니다.</p><button class="detail-button" id="export-logs">${icon('download')}CSV내보내기</button></div><div class="log-list">${logEntries.map(entry => `<div><time>${entry.time}</time><span class="online-dot"></span><p>${entry.text}</p></div>`).join('')}</div>`, 'OPERATIONS / SESSION LOG');
  $('#export-logs').addEventListener('click', () => {
    const csv = '﻿시뮬레이션 시간,이벤트\n' + logEntries.map(entry => `${entry.time},"${entry.text.replaceAll('"', '""')}"`).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'H2-NEXUS-운전기록.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('운전 기록내보내기 완료');
  });
}

function selectDevice(id: string) {
  selected = id;
  scene?.select(id);
  $<HTMLSelectElement>('#device-select').value = id;
  updateDevice();
}

function updateDevice() {
  const device = devices.find(d => d.id === selected)!;
  $('#device-name').textContent = device.name;
  $('#device-english').textContent = device.english;
  $('.device-symbol').style.color = palette[device.carrier];
  $('.device-symbol').innerHTML = icon(device.id === 'solar' ? 'sun' : device.id === 'wind' ? 'wind' : device.carrier === 'hydrogen' ? 'tank' : 'activity');
  const values = device.values(state);
  $('#device-values').innerHTML = values.map(([label, value, unit]) => `<div><span>${label}</span><strong>${format(value, label.includes('COP') || unit === 'kg/h' ? 2 : 1)}<small>${unit}</small></strong></div>`).join('');
  $('#device-formula').textContent = device.formula;
  const running = Math.abs(values[0][1]) > 0.01;
  $('#device-status').textContent = running ? '운전' : '대기';
  $('#device-status').classList.toggle('idle', !running);
}

function updateUI() {
  $('#metric-generation').textContent = format(state.generation);
  $('#metric-renewable').textContent = format(state.renewableShare);
  $('#metric-storage').textContent = format(state.nextStored / storageCapacity * 100);
  $('#metric-kg').textContent = format(state.nextStored / 33.33);
  $('#tank-level').style.width = `${state.nextStored / storageCapacity * 100}%`;
  $('#metric-grid').textContent = format(Math.abs(state.grid));
  const exchange = Math.abs(state.grid) < 1e-6 ? 0 : state.grid;
  $('#grid-direction').textContent = exchange > 0 ? '↙' : exchange < 0 ? '↗' : '→';
  $('#grid-label').textContent = exchange > 0 ? '전력망 구매 · 부족 전력 보충' : exchange < 0 ? '잉여 전력 판매 · 양방향 출력 평형' : '전력망 평형 · 출력 교환 없음';
  $('#residual').textContent = `${format(Math.abs(state.residuals.total), 3)} kW`;
  const rows: [Carrier, number, string][] = [
    ['electricity', state.consumption, '수급 균형'],
    ['heat', state.heatLoad, '수급 균형'],
    ['cold', state.coldLoad, '수급 균형'],
    ['hydrogen', Math.abs(state.hydrogenDelta), state.hydrogenDelta >= 0 ? '순 수소 저장' : '순 수소 방출'],
  ];
  const max = Math.max(...rows.map(row => row[1]), 1);
  $('#balance-rows').innerHTML = rows.map(([carrier, value, label]) => `<div class="balance-row" style="--carrier:var(--${carrier})"><span class="balance-name">${carrierNames[carrier]}</span><div class="balance-track"><i style="width:${Math.max(1, value / max * 100)}%"></i></div><strong>${format(value, 0)}<small>kW</small></strong><span class="balance-status">${label}</span></div>`).join('');
  $('#elapsed').textContent = duration(elapsed);
  scene?.update(state, controls.wind, !paused);
  updateDevice();
}

function refreshControls() {
  for (const key of Object.keys(controls) as (keyof Controls)[]) {
    const input = $<HTMLInputElement>(`#control-${key}`);
    input.value = String(controls[key]);
    input.style.setProperty('--fill', `${(controls[key] - Number(input.min)) / (Number(input.max) - Number(input.min)) * 100}%`);
    $(`#value-${key}`).textContent = key === 'wind' ? format(controls[key]) : String(controls[key]);
    input.setAttribute('aria-valuetext', `${controls[key]} ${key === 'irradiance' ? '와트/제곱미터' : key === 'wind' ? '미터/초' : key === 'temperature' ? '섭씨' : '퍼센트'}`);
  }
}

function recalculate() {
  state = simulate(controls, stored, 0);
  updateUI();
}

document.querySelectorAll<HTMLInputElement>('[data-control]').forEach(input => {
  input.addEventListener('input', () => {
    const key = input.dataset.control as keyof Controls;
    controls[key] = Number(input.value);
    if (['irradiance', 'wind', 'temperature'].includes(key)) document.querySelectorAll('.preset').forEach(button => button.classList.remove('active'));
    refreshControls();
    recalculate();
  });
  input.addEventListener('change', () => {
    const labels = { irradiance: '태양 일사량', wind: '환경 풍속', temperature: '환경 온도', electric: '전기 부하', heat: '열 부하', cold: '냉방 부하' };
    const key = input.dataset.control as keyof Controls;
    log(`${labels[key]}을(를) ${controls[key]}${key === 'irradiance' ? ' W/m²' : key === 'wind' ? ' m/s' : key === 'temperature' ? ' °C' : '%'}(으)로 조정`);
  });
});
document.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach(button => button.addEventListener('click', () => {
  const presets: Record<string, [number, number, number]> = { sunny: [780, 7.2, 26], cloudy: [280, 9.5, 19], night: [0, 4.5, 16] };
  [controls.irradiance, controls.wind, controls.temperature] = presets[button.dataset.preset!];
  document.querySelectorAll('.preset').forEach(p => p.classList.toggle('active', p === button));
  refreshControls();
  recalculate();
  log(`기상 시나리오 전환: ${button.textContent}`);
}));
$('#reset-controls').addEventListener('click', () => {
  Object.assign(controls, defaults);
  document.querySelectorAll<HTMLButtonElement>('.preset').forEach(p => p.classList.toggle('active', p.dataset.preset === 'sunny'));
  refreshControls();
  recalculate();
  log('기상과 부하가 기본값으로 복원되었습니다. 저장 수소 재고는 유지');
  toast('기상과 부하를 리셋했습니다. 저장 수소 재고는 유지');
});
document.querySelectorAll<HTMLButtonElement>('[data-view]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.view === 'topology') topology();
  else if (button.dataset.view === 'logs') showLogs();
  else { ($('#modal') as HTMLDialogElement).close(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}));
$('#about').addEventListener('click', modelInfo);
$('#balance-info').addEventListener('click', modelInfo);
$('#modal-close').addEventListener('click', () => ($('#modal') as HTMLDialogElement).close());
$('#modal').addEventListener('click', e => { if (e.target === $('#modal')) ($('#modal') as HTMLDialogElement).close(); });
$('#device-select').addEventListener('change', e => selectDevice((e.target as HTMLSelectElement).value));
$('#device-detail').addEventListener('click', () => {
  const device = devices.find(d => d.id === selected)!;
  openModal(device.name, `<p class="modal-intro">${device.description}</p><div class="equation-block"><span>${device.code} / 에너지 변환</span><p>${device.formula}</p></div><div class="detail-readings">${device.values(state).map(([label, value, unit]) => `<div><span>${label}</span><strong>${format(value, 2)} <small>${unit}</small></strong></div>`).join('')}</div><p class="model-footnote">수치는 상세 정보를 연 시점의 시뮬레이션 스냅샷입니다. 창을 닫은 후에도 사이드바에서 실시간 매개변수를 계속 볼 수 있습니다.</p>`, device.english);
});
$('#control-focus').addEventListener('click', () => {
  $('.controls-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  $('#control-irradiance').focus({ preventScroll: true });
});
$('#pause').addEventListener('click', () => {
  paused = !paused;
  $('#pause').innerHTML = `${icon(paused ? 'play' : 'pause')}<span>${paused ? '계속' : '일시 정지'}</span>`;
  $('#pause').setAttribute('aria-label', paused ? '시뮬레이션 계속' : '시뮬레이션 일시 정지');
  $('#scene-live-text').textContent = paused ? '시뮬레이션이 일시 정지되었습니다' : '실시간 시뮬레이션';
  $('.scene-live').classList.toggle('is-paused', paused);
  log(paused ? '시뮬레이션 시계와 에너지 흐름 애니메이션 일시 정지' : '시뮬레이션 재개');
  scene?.update(state, controls.wind, !paused);
});
$('#sim-speed').addEventListener('change', e => {
  speed = Number((e.target as HTMLSelectElement).value);
  log(`시뮬레이션 속도를 ${speed}×로 조정`);
});
document.querySelectorAll<HTMLButtonElement>('[data-carrier]').forEach(button => button.addEventListener('click', () => {
  filtered = button.dataset.carrier === 'all' || filtered === button.dataset.carrier ? null : button.dataset.carrier as Carrier;
  scene?.setCarrier(filtered);
  document.querySelectorAll<HTMLButtonElement>('[data-carrier]').forEach(b => {
    const active = b.dataset.carrier === (filtered || 'all');
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
}));
$('#label-toggle').addEventListener('click', () => {
  if (!scene) return;
  scene.showLabels = !scene.showLabels;
  $('#label-toggle').setAttribute('aria-pressed', String(scene.showLabels));
});
$('#view-reset').addEventListener('click', () => { scene?.resetView(); $('#view-top').classList.remove('active'); });
$('#view-top').addEventListener('click', () => { const top = $('#view-top').classList.toggle('active'); scene?.resetView(top); });
$('#zoom-in').addEventListener('click', () => scene?.zoom(0.85));
$('#zoom-out').addEventListener('click', () => scene?.zoom(1.18));
$('#auto-rotate').addEventListener('click', () => {
  const active = $('#auto-rotate').getAttribute('aria-pressed') !== 'true';
  $('#auto-rotate').setAttribute('aria-pressed', String(active));
  scene?.setAutoRotate(active);
});
$('#fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $('.scene-card').requestFullscreen();
  } catch { toast('현재 브라우저는 전체 화면을 지원하지 않습니다. 확대/축소와 시점 도구를 사용하세요'); }
});

function drawTrend() {
  const width = 540, height = 130, left = 40, right = 12, top = 12, bottom = 24;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const max = Math.max(500, Math.ceil(Math.max(...history.flatMap(p => [p.generation, p.demand, p.hydrogen]), 0) / 500) * 500);
  const latest = history.at(-1)?.second || 0;
  const x = (second: number) => left + (second - latest + 60) / 60 * plotWidth;
  const y = (value: number) => top + plotHeight * (1 - value / max);
  const lines = ['generation', 'demand', 'hydrogen'] as const;
  const colors = [palette.electricity, palette.cold, palette.hydrogen];
  const grid = [0, 0.5, 1].map(t => `<line x1="${left}" x2="${width - right}" y1="${y(t * max)}" y2="${y(t * max)}" stroke="var(--line)" stroke-dasharray="3 5"/><text x="${left - 8}" y="${y(t * max) + 3}" text-anchor="end">${Math.round(t * max)}</text>`).join('');
  const paths = lines.map((key, index) => {
    const points = history.map((point, i) => `${i ? 'L' : 'M'}${x(point.second).toFixed(1)} ${y(point[key]).toFixed(1)}`).join(' ');
    const last = history.at(-1);
    return `<path d="${points}" fill="none" stroke="${colors[index]}" stroke-width="1.8"/>${last ? `<circle cx="${x(last.second)}" cy="${y(last[key])}" r="2.8" fill="${colors[index]}"/>` : ''}`;
  }).join('');
  const ticks = [0, 15, 30, 45, 60].map(t => `<text x="${left + t / 60 * plotWidth}" y="${height - 3}" text-anchor="middle">${t === 60 ? '지금' : `−${60 - t}s`}</text>`).join('');
  $('#trend-chart').innerHTML = `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${grid}${paths}${ticks}</svg>`;
}

refreshControls();
updateUI();
history.push({ second: 0, generation: state.generation, demand: state.consumption, hydrogen: state.electrolyzer });
drawTrend();
requestAnimationFrame(() => {
  try {
    scene = new EnergyScene($('#scene'), selectDevice);
    scene.onFps = fps => { $('#fps').textContent = `${fps} FPS`; };
    scene.update(state, controls.wind, !paused);
    $('#scene-loading').remove();
  } catch (error) {
    console.error(error);
    $('#scene-loading').innerHTML = `<div class="webgl-fallback">${icon('info')}<h3>3D 뷰를 일시적으로 사용할 수 없습니다</h3><p>브라우저 하드웨어 가속을 켜고 새로고침하세요. 에너지 시뮬레이션과 장비 선택은 계속 사용할 수 있습니다.</p><button id="retry-scene" class="detail-button">새로고침</button></div>`;
    $('#retry-scene').addEventListener('click', () => location.reload());
  }
});
let previous = performance.now();
let historySeconds = 0;
setInterval(() => {
  const now = performance.now();
  const dt = Math.min((now - previous) / 1000, 2);
  previous = now;
  $('#clock').textContent = new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '.');
  if (!paused) {
    state = simulate(controls, stored, dt * speed);
    stored = state.nextStored;
    elapsed += dt * speed;
    historySeconds += dt;
    history.push({ second: historySeconds, generation: state.generation, demand: state.consumption, hydrogen: state.electrolyzer });
    while (history.length > 1 && history[0].second < historySeconds - 60) history.shift();
    updateUI();
    drawTrend();
  }
}, 1000);
window.addEventListener('pagehide', event => {
  if (!event.persisted) scene?.dispose();
});
