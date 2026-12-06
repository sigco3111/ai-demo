import { useEffect, useReducer, useRef, useState } from 'react';
import { FlightControls } from './components/FlightControls';
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  Box,
  Check,
  CheckCheck,
  ChevronRight,
  CircleDot,
  Clock3,
  Crosshair,
  Expand,
  FileCheck2,
  Focus,
  Grid2X2,
  Layers3,
  Minus,
  Orbit,
  PanelTop,
  Pause,
  Plane,
  Play,
  Plus,
  Radio,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  SquareStack,
  Tag,
  Wind,
  Undo2,
  X,
} from 'lucide-react';
import { Scene } from './scene/Scene';
import { EngineGauge, HealthBars, MaterialChart, StrainChart } from './components/Charts';
import { components, events } from './data';
import { initialState, viewerReducer } from './state';

function IconButton({ label, children, active, ...props }) {
  return (
    <button
      className={`icon-button ${active ? 'active' : ''}`}
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      {...props}
    >
      {children}
      <span className="tooltip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

function SectionTitle({ icon: Icon, title, meta, children }) {
  return (
    <div className="section-title">
      <div>
        {Icon && <Icon size={14} />}
        <h2>{title}</h2>
      </div>
      {children || <span>{meta}</span>}
    </div>
  );
}

function PartIcon({ type }) {
  const Icon =
    {
      cockpit: PanelTop,
      body: Box,
      wing: Wind,
      engine: Orbit,
      tail: Plane,
      cabin: Grid2X2,
      gear: CircleDot,
    }[type] || Box;
  return <Icon size={15} strokeWidth={1.5} />;
}

function Report({ onClose, onDownload, selected }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current.showModal();
    return () => previous?.focus();
  }, []);
  return (
    <dialog
      className="report-dialog"
      aria-labelledby="report-title"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <div className="report-heading">
        <span id="report-title">
          <FileCheck2 size={19} />
          구조 점검 보고서
        </span>
        <IconButton label="보고서 닫기" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </div>
      <div className="report-body">
        <p className="eyebrow">STRUCTURAL INTEGRITY REPORT</p>
        <h2>BOEING 787-9</h2>
        <p className="report-date">
          목업 B-789 · {new Date().toLocaleDateString('ko-KR')} · 시연 데이터
        </p>
        <div className="report-result">
          <ShieldCheck size={27} />
          <div>
            <strong>구조 상태 정상</strong>
            <span>{selected ? '현재 어셈블리 점검이 시연 임계값 이내' : '9개 어셈블리 점검이 모두 시연 임계값 이내'}</span>
          </div>
          <b>
            {selected ? selected.health.toFixed(1) : '99.6'}
            <small>%</small>
          </b>
        </div>
        <table>
          <thead>
            <tr>
              <th>점검 어셈블리</th>
              <th>구조 건전도</th>
              <th>결론</th>
            </tr>
          </thead>
          <tbody>
            {(selected ? [selected] : components).map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.health.toFixed(1)}%</td>
                <td>
                  <span className="healthy-label">
                    <Check size={12} />
                    통과
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="report-note">
          이 보고서는 시각화 시연용입니다. 모델과 수치는 실제 항공기 정비, 감항성 또는 엔지니어링 판단에 사용되지 않습니다.
        </p>
        <button className="primary-button" onClick={onDownload}>
          <ArrowDownToLine size={15} />
          JSON 보고서 다운로드
        </button>
      </div>
    </dialog>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(viewerReducer, initialState);
  const [tab, setTab] = useState('structure'),
    [ready, setReady] = useState(false);
  const [time, setTime] = useState(new Date()),
    [range, setRange] = useState('30');
  const [toast, setToast] = useState(''),
    [report, setReport] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const [flight, setFlight] = useState(null);
  useEffect(() => {
    setFlight(null);
  }, [state.mode, state.selected, state.resetId, state.playing]);
  const sceneRef = useRef(null),
    toastTimer = useRef(null);
  const selected = components.find((c) => c.id === state.selected);
  const activeTab =
    tab === 'monitoring' ? 'monitoring' : state.mode === 'assembled' ? 'overview' : 'structure';
  const notify = (message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  };
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    const syncFullScreen = () => setFullScreen(Boolean(document.fullscreenElement));
    const keydown = (event) => {
      if (event.key === 'Escape' && !report) dispatch({ type: 'select', id: null });
    };
    document.addEventListener('fullscreenchange', syncFullScreen);
    document.addEventListener('keydown', keydown);
    return () => {
      clearInterval(interval);
      document.removeEventListener('fullscreenchange', syncFullScreen);
      document.removeEventListener('keydown', keydown);
    };
  }, [report]);
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  function changeTab(value) {
    setTab(value);
    if (value === 'overview') dispatch({ type: 'mode', mode: 'assembled' });
    if (value === 'structure') dispatch({ type: 'mode', mode: 'exploded' });
    if (value === 'monitoring') dispatch({ type: 'select', id: null });
  }
  function changeMode(mode) {
    dispatch({ type: 'mode', mode });
    setTab(mode === 'assembled' ? 'overview' : 'structure');
  }
  function togglePlayback() {
    if (state.playing)
      dispatch({ type: 'explosion', value: sceneRef.current?.getExplosion() ?? state.explosion });
    dispatch({ type: 'toggle', key: 'playing' });
  }
  function focusSelected() {
    if (!selected) return;
    if (state.playing) togglePlayback();
    if (state.autoRotate) dispatch({ type: 'toggle', key: 'autoRotate' });
    sceneRef.current?.focus(selected.id);
  }
  function download(url, name) {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
  }
  function exportImage() {
    const data = sceneRef.current?.export();
    if (!data) {
      notify('모델이 아직 준비되지 않음');
      return;
    }
    download(data, `B787-9-${state.mode}.png`);
    notify('3D 뷰를 PNG로 내보냄');
  }
  function downloadReport() {
    const payload = {
      aircraft: 'Boeing 787-9',
      sample: 'B-789',
      generatedAt: new Date().toISOString(),
      source: 'SIMULATED DEMONSTRATION DATA - NOT FOR ENGINEERING USE',
      components: selected ? [selected] : components,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    );
    download(url, 'B787-9-structural-report.json');
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('점검 보고서를 내보냄');
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      notify('현재 브라우저는 전체 화면 모드를 지원하지 않음');
    }
  }
  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            changeTab('overview');
            dispatch({ type: 'reset' });
          }}
          aria-label="AEROSTRUCT 홈"
        >
          <span className="brand-mark">
            <Layers3 size={25} strokeWidth={1.7} />
          </span>
          <div>
            <strong>
              AEROSTRUCT<span>®</span>
            </strong>
            <small>항공 구조 디지털 트윈</small>
          </div>
        </a>
        <nav className="main-nav" aria-label="주 탐색">
          {[
            ['overview', Plane, '항공기 개요'],
            ['structure', Layers3, '구조 해체'],
            ['monitoring', Activity, '시스템 모니터링'],
          ].map(([id, Icon, label]) => (
            <button
              key={id}
              className={activeTab === id ? 'active' : ''}
              aria-current={activeTab === id ? 'page' : undefined}
              onClick={() => changeTab(id)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </nav>
        <div className="topbar-right">
          <span className="demo-badge">
            <i />
            시연 환경
          </span>
          <div className="clock">
            <strong>{time.toLocaleTimeString('en-GB', { hour12: false })}</strong>
            <span>{time.toLocaleDateString('en-CA')}</span>
          </div>
          <span className="topbar-divider" />
          <IconButton
            label={fullScreen ? '전체 화면 종료' : '전체 화면 표시'}
            active={fullScreen}
            onClick={toggleFullscreen}
          >
            <Expand size={17} />
          </IconButton>
        </div>
      </header>

      <div className="contextbar">
        <div>
          <span>디지털 격납고</span>
          <ChevronRight size={12} />
          <span>광동체 여객기</span>
          <ChevronRight size={12} />
          <b>Boeing 787-9</b>
          <span className="version-tag">DIGITAL TWIN</span>
        </div>
        <div className="context-meta">
          <span>
            MODEL ID <b>B789-001</b>
          </span>
          <span className="online-indicator">
            <i />
            모델 온라인
          </span>
        </div>
      </div>

      <main className="dashboard">
        <aside className="left-rail">
          <section className="aircraft-profile">
            <SectionTitle icon={Plane} title="항공기 제원" meta="AIRCRAFT" />
            <div className="profile-name">
              <h3>
                787-9 <span>Dreamliner</span>
              </h3>
              <span className="cert-badge">광동체 쌍발</span>
            </div>
            <div className="profile-metrics">
              <div>
                <span>동체 길이</span>
                <strong>
                  62.81<small>m</small>
                </strong>
              </div>
              <div>
                <span>날개 폭</span>
                <strong>
                  60.12<small>m</small>
                </strong>
              </div>
              <div>
                <span>최대 이륙 중량</span>
                <strong>
                  254<small>t</small>
                </strong>
              </div>
              <div>
                <span>표준 항속 거리</span>
                <strong>
                  14,140<small>km</small>
                </strong>
              </div>
            </div>
            <div className="profile-foot">
              <span>BOEING COMMERCIAL AIRPLANES</span>
              <ArrowRight size={12} />
            </div>
          </section>
          <section className="assembly-section">
            <SectionTitle icon={Layers3} title="구조 어셈블리" meta="09 ASSEMBLIES" />
            <div className="assembly-list">
              {components.map((component, i) => (
                <button
                  key={component.id}
                  aria-pressed={state.selected === component.id}
                  className={`assembly-item ${state.selected === component.id ? 'selected' : ''} ${hovered === component.id ? 'hovered' : ''}`}
                  onClick={() =>
                    dispatch({
                      type: 'select',
                      id: state.selected === component.id ? null : component.id,
                    })
                  }
                >
                  <span className="assembly-index">{String(i + 1).padStart(2, '0')}</span>
                  <PartIcon type={component.icon} />
                  <span className="assembly-name">
                    {component.name}
                    <small>{component.code}</small>
                  </span>
                  <i className="assembly-dot" />
                  <ChevronRight size={13} />
                </button>
              ))}
            </div>
            <div className="assembly-summary">
              <span>
                <CheckCheck size={13} />
                전체 어셈블리 로드 완료
              </span>
              <b>9 / 9</b>
            </div>
          </section>
        </aside>

        <section className={`viewer ${flight ? 'flight-active' : ''}`} aria-label="항공기 3D 뷰">
          <div className="viewer-heading">
            <div>
              <div className="viewer-eyebrow">
                <i />
                AIRFRAME DIGITAL TWIN <span> / 001</span>
              </div>
              <h1>
                BOEING <strong>787-9</strong>
              </h1>
              <p>
                DREAMLINER
                <span />
                구조 디지털 트윈
              </p>
            </div>
            <div className="viewer-status">
              <span className="live-dot" />
              <span>{ready ? '3D 장면 준비 완료' : '3D 장면 구축 중'}</span>
              <small>{focused ? 'COMPONENT FOCUS · HIGH DETAIL' : 'LOD 01 · HIGH DETAIL'}</small>
            </div>
          </div>
          <Scene
            ref={sceneRef}
            state={{ ...state, flight }}
            onSelect={(id) => dispatch({ type: 'select', id })}
            onReady={() => setReady(true)}
            onHover={setHovered}
            onFocusChange={setFocused}
          />
          {!ready && (
            <div className="loading-state">
              <div />
              <span>디지털 목업 구축 중</span>
            </div>
          )}
          <div className="viewer-side-tools">
            {focused && (
              <IconButton label="전체 기체로 돌아가기" onClick={() => sceneRef.current?.overview()}>
                <Undo2 size={17} />
              </IconButton>
            )}
            <IconButton label="확대" onClick={() => sceneRef.current?.zoom(0.85)}>
              <Plus size={17} />
            </IconButton>
            <IconButton label="축소" onClick={() => sceneRef.current?.zoom(1.17)}>
              <Minus size={17} />
            </IconButton>
            <span />
            <IconButton
              label="뷰 초기화"
              onClick={() => {
                if (flight) {
                  sceneRef.current?.overview();
                  return;
                }
                dispatch({ type: 'reset' });
                setTab('overview');
              }}
            >
              <Focus size={17} />
            </IconButton>
            <IconButton label="뷰 내보내기" onClick={exportImage}>
              <ArrowDownToLine size={16} />
            </IconButton>
          </div>
          <div className="view-presets">
            <button
              className={state.camera === 'perspective' ? 'active' : ''}
              onClick={() => dispatch({ type: 'camera', camera: 'perspective' })}
            >
              투시
            </button>
            <button
              className={state.camera === 'top' ? 'active' : ''}
              onClick={() => dispatch({ type: 'camera', camera: 'top' })}
            >
              위에서 보기
            </button>
            <button
              className={state.camera === 'side' ? 'active' : ''}
              onClick={() => dispatch({ type: 'camera', camera: 'side' })}
            >
              옆에서 보기
            </button>
            <button
              className={state.camera === 'front' ? 'active' : ''}
              onClick={() => dispatch({ type: 'camera', camera: 'front' })}
            >
              앞에서 보기
            </button>
          </div>
          <div className="axis-gizmo" aria-hidden="true">
            <span className="axis-y">Y</span>
            <span className="axis-x">X</span>
            <span className="axis-z">Z</span>
            <i />
            <b />
            <em />
          </div>
          <FlightControls flight={flight} setFlight={setFlight} />
          <div className="viewer-bottom">
            <div
              className={`explosion-control ${state.mode === 'exploded' ? 'visible' : ''}`}
              aria-hidden={state.mode !== 'exploded'}
            >
              <span>해체 정도</span>
              <input
                type="range"
                min="0"
                max="100"
                value={Math.round(state.explosion * 100)}
                disabled={state.mode !== 'exploded' || state.playing}
                aria-label="해체 정도"
                onChange={(event) =>
                  dispatch({ type: 'explosion', value: Number(event.target.value) / 100 })
                }
                style={{ '--progress': `${state.explosion * 100}%` }}
              />
              <b>{state.playing ? 'AUTO' : `${Math.round(state.explosion * 100)}%`}</b>
              <IconButton
                label={state.playing ? '해체 시연 일시 정지' : '해체 시연 재생'}
                active={state.playing}
                onClick={togglePlayback}
              >
                {state.playing ? <Pause size={13} /> : <Play size={13} />}
              </IconButton>
            </div>
            <div className="viewer-toolbar">
              <div className="mode-control" aria-label="모델 모드">
                {[
                  ['assembled', Box, '전체 기체 뷰'],
                  ['exploded', Layers3, '분해 뷰'],
                  ['cutaway', ScanLine, '단면 뷰'],
                ].map(([mode, Icon, label]) => (
                  <button
                    key={mode}
                    className={state.mode === mode ? 'active' : ''}
                    aria-pressed={state.mode === mode}
                    onClick={() => changeMode(mode)}
                  >
                    <Icon size={15} />
                    {label}
                  </button>
                ))}
              </div>
              <span className="tool-divider" />
              <div className="display-control">
                <IconButton
                  label="자동 회전"
                  active={state.autoRotate}
                  onClick={() => dispatch({ type: 'toggle', key: 'autoRotate' })}
                >
                  <RotateCcw size={15} />
                </IconButton>
                <IconButton
                  label="부품 라벨"
                  active={state.labels}
                  onClick={() => dispatch({ type: 'toggle', key: 'labels' })}
                >
                  <Tag size={15} />
                </IconButton>
                <IconButton
                  label="좌표 그리드"
                  active={state.grid}
                  onClick={() => dispatch({ type: 'toggle', key: 'grid' })}
                >
                  <Grid2X2 size={15} />
                </IconButton>
              </div>
            </div>
            <div className="viewer-caption">
              <span>
                <span className="mini-cross">+</span>{' '}
                {state.mode === 'assembled'
                  ? 'ASSEMBLED CONFIGURATION'
                  : state.mode === 'exploded'
                    ? 'EXPLODED CONFIGURATION'
                    : 'SECTIONAL CONFIGURATION'}
              </span>
              <span>PARAMETRIC MODEL · 1:2</span>
            </div>
          </div>
        </section>

        <aside className="right-rail">
          <section className="health-section">
            <SectionTitle
              icon={selected ? Crosshair : ShieldCheck}
              title={selected ? '부품 상세' : tab === 'monitoring' ? '시스템 상태 모니터링' : '구조 건전성 평가'}
            >
              {selected ? (
                <IconButton
                  label="부품 선택 취소"
                  onClick={() => dispatch({ type: 'select', id: null })}
                >
                  <X size={13} />
                </IconButton>
              ) : (
                <span className="healthy-label">
                  <i />
                  상태 정상
                </span>
              )}
            </SectionTitle>
            {selected ? (
              <div className="component-inspector">
                <div className="component-code">
                  {selected.code}
                  <span>SELECTED</span>
                </div>
                <div className="component-title">
                  <h3>{selected.name}</h3>
                  <IconButton label="선택한 부품에 초점" onClick={focusSelected} disabled={!ready}>
                    <Focus size={17} />
                  </IconButton>
                </div>
                <small>{selected.en}</small>
                <p>{selected.description}</p>
                <div className="component-properties">
                  <div>
                    <span>구조 재료</span>
                    <b>{selected.material}</b>
                  </div>
                  <div>
                    <span>예시 질량</span>
                    <b>
                      {selected.mass} <small>kg</small>
                    </b>
                  </div>
                  <div>
                    <span>응력 수치</span>
                    <b>
                      {selected.stress} <small>MPa</small>
                    </b>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="health-score">
                  <div>
                    <strong>{tab === 'monitoring' ? '100.0' : '99.6'}</strong>
                    <span>%</span>
                    <small>{tab === 'monitoring' ? '핵심 시스템 가동률' : '종합 구조 건전도'}</small>
                  </div>
                  <div className="score-trend">
                    <span>
                      <Activity size={12} />
                      안정
                    </span>
                    <div>
                      {[10, 17, 14, 24, 17, 30, 23, 32, 30, 34, 33, 39, 37, 44, 42, 45].map(
                        (h, i) => (
                          <i key={i} style={{ height: h }} />
                        ),
                      )}
                    </div>
                  </div>
                </div>
                <HealthBars monitoring={tab === 'monitoring'} />
              </>
            )}
            <button className="report-link" onClick={() => setReport(true)}>
              <FileCheck2 size={13} />
              <span>{selected ? '부품 점검 보고서 보기' : '구조 점검 보고서 보기'}</span>
              <ArrowRight size={13} />
            </button>
          </section>
          <section className="engine-section">
            <SectionTitle icon={Orbit} title="동력 시스템" meta="GEnx-1B" />
            <div className="engine-gauges">
              <EngineGauge value={84.2} index={1} temperature={642} />
              <EngineGauge value={84.5} index={2} temperature={638} />
            </div>
            <div className="engine-foot">
              <span>
                <i />
                쌍발 엔진 정상 운전
              </span>
              <span>SIMULATED</span>
            </div>
          </section>
          <section className="sensor-section">
            <SectionTitle icon={Radio} title="센서 네트워크" meta="SENSOR NETWORK" />
            <div className="sensor-metrics">
              <div>
                <strong>
                  1,284<span>/ 1,284</span>
                </strong>
                <small>
                  <i />
                  노드 온라인
                </small>
              </div>
              <div className="sensor-pulse">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="sensor-foot">
              <span>
                샘플링 주파수 <b>100 Hz</b>
              </span>
              <span>
                데이터 지연 <b>12 ms</b>
              </span>
            </div>
          </section>
        </aside>

        <section className="bottom-panels">
          <section className="material-panel">
            <SectionTitle icon={SquareStack} title="기체 재료 구성" meta="BY WEIGHT" />
            <MaterialChart />
          </section>
          <section className="strain-panel">
            <SectionTitle icon={Activity} title="날개 스트레인 추이">
              <div className="chart-tools">
                <span className="chart-legend">
                  <i />
                  왼쪽 날개
                  <i />
                  오른쪽 날개
                </span>
                <select
                  aria-label="스트레인 추이 시간 범위"
                  value={range}
                  onChange={(event) => setRange(event.target.value)}
                >
                  <option value="30">최근 30분</option>
                  <option value="15">최근 15분</option>
                </select>
              </div>
            </SectionTitle>
            <span className="chart-unit">με</span>
            <StrainChart range={range} />
          </section>
          <section className="event-panel">
            <SectionTitle icon={Clock3} title="점검 소식" meta="LATEST EVENTS" />
            <div className="event-table">
              <div className="event-table-head">
                <span>시간</span>
                <span>점검 항목</span>
                <span>상태</span>
              </div>
              {events.map((event) => (
                <div className="event-row" key={event.code}>
                  <time>{event.time}</time>
                  <div>
                    {event.name}
                    <small>{event.code}</small>
                  </div>
                  <span>
                    <Check size={11} />
                    {event.state}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </section>
      </main>
      <footer className="statusbar">
        <span>
          <i />
          AEROSTRUCT ENGINE <b>v1.0</b>
          <span className="status-divider" />
          구조 시각화 워크스테이션
        </span>
        <span>
          예시 모델 · 모의 모니터링 데이터 · 엔지니어링 용도 아님
          <span className="status-divider" />
          <span className="footer-location">AIRFRAME LAB / CN</span>
        </span>
      </footer>
      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          {toast}
        </div>
      )}
      {report && (
        <Report selected={selected} onClose={() => setReport(false)} onDownload={downloadReport} />
      )}
    </div>
  );
}
