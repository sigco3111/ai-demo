import { useState, type ReactNode } from "react";
import {
  Search,
  Play,
  Pause,
  RotateCcw,
  Focus,
  Plus,
  Minus,
  Orbit,
  ChevronDown,
  ChevronUp,
  Droplets,
  Radio,
  Users,
  Truck,
  X,
  ArrowUpRight,
  ShieldCheck,
  Activity,
  Layers,
  Package,
} from "lucide-react";
import type { DashboardProps } from "./types";
import type { SimulationState, UnitKind } from "../types";
import { KIND_LABELS, STATUS_LABELS, PHASES, STATIONS } from "../simulation";
import { EquipmentIllustration, orderEquipmentUnits, UnitIcon } from "./UnitVisual";
import { ForceSummary, SupplyGauge, TaskMap } from "./CommandOverview";
import { SystemIntroduction } from "./SystemIntroduction";
import { CargoRescueIntervention } from "./CargoRescueIntervention";
import "./Dashboard.css";
import "./NightTheme.css";
const clock = (n: number) =>
  `${Math.floor(n / 60)
    .toString()
    .padStart(2, "0")}:${Math.floor(n % 60)
    .toString()
    .padStart(2, "0")}`;
function Meter({
  label,
  value,
  max = 100,
  unit = "%",
  water = false,
}: {
  label: string;
  value: number;
  max?: number;
  unit?: string;
  water?: boolean;
}) {
  return (
    <div className="meter">
      <div>
        <span>{label}</span>
        <strong>
          {Math.round(value)}
          <small>{unit}</small>
        </strong>
      </div>
      <progress aria-label={label} className={water ? "water" : ""} value={value} max={max} />
    </div>
  );
}
function IconButton({
  label,
  onClick,
  children,
  active = false,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  active?: boolean;
}) {
  return (
    <button
      className={`icon-button ${active ? "active" : ""}`}
      title={label}
      aria-label={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
const flagLabels: Record<Exclude<keyof SimulationState["flags"], "liftConcept">, string> = {
  blockedRoad: "도로 차단",
  lowWater: "수원 부족",
  droneFault: "드론 고장",
  powerFault: "에너지 고장",
  airConcept: "계류식 공중 소화 · 연구 컨셉트",
};
export function Dashboard(p: DashboardProps) {
  const { state: s, command: c } = p;
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(false),
    [mobileDetails, setMobileDetails] = useState(false);
  const [tab, setTab] = useState<"mission" | "events" | "conditions">(
    "mission",
  );
  const selected = s.units.find((u) => u.id === p.selectedId),
    station = STATIONS.find((st) => st.id === p.selectedId);
  const results = s.units.filter((u) =>
    `${u.name} ${KIND_LABELS[u.kind]}`.includes(query.trim()),
  );
  const select = (id: string) => {
    p.select(id);
    setQuery("");
    setMobileDetails(true);
  };
  const collapsePanels = () => {
    setExpanded(false);
    setMobileDetails(false);
  };
  const restoreOverview = () => {
    collapsePanels();
    p.camera("reset");
  };
  const replay = () => {
    collapsePanels();
    c({ type: "reset" });
  };
  return (
    <div className="dashboard">
      <header className="topbar">
        <button
          className="brand"
          aria-label="FIRELINK 분산형 스마트 소방"
          onClick={() => {
            p.select("incident");
            restoreOverview();
          }}
          title="화재 현장 전경으로 돌아가기"
        >
          <span className="brand-mark">
            <ShieldCheck size={27} aria-hidden="true" />
          </span>
          <span>
            <b>분산형 스마트 소방 시스템</b>
            <small>FIRELINK / 연합 대응 지휘</small>
          </span>
        </button>
        <div className="view-tabs" role="tablist" aria-label="장면 뷰">
          {(
            [
              ["overview", "임무 샌드박스"],
              ["follow", "현장 따라가기"],
              ["command", "지휘 개요"],
            ] as const
          ).map(([id, label]) => (
            <button
              role="tab"
              aria-selected={p.view === id}
              key={id}
              onClick={() => p.setView(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="search-wrap">
          <Search size={15} />
          <input
            type="search"
            aria-label="장비 검색"
            placeholder="장비 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
              if (e.key === "Enter" && query.trim() && results[0])
                select(results[0].id);
            }}
          />
          {query && (
            <div className="search-results" role="listbox">
              {results.length ? (
                results.map((u) => (
                  <button
                    role="option"
                    aria-selected={p.selectedId === u.id}
                    key={u.id}
                    onClick={() => select(u.id)}
                  >
                    {u.name}
                    <small>{STATUS_LABELS[u.status]}</small>
                  </button>
                ))
              ) : (
                <span>장비를 찾을 수 없음</span>
              )}
            </div>
          )}
        </div>
        <SystemIntroduction state={s} command={c} />
        <select
          className="mode-select"
          aria-label="시연 모드"
          value={s.mode}
          onChange={(e) =>
            c({ type: "mode", value: e.target.value as "guided" | "command" })
          }
        >
          <option value="guided">안내 시연</option>
          <option value="command">수동 지휘</option>
        </select>
      </header>
      <section className="mission-heading">
        <div className="eyebrow">
          <span className="live-dot" />
          야간 작전 / INCIDENT 001
        </div>
        <h1>고층 건물 협동 구조</h1>
        <p>
          빈허 블록 <span>·</span> {STATIONS.length}개 분산 관할 <span>·</span> {new Set(s.units.map(u => u.kind)).size}종 장비
        </p>
      </section>
      <section className="metrics" aria-label="대응 지표">
        <div>
          <Radio size={16} />
          <span>
            1차 정찰
            <strong>
              {s.metrics.firstRecon === null
                ? "도착 대기"
                : `${s.metrics.firstRecon.toFixed(0)}s`}
            </strong>
          </span>
        </div>
        <div>
          <Truck size={16} />
          <span>
            현장 준비 완료
            <strong>
              {
                s.units.filter((u) =>
                  ["working", "deploying"].includes(u.status),
                ).length
              }
              <small> / {s.units.length}</small>
            </strong>
          </span>
        </div>
        <div>
          <Users size={16} />
          <span>
            안전 이동
            <strong>
              {s.life.rescued}
              <small> / 2</small>
            </strong>
          </span>
        </div>
      </section>
      {p.contextLost && (
        <div role="alert" className="graphic-alert">
          지금은 그래픽 렌더링을 사용할 수 없어요. 하드웨어 가속을 확인한 뒤 새로 고쳐 주세요. 조달 패널은 계속 사용할 수 있습니다.
        </div>
      )}
      <button
        className="mobile-inspector-toggle"
        aria-controls="inspector"
        aria-expanded={mobileDetails}
        onClick={() => setMobileDetails(!mobileDetails)}
      >
        <Layers size={15} />
        {mobileDetails ? "세부 정보 접기" : "임무 세부 정보"}
        {mobileDetails ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </button>
      <aside id="inspector" aria-labelledby="inspector-title" className={`inspector ${mobileDetails ? "mobile-open" : ""}`}>
        <div className="command-rail-title">
          <b>지휘 센터</b>
          <time>{clock(s.time)}</time>
        </div>
        <div className="inspector-heading">
          <span className="eyebrow">
            {selected
              ? "장비 정보"
              : station
                ? "분산 관할"
                : p.selectedId === "water-node"
                  ? "급수 네트워크"
                  : "현장 상황"}
          </span>
          <button
            className="icon-button close-details"
            aria-label="세부 정보 닫기"
            onClick={() => setMobileDetails(false)}
          >
            <X size={16} />
          </button>
          <span
            className="status-pill"
            role="status"
            data-status={selected?.status ?? (s.complete ? "complete" : "responding")}
          >
            {selected
              ? STATUS_LABELS[selected.status]
              : s.complete
                ? "시연 종료"
                : "대응 중"}
          </span>
        </div>
        <h2 id="inspector-title">
          {selected && <UnitIcon kind={selected.kind} size={21} />}
          <span>{selected?.name ??
            station?.name ??
            (p.selectedId === "water-node" ? "이동 급수 허브" : "빈허 01호 건물")}</span>
        </h2>
        <p className="inspector-sub">
          {selected
            ? `${selected.id.toUpperCase()} / ${KIND_LABELS[selected.kind]}`
            : station
              ? "모듈식 장비 집결과 정비"
              : p.selectedId === "water-node"
                ? "이동 증압차 + 차량 완충 수조"
                : "주거 건물 / 8층 / 동쪽 입면"}
        </p>
        {selected ? (
          <>
            <div className="unit-task">
              <Activity size={16} />
              {selected.task}
            </div>
            <Meter label="배터리 잔량" value={selected.battery} />
            {selected.kind === "water" && (
              <Meter
                label="차량 수량"
                value={selected.water}
                max={selected.capacity}
                unit=" L"
                water
              />
            )}
            {selected.kind === "booster" && (
              <>
                <Meter label="완충 수조" value={s.water.buffer} max={s.water.capacity} unit=" L" water />
                <div className="water-grid">
                  <div><small>배관망 상태</small><b className="network-state">{s.water.connected ? "연결됨" : "연결 해제됨"}</b></div>
                  <div><small>출력 유량</small><b>{s.water.outflow.toFixed(0)} <span>L/s</span></b></div>
                </div>
              </>
            )}
            {selected.kind === "cargo" && (
              <>
                <div className="cargo-delivery"><Package size={15} />물자 전달<strong>{s.metrics.delivered}<small> / 4세트</small></strong></div>
                <CargoRescueIntervention {...p} select={select} />
              </>
            )}
            <dl className="fact-list">
              <div>
                <dt>소속 관할</dt>
                <dd>
                  {STATIONS.find((st) => st.id === selected.station)?.name ??
                    selected.station}
                </dd>
              </div>
              <div>
                <dt>현재 상태</dt>
                <dd>{STATUS_LABELS[selected.status]}</dd>
              </div>
            </dl>
            <div className="action-row">
              <button onClick={() => p.camera("focus")}>
                <Focus size={14} />
                장비 위치 찾기
              </button>
              {["standby", "recalled", "returning"].includes(
                selected.status,
              ) ? (
                <button
                  onClick={() => c({ type: "dispatch", id: selected.id })}
                >
                  <ArrowUpRight size={14} />
                  출동
                </button>
              ) : (
                <button onClick={() => c({ type: "recall", id: selected.id })}>
                  철수
                </button>
              )}
            </div>
          </>
        ) : station ? (
          <div className="station-units">
            {s.units
              .filter((u) => u.station === station.id)
              .map((u) => (
                <button key={u.id} onClick={() => select(u.id)}>
                  <UnitIcon kind={u.kind} size={17} />
                  <span>
                    {u.name}
                    <small>{STATUS_LABELS[u.status]}</small>
                  </span>
                  <ArrowUpRight size={14} />
                </button>
              ))}
          </div>
        ) : (
          <>
            <div className="inspector-tabs">
              {(
                [
                  ["mission", "임무"],
                  ["events", "이벤트"],
                  ["conditions", "개입"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  className={tab === key ? "active" : ""}
                  onClick={() => setTab(key)}
                >
                  {label}
                  {key === "events" && <small>{s.events.length}</small>}
                </button>
              ))}
            </div>
            {tab === "mission" && (
              <>
                <div className="life-state">
                  <span
                    className={`signal ${s.life.confirmed ? "confirmed" : ""}`}
                  >
                    <Users size={18} />
                  </span>
                  <div>
                    <b>
                      {s.life.rescued
                        ? "인원 이동 완료"
                        : s.life.confirmed
                          ? "고립자 검토 완료"
                          : s.life.detected
                            ? "생명 신호 의심"
                            : "정찰 링크 구축 중"}
                    </b>
                    <small>
                      {s.life.detected
                        ? s.life.source
                        : "정찰과 1차 지상 출동 병행"}
                    </small>
                  </div>
                </div>
                <ForceSummary units={s.units} />
                <div className="section-label">
                  <Droplets size={15} />
                  급수 보장<span>{s.water.connected ? "연결됨" : "연결 대기"}</span>
                </div>
                <div className="supply-overview">
                  <SupplyGauge buffer={s.water.buffer} capacity={s.water.capacity} />
                  <div className="supply-readings">
                    <Meter
                      label="증압차 완충 수조"
                      value={s.water.buffer}
                      max={s.water.capacity}
                      unit=" L"
                      water
                    />
                    <div className="water-grid">
                      <div>
                        <small>보급 유량</small>
                        <b>{s.water.inflow.toFixed(0)} <span>L/s</span></b>
                      </div>
                      <div>
                        <small>분사 유량</small>
                        <b>{s.water.outflow.toFixed(0)} <span>L/s</span></b>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="supply-status">
                  <span
                    className={`live-dot ${s.water.sourceAvailable ? "" : "warning"}`}
                  />
                  {s.water.sourceAvailable ? "수원 사용 가능" : "수원 부족"}
                  <span>급수 {s.water.refillCycles}회</span>
                </div>
                <TaskMap state={s} selectedId={p.selectedId} select={select} />
                <div className="section-label">
                  <ShieldCheck size={15} />
                  인간-로봇 협동
                </div>
                <ol className="checklist">
                  <li className={s.approvals.dispatch ? "done" : ""}>
                    지상 차조 출동
                    <span>{s.approvals.dispatch ? "승인됨" : "승인 대기"}</span>
                  </li>
                  <li className={s.approvals.connection ? "done" : ""}>
                    현장 배관 연결
                    <span>{s.approvals.connection ? "승인됨" : "승인 대기"}</span>
                  </li>
                  <li className={s.life.confirmed ? "done" : ""}>
                    생명 신호 검토
                    <span>{s.life.confirmed ? "확인됨" : "검토 대기"}</span>
                  </li>
                  <li className={s.approvals.rescue ? "done" : ""}>
                    사다리 인명 구조
                    <span>{s.approvals.rescue ? "승인됨" : "승인 대기"}</span>
                  </li>
                </ol>
                {s.mode === "command" && (
                  <div className="approval-actions">
                    {!s.approvals.dispatch && (
                      <button
                        onClick={() => c({ type: "approve", key: "dispatch" })}
                      >
                        차조 출동 승인
                      </button>
                    )}
                    {!s.approvals.connection && (
                      <button
                        onClick={() =>
                          c({ type: "approve", key: "connection" })
                        }
                      >
                        급수 연결 확인
                      </button>
                    )}
                    {!s.life.confirmed && (
                      <button
                        disabled={!s.life.detected}
                        onClick={() => c({ type: "confirm-life" })}
                      >
                        생명 신호 수동 검토
                      </button>
                    )}
                    {!s.approvals.rescue && (
                      <button
                        disabled={!s.life.confirmed}
                        onClick={() => c({ type: "approve", key: "rescue" })}
                      >
                        사다리 구조 승인
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            {tab === "events" && (
              <div className="event-list">
                {[...s.events].reverse().map((e) => (
                  <div key={e.id} className={e.level}>
                    <time>{clock(e.time)}</time>
                    <p>{e.text}</p>
                  </div>
                ))}
              </div>
            )}
            {tab === "conditions" && (
              <div className="conditions">
                <CargoRescueIntervention {...p} select={select} />
                {Object.entries(flagLabels).map(([key, label]) => (
                  <label key={key}>
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={s.flags[key as keyof typeof s.flags]}
                      onChange={(e) =>
                        c({
                          type: "flag",
                          key: key as keyof typeof s.flags,
                          value: e.target.checked,
                        })
                      }
                    />
                  </label>
                ))}
                <p className="concept-note">
                  계류 호스 협동은 연구 컨셉트로, 공학적 검증을 거치지 않았습니다.
                </p>
              </div>
            )}
          </>
        )}
        <div className="inspector-footer">
          <span className="live-dot" />
          프런트엔드 컨셉트 시뮬레이션<span>비실전 지휘 시스템</span>
        </div>
      </aside>
      <div className="scene-controls">
        <IconButton label="선택한 대상에 초점" onClick={() => p.camera("focus")}>
          <Focus size={17} />
        </IconButton>
        <IconButton label="전경 복원" onClick={restoreOverview}>
          <RotateCcw size={17} />
        </IconButton>
        <IconButton label="확대" onClick={() => p.camera("zoomIn")}>
          <Plus size={18} />
        </IconButton>
        <IconButton label="축소" onClick={() => p.camera("zoomOut")}>
          <Minus size={18} />
        </IconButton>
        <IconButton
          label="궤도 순찰"
          active={p.touring}
          onClick={() => p.setTouring(!p.touring)}
        >
          <Orbit size={18} />
        </IconButton>
      </div>
      <div className="scene-legend">
        <span>
          <i className="red" />
          소방 장비
        </span>
        <span>
          <i className="cyan" />
          급수 연결
        </span>
        <span>
          <i className="amber" />
          연구 컨셉트
        </span>
      </div>
      {s.complete && (
        <section className="completion">
          <ShieldCheck size={24} />
          <div>
            <b>
              {s.life.rescued
                ? "이번 회차 협동 구조 완료"
                : "이번 회차 시연 종료 · 구조 미완료"}
            </b>
            <p>
              이동 {s.life.rescued}명 · 물자 {s.metrics.delivered}세트 · 용수{" "}
              {Math.round(s.water.totalUsed)} L
            </p>
          </div>
        </section>
      )}
      <footer className={`bottom-panel ${expanded ? "expanded" : ""}`}>
        <div className="timeline-row">
          <IconButton
            label={s.complete ? "한 회차 다시 시연" : s.playing ? "시연 일시 정지" : "시연 계속"}
            onClick={s.complete ? replay : () => c({ type: "toggle-play" })}
          >
            {s.playing ? <Pause size={19} /> : <Play size={19} />}
          </IconButton>
          <time>
            {clock(s.time)}
            <span> / 03:00</span>
          </time>
          <div className="timeline">
            <div
              className="timeline-track"
              role="progressbar"
              aria-label="시연 진행"
              aria-valuemin={0}
              aria-valuemax={180}
              aria-valuenow={s.time}
              aria-valuetext={`${clock(s.time)} / 03:00 · ${PHASES[s.phase]}`}
            >
              <div style={{ width: `${(s.time / 180) * 100}%` }} />
            </div>
            <div className="phase-labels">
              {PHASES.map((phase, i) => (
                <span key={phase} className={s.phase === i ? "current" : ""}>
                  {phase}
                </span>
              ))}
            </div>
          </div>
          <select
            aria-label="재생 속도"
            value={s.speed}
            onChange={(e) =>
              c({ type: "speed", value: Number(e.target.value) })
            }
          >
            {[0.5, 1, 2, 4].map((speed) => (
              <option key={speed} value={speed}>
                {speed}×
              </option>
            ))}
          </select>
          <IconButton label="시연 다시 시작" onClick={replay}>
            <RotateCcw size={17} />
          </IconButton>
          <span className="demo-clock">시연 시간</span>
        </div>
        <div className="fleet-heading">
          <b>
            <Truck size={16} />
            연동 장비<span>{s.units.length}</span>
          </b>
          <div className="fleet-filters">
            <select
              aria-label="장비 유형"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">전체 모듈</option>
              {(Object.keys(KIND_LABELS) as UnitKind[]).map((k) => (
                <option key={k} value={k}>
                  {KIND_LABELS[k]}
                </option>
              ))}
            </select>
            <IconButton
              label={expanded ? "장비 목록 접기" : "장비 목록 펼치기"}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronDown size={17} /> : <ChevronUp size={17} />}
            </IconButton>
          </div>
        </div>
        <div className="fleet-list" role="group" aria-label="연동 장비 목록">
          {orderEquipmentUnits(s.units)
            .filter((u) => filter === "all" || u.kind === filter)
            .map((u) => (
              <button
                key={u.id}
                className={`fleet-unit ${p.selectedId === u.id ? "selected" : ""}`}
                aria-label={`${u.id.toUpperCase()} ${u.name} ${STATUS_LABELS[u.status]}`}
                aria-pressed={p.selectedId === u.id}
                onClick={() => select(u.id)}
              >
                <EquipmentIllustration kind={u.kind} />
                <span className="fleet-unit-content">
                  <strong>{u.name}</strong>
                  <span className="fleet-unit-meta">
                    <span className="fleet-unit-code">
                      <UnitIcon kind={u.kind} size={12} />
                      <small>{u.id.toUpperCase()}</small>
                    </span>
                    <span className="fleet-unit-status" data-status={u.status}>
                      <i className="unit-dot" aria-hidden="true" />
                      {STATUS_LABELS[u.status]}
                    </span>
                  </span>
                </span>
              </button>
            ))}
        </div>
      </footer>
    </div>
  );
}
