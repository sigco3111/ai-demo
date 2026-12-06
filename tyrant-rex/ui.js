import {posePatrol, PATROL, ROAR} from './kinematics.mjs';

const GLYPHS = {
  rex: '<path d="M3 8h10l3 4 5 2-5 1-4-3-3 4v5H6v-7l-3-2V8ZM4 4h10v4H4z"/><path d="M7 5.5h.1M3 10h5m4 1-1 3m0-1h3"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 0v9m-8-4.5 8 4.5 8-4.5M12 12v9"/>',
  layers: '<path d="m12 2 9 4.5-9 4.5-9-4.5L12 2Zm-9 9 9 4.5 9-4.5M3 16l9 4.5 9-4.5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  skull: '<path d="M3 6h12l5 5-2 6h-6l-3-3H3V6Zm0 12h8l5-2m-9-3v3m-2-3v2m9-7 2 2"/><circle cx="14" cy="10" r="2"/>',
  core: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  armor: '<path d="m12 2 8 4v6c0 5-8 10-8 10S4 17 4 12V6l8-4Z"/><path d="M12 2v20m-8-10h16"/>',
  legs: '<circle cx="15" cy="4" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="15" cy="20" r="2"/><path d="m14 6-5 4m0 4 5 4m1 4H7"/>',
  tail: '<path d="M3 5c3 0 2 7 6 7s1-5 5-5 3 6 7 6M3 3v4m5 2v6m6-10v5m4-1v5"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="m8 4 12 8-12 8V4Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  camera: '<path d="m7 6 2-3h6l2 3h4v14H3V6h4Z"/><circle cx="12" cy="12" r="4"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>',
  full: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  sound: '<path d="M3 9h4l5-5v16l-5-5H3V9Zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16"/>',
  mute: '<path d="M3 9h4l5-5v16l-5-5H3V9Zm13 0 6 6m0-6-6 6"/>',
  orbit: '<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="3"/>',
  move: '<path d="M12 2v20M2 12h20m-13-7 3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
};
const svg = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[name] || GLYPHS.cube}</svg>`;
const SYSTEMS = {
  skull: {name: '두개골과 교합', en: 'CRANIAL ASSEMBLY', note: '점점 좁아지는 코 주둥이에서 바깥으로 벌어진 안와와 광대궁까지. 가까이에서 광학 홍채, 휘어진 치관과 치조를 살펴보고, 두개골 꼭대기와 두 치열을 분해해 입천장 프레임과 신축 교합 실린더를 관찰하세요.', tag: '곡면 두개 갑옷 / 독립 치열 / 교합 기구'},
  core: {name: '환형 동력 코어', en: 'REACTOR & CONTROL', note: '일곱 잎 플라이휠이 계속 회전하고 청록 빛이 리듬에 따라 오르내립니다. 흉갑 검사창으로 작동하는 기계 심장이 바로 보입니다. 코어를 펼치면 고정자, 제어보드와 배선 다발도 볼 수 있습니다.', tag: '동력 심장 / 운동 메인 컨트롤'},
  armor: {name: '분할 기갑', en: 'SEGMENTED ARMOR', note: '등과 양옆 장갑이 각각 바깥으로 펼쳐지며 척추와 짝을 이룬 늑골 프레임이 드러납니다. 분해 슬라이더는 어느 층에서든 멈출 수 있습니다.', tag: '등 갑옷 / 가슴 장갑'},
  legs: {name: '유압 뒷다리', en: 'LOCOMOTION SYSTEM', note: '세 발가락 발이 앞뒤로 단단히 디디고, 대퇴절과 경골절은 힘을 모을 때 무릎을 굽히며 몸이 앞으로 나아갑니다. 아래에서 관절 수치를 볼 수 있습니다.', tag: '서보 베어링 / 이중 연결대 기구'},
  tail: {name: '분절 균형 꼬리', en: 'ARTICULATED TAIL', note: '열네 마디의 기계 꼬리뼈가 점점 가늘어집니다. 구리색 연결대와 베어링이 척추선을 따라 이어지고, 흔들림은 같은 운동 위상으로 구동됩니다.', tag: '14마디 꼬리뼈 / 직렬 관절'},
};
const MODES = [['assembled', 'cube', '조립 총람', 'THE COMPLETE MACHINE', '1'], ['exploded', 'layers', '분해 분해도', 'TAKE IT APART', '2'], ['xray', 'eye', '투시 기갑', 'BENEATH THE ARMOR', '3']];
const VIEWS = [['hero', '총람'], ['side', '측면'], ['front', '정면'], ['top', '조감'], ['detail', '확대']];
const maxJawDegrees = ROAR.maxJaw * 180 / Math.PI;
const jawChartY = radians => 38 - 31 * radians / ROAR.maxJaw;
const jawCurve = Array.from({length: 71}, (_, index) => {
  const height = jawChartY(posePatrol(PATROL.run * index / 70).jaw);
  return `${index ? 'L' : 'M'}${index * 3} ${height.toFixed(2)}`;
}).join(' ');

export function createUI(host, callbacks) {
  const shell = document.createElement('div');
  shell.className = 'rex-page';
  shell.innerHTML = `
    <header class="museum-header">
      <div class="brand"><span class="brand-symbol">${svg('rex', 27)}</span><div><strong>FORM / FUNCTION</strong><span>기계 생명 아카이브</span></div></div>
      <div class="header-center"><span class="live-dot"></span> INTERACTIVE COLLECTION <span class="header-divider">/</span> NO. 001</div>
      <div class="header-tools">
        <button class="icon-button" data-action="sound" aria-label="기계 음향 켜기" aria-pressed="false" title="기계 음향">${svg('mute')}</button>
        <button class="icon-button" data-action="capture" aria-label="스크린샷 저장" title="스크린샷 저장 · S">${svg('camera')}</button>
        <button class="icon-button" data-action="fullscreen" aria-label="전체 화면 보기" title="전체 화면 보기 · F">${svg('full')}</button>
        <span class="offline-note"><i></i> 오프라인 사용 가능</span>
      </div>
    </header>
    <main class="exhibit">
      <aside class="intro-panel">
        <div class="collection-code"><span>MECHANICAL ANATOMY</span><b>RX—01</b></div>
        <h1>TYRANT<span class="title-point">.</span></h1>
        <h2>기계 티라노사우루스</h2>
        <p class="intro-copy">태고의 윤곽, 미래의 뼈대.<br>분해하며 하나하나의 정밀함을 발견하세요.</p>
        <div class="edition-label"><span></span> CONCEPT MACHINE / 컨셉트 기계</div>
        <nav class="mode-list" aria-label="탐색 모드">
          ${MODES.map(([id, glyph, name, sub, key]) => `<button class="mode-button ${id === 'assembled' ? 'active' : ''}" data-mode="${id}" aria-pressed="${id === 'assembled'}"><span class="mode-icon">${svg(glyph, 22)}</span><span><strong>${name}</strong><small>${sub}</small></span><kbd>${key}</kbd></button>`).join('')}
        </nav>
        <div class="model-facts"><div><strong id="part-count">—</strong><span>정밀 구조 부품</span></div><div><strong>05</strong><span>탐색 가능한 시스템</span></div></div>
        <div class="intro-bottom"><span class="tiny-heading">A CLOSER LOOK</span><p>아무 부품이나 눌러,<br>디테일을 주인공으로 만드세요.</p>${svg('arrow', 15)}</div>
      </aside>
      <section class="rex-viewport" aria-label="인터랙티브 기계 티라노사우루스 3D 뷰">
        <div class="viewport-watermark" aria-hidden="true">TYRANT</div>
        <div class="canvas-host"></div>
        <div class="viewport-caption"><span class="crosshair"></span><span id="mode-caption">조립 뷰</span><span class="caption-rule"></span><span>RX–01</span></div>
        <div class="viewport-actions">
          <button class="roar-control" data-action="roar" title="머리 돌려 고함 다시 재생">${svg('rex', 15)}<span>머리 돌려 고함</span></button>
          <button class="tour-control" data-action="tour" aria-label="자동 안내" aria-pressed="false">${svg('play', 12)}<span>자동 안내</span><i></i></button>
        </div>
        <svg class="label-leaders" aria-hidden="true">${Object.keys(SYSTEMS).map(id => `<path data-leader="${id}" hidden/>`).join('')}</svg>
        <div class="model-labels" aria-hidden="true">${Object.entries(SYSTEMS).map(([id, s]) => `<div class="part-label" data-label="${id}" hidden><i></i><span>${s.name}<small>${s.en}</small></span></div>`).join('')}</div>
        <div class="viewport-index" aria-hidden="true"><span class="index-line"></span>FIG. 001<span>TYRANNOSAURUS / MECHANICAL</span></div>
        <div class="camera-row"><div class="camera-tabs" role="group" aria-label="카메라 시점">${VIEWS.map(([id, name]) => `<button data-view="${id}" class="${id === 'hero' ? 'active' : ''}" aria-pressed="${id === 'hero'}">${name}</button>`).join('')}</div><span class="orbit-hint">${svg('orbit', 15)}<span>드래그로 회전 · 휠로 확대·축소</span></span><button class="reset-button" data-action="reset" aria-label="초기 상태로 복귀" title="초기 상태로 복귀 · R">${svg('reset', 16)}</button></div>
        <div class="loading-overlay" id="loading" data-loading><span class="loading-icon">${svg('rex', 34)}</span><strong>기계 생명을 깨우는 중</strong><span>재질과 기계 구조 예열 중</span><div class="loading-track"><i></i></div></div>
      </section>
      <aside class="systems-panel">
        <div class="panel-heading"><h2>구조 카탈로그</h2><span>05 SYSTEMS</span></div>
        <div class="system-list">${Object.entries(SYSTEMS).map(([id, s], i) => `<button class="system-button" data-system="${id}" aria-pressed="false"><span class="system-no">${String(i + 1).padStart(2, '0')}</span>${svg(id, 21)}<span><strong>${s.name}</strong><small>${s.en}</small></span>${svg('arrow', 12)}</button>`).join('')}</div>
        <section class="detail-note" aria-live="polite"><span class="tiny-heading" id="detail-overline">ENGINEERED TO BE EXPLORED</span><h3 id="detail-title">장갑에서, 뼈대까지.</h3><p id="detail-copy">기계 시스템 하나를 골라 확대해 보세요. 아니면 모델을 드래그해 원하는 각도에서 시작하세요.</p><span class="detail-tag" id="detail-tag">드래그로 회전 / 눌러서 관찰</span></section>
        <section class="joint-monitor"><div class="panel-heading"><h2>관절 모니터</h2><span><i class="monitor-dot"></i> LIVE</span></div>
          ${[['jaw','아래턱 벌어짐','MANDIBLE'],['hip','대퇴절 각도','HIP'],['knee','무릎 관절 각도','KNEE']].map(([id, name, en]) => `<div class="joint-reading"><div><span>${name}<small>${en}</small></span><output id="angle-${id}">0.0<small>°</small></output></div><div class="reading-track"><i id="track-${id}"></i><b></b></div></div>`).join('')}
          <div class="phase-chart"><svg viewBox="0 0 210 44" preserveAspectRatio="none" aria-label="동작 위상에 따른 아래턱 벌어짐 변화"><path class="chart-grid" d="M0 12h210M0 32h210M35 0v44m35-44v44m35-44v44m35-44v44m35-44v44"/><path class="chart-wave" d="${jawCurve}"/><path class="phase-cursor" id="phase-cursor" d="M0 2v40"/><circle id="phase-dot" r="2.8" cx="0" cy="38"/></svg><div><span>동작 위상</span><output id="phase-value">000°</output></div></div>
        </section>
        <div class="systems-foot"><span class="status-indicator"></span><span id="render-status">구조 초기화 중</span><span id="fps-value"></span></div>
      </aside>
    </main>
    <footer class="control-deck">
      <div class="motion-control"><button class="transport-button" data-action="play" aria-label="운동 일시 정지">${svg('pause', 19)}</button><div class="motion-meta"><strong id="motion-caption">기계 생명 · 작동 중</strong><span>ROAR CYCLE</span></div></div>
      <div class="speed-control"><label for="motion-speed">운동 속도 <output id="speed-value">0.70×</output></label><input id="motion-speed" aria-label="운동 속도" type="range" min="0.2" max="1.6" step="0.05" value="0.7"><div class="range-endpoints"><span>0.2×</span><span>1.6×</span></div></div>
      <div class="deck-divider"></div>
      <div class="explode-control"><div class="explode-label"><label for="explode-progress">${svg('layers', 15)} 분해 진행</label><output id="explode-value">000<span>%</span></output></div><input id="explode-progress" aria-label="분해 진행" type="range" min="0" max="1" step="0.01" value="0"><div class="explode-ticks"><span>완전 조립</span><span>25</span><span>50</span><span>75</span><span>완전 분해</span></div></div>
      <div class="deck-caption"><span>NOT JUST A MACHINE.</span><strong>모든 디테일은 가까이 볼 가치가 있습니다.</strong><small>BUILT WITH <a href="https://github.com/elvarofficial/teardown" target="_blank" rel="noreferrer">TEARDOWN ↗</a></small></div>
    </footer>
    <div class="rex-toast" role="status" aria-live="polite"></div>`;
  host.appendChild(shell);
  const $ = selector => shell.querySelector(selector);
  const $$ = selector => [...shell.querySelectorAll(selector)];
  const refs = {
    count: $('#part-count'), caption: $('#mode-caption'), motion: $('#motion-caption'),
    speed: $('#motion-speed'), speedValue: $('#speed-value'), explode: $('#explode-progress'), explodeValue: $('#explode-value'),
    title: $('#detail-title'), note: $('#detail-copy'), tag: $('#detail-tag'), overline: $('#detail-overline'),
    play: $('[data-action="play"]'), tour: $('[data-action="tour"]'), sound: $('[data-action="sound"]'),
    phase: $('#phase-value'), cursor: $('#phase-cursor'), dot: $('#phase-dot'), status: $('#render-status'),
    fps: $('#fps-value'), loading: $('#loading'), toast: $('.rex-toast'),
  };
  const actionMap = {
    play: 'togglePlay', roar: 'replayRoar', tour: 'toggleTour', reset: 'reset', capture: 'capture', fullscreen: 'fullscreen', sound: 'sound',
  };
  shell.addEventListener('click', e => {
    const mode = e.target.closest('[data-mode]');
    const system = e.target.closest('[data-system]');
    const view = e.target.closest('[data-view]');
    const action = e.target.closest('[data-action]');
    if (mode) callbacks.mode(mode.dataset.mode);
    if (system) callbacks.select(system.dataset.system);
    if (view) callbacks.camera(view.dataset.view);
    if (action) callbacks[actionMap[action.dataset.action]]?.();
  });
  refs.speed.addEventListener('input', () => callbacks.speed(Number(refs.speed.value)));
  refs.explode.addEventListener('input', () => callbacks.explode(Number(refs.explode.value)));
  let timer;
  let previousSelected;
  let previousPlaying, previousTour, previousSound;
  const setPressed = (el, active) => {
    el.classList.toggle('active', active);
    el.setAttribute('aria-pressed', String(active));
  };
  return {
    viewport: $('.rex-viewport'), canvasHost: $('.canvas-host'),
    update(state) {
      const {mode, selected, explode, speed, playing, tour, sound, view, phase, jawAngle, hipAngle, kneeAngle, fps, partCount, ready} = state;
      for (const el of $$('[data-mode]')) setPressed(el, el.dataset.mode === mode);
      for (const el of $$('[data-system]')) setPressed(el, el.dataset.system === selected);
      for (const el of $$('[data-view]')) setPressed(el, el.dataset.view === view);
      refs.count.textContent = partCount ? partCount.toLocaleString('en-US') : '—';
      refs.caption.textContent = selected ? SYSTEMS[selected].name : {assembled: '조립 뷰', exploded: '분해 분해도', xray: '장갑 투시'}[mode];
      if (document.activeElement !== refs.speed) refs.speed.value = speed;
      if (document.activeElement !== refs.explode) refs.explode.value = explode;
      refs.speed.style.setProperty('--range-value', `${(speed - .2) / 1.4 * 100}%`);
      refs.explode.style.setProperty('--range-value', `${explode * 100}%`);
      refs.speedValue.textContent = `${speed.toFixed(2)}×`;
      refs.explodeValue.innerHTML = `${Math.round(explode * 100).toString().padStart(3, '0')}<span>%</span>`;
      const roaring = playing && jawAngle > 40;
      let movement = '힘 모으는 중';
      if (state.action === 'walk') movement = '걷는 중';
      else if (state.action === 'turn') movement = '방향 트는 중';
      else if (roaring) movement = '고함치는 중';
      else if (Math.abs(state.headYaw) > 15) movement = '머리 도는 중';
      refs.motion.textContent = `기계 생명 · ${playing ? movement : '일시 정지됨'}`;
      shell.classList.toggle('paused', !playing);
      if (previousPlaying !== playing) {
        refs.play.innerHTML = svg(playing ? 'pause' : 'play', 19);
        refs.play.setAttribute('aria-label', playing ? '운동 일시 정지' : '운동 재개');
        previousPlaying = playing;
      }
      if (previousTour !== tour) {
        refs.tour.querySelector('span').textContent = tour ? '안내 중지' : '자동 안내';
        refs.tour.setAttribute('aria-label', tour ? '안내 중지' : '자동 안내');
        setPressed(refs.tour, tour);
        previousTour = tour;
      }
      refs.tour.style.setProperty('--tour-progress', `${(state.tourProgress || 0) * 100}%`);
      if (previousSound !== sound) {
        refs.sound.innerHTML = svg(sound ? 'sound' : 'mute');
        refs.sound.setAttribute('aria-label', sound ? '기계 음향 끄기' : '기계 음향 켜기');
        setPressed(refs.sound, sound);
        previousSound = sound;
      }
      if (previousSelected !== selected) {
        const info = SYSTEMS[selected];
        refs.overline.textContent = info?.en || 'ENGINEERED TO BE EXPLORED';
        refs.title.textContent = info?.name || '장갑에서, 뼈대까지.';
        refs.note.textContent = info?.note || '기계 시스템 하나를 골라 확대해 보세요. 아니면 모델을 드래그해 원하는 각도에서 시작하세요.';
        refs.tag.textContent = info?.tag || '드래그로 회전 / 눌러서 관찰';
        previousSelected = selected;
      }
      for (const [id, value, limit] of [['jaw', jawAngle, maxJawDegrees], ['hip', hipAngle, 70], ['knee', kneeAngle, 150]]) {
        $(`#angle-${id}`).innerHTML = `${Number(value || 0).toFixed(1)}<small>°</small>`;
        $(`#track-${id}`).style.width = `${Math.min(100, Math.abs(value || 0) / limit * 100)}%`;
      }
      const x = phase * 210, y = jawChartY(jawAngle * Math.PI / 180);
      refs.cursor.setAttribute('d', `M${x} 2v40`);
      refs.dot.setAttribute('cx', x); refs.dot.setAttribute('cy', y);
      refs.phase.textContent = `${Math.floor((phase || 0) * 360).toString().padStart(3, '0')}°`;
      refs.status.textContent = ready ? playing ? '운동학 동기화' : '자세가 잠겼습니다' : '구조 초기화 중';
      refs.fps.textContent = fps > 0 ? `${fps} FPS` : '';
    },
    setReady(immediate = false) {
      refs.loading.classList.add('is-ready');
      if (immediate) refs.loading.hidden = true;
      else setTimeout(() => { refs.loading.hidden = true; }, 450);
    },
    setError(message) { refs.loading.classList.add('load-error'); refs.loading.querySelector('strong').textContent = message; refs.loading.querySelector('.loading-track').hidden = true; },
    toast(message) {
      clearTimeout(timer); refs.toast.textContent = message; refs.toast.classList.add('show');
      timer = setTimeout(() => refs.toast.classList.remove('show'), 2800);
    },
    updateLabel(id, x, y, visible) {
      const el = $(`[data-label="${id}"]`);
      const leader = $(`[data-leader="${id}"]`);
      if (!el) return;
      el.hidden = !visible;
      leader.toggleAttribute('hidden', !visible);
      if (visible) {
        const w = $('.rex-viewport').clientWidth;
        const h = $('.rex-viewport').clientHeight;
        const [dx, dy] = {skull: [-76, -65], core: [83, -40], armor: [35, -73], legs: [82, 37], tail: [45, 52]}[id];
        const lx = Math.max(15, Math.min(w - 135, x + dx));
        const ly = Math.max(82, Math.min(h - 98, y + dy));
        el.style.left = `${lx}px`;
        el.style.top = `${ly}px`;
        el.classList.remove('label-left');
        leader.setAttribute('d', `M${x} ${y}L${lx - 8} ${ly}H${lx + 15}`);
      }
    },
  };
}
