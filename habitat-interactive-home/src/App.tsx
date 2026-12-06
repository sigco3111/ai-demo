import { useEffect, useRef, useState } from "react";
import {
  Armchair,
  ArrowDownToLine,
  ArrowUpRight,
  Bath,
  BedDouble,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CookingPot,
  DoorOpen,
  Expand,
  Eye,
  EyeOff,
  Fan,
  House,
  Layers2,
  Leaf,
  Lightbulb,
  Maximize2,
  Minus,
  Moon,
  MousePointer2,
  PanelTop,
  Plus,
  Power,
  Refrigerator,
  RotateCcw,
  ScanLine,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Speaker,
  Sun,
  Sunset,
  Thermometer,
  Tv,
  WashingMachine,
  Wind,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import HomeScene from "./scene/HomeScene";
import {
  applyPreset,
  initialDevices,
  readDevices,
  rooms,
  STORAGE_KEY,
} from "./data";
import type {
  Device,
  DeviceType,
  PresetId,
  RoomId,
  SceneHandle,
  TimeOfDay,
  ViewMode,
  WallMode,
} from "./types";

const roomIcons: Record<RoomId, LucideIcon> = {
  all: House,
  living: Armchair,
  bedroom: BedDouble,
  study: BookOpen,
  kitchen: CookingPot,
  bathroom: Bath,
  balcony: Leaf,
};
const deviceIcons: Record<DeviceType, LucideIcon> = {
  light: Lightbulb,
  ac: Wind,
  tv: Tv,
  curtain: PanelTop,
  fridge: Refrigerator,
  washer: WashingMachine,
  hood: Fan,
  robot: ScanLine,
  speaker: Speaker,
  oven: CookingPot,
  heater: Thermometer,
};
const presets: { id: PresetId; name: string; sub: string; icon: LucideIcon }[] =
  [
    { id: "home", name: "편안한 귀가", sub: "불빛은 당신을 위해 남겨 두었어요", icon: House },
    { id: "movie", name: "몰입 시청", sub: "거실은 영화에게", icon: Tv },
    { id: "night", name: "숙면의 밤", sub: "하루를 부드럽게 마무리", icon: Moon },
    { id: "away", name: "안심 외출", sub: "잠시 떠나도 여유롭게", icon: DoorOpen },
  ];

function Toggle({
  on,
  label,
  onClick,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`toggle ${on ? "is-on" : ""}`}
      onClick={onClick}
    >
      <span />
    </button>
  );
}
function IconButton({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`icon-button ${active ? "is-active" : ""}`}
      onClick={onClick}
    >
      <Icon size={18} />
    </button>
  );
}

function DeviceControl({
  device,
  update,
  toggle,
}: {
  device: Device;
  update: (patch: Partial<Device>) => void;
  toggle: () => void;
}) {
  const Icon = deviceIcons[device.type];
  const light = device.type === "light";
  const range = light
    ? { min: 0, max: 100, unit: "%", name: "밝기" }
    : device.type === "curtain"
      ? { min: 0, max: 100, unit: "%", name: "열림 비율" }
      : device.type === "ac"
        ? { min: 16, max: 30, unit: "°C", name: "설정 온도" }
        : device.type === "fridge"
          ? { min: 2, max: 8, unit: "°C", name: "냉장 온도" }
          : device.type === "heater"
            ? { min: 35, max: 65, unit: "°C", name: "수온" }
            : device.type === "oven"
              ? { min: 80, max: 250, unit: "°C", name: "굽기 온도" }
              : device.type === "washer"
                ? { min: 20, max: 60, unit: "°C", name: "세탁 수온" }
                : device.type === "hood"
                  ? { min: 1, max: 3, unit: "단", name: "풍량" }
                  : {
                      min: 0,
                      max: 100,
                      unit: "%",
                      name: device.type === "robot" ? "배터리" : "음량",
                    };
  const modes: Partial<Record<DeviceType, string[]>> = {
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
  const valueUpdate = (value: number) =>
    update({
      value,
      ...(light || device.type === "curtain" ? { on: value > 0 } : {}),
    });
  return (
    <section
      className={`device-control ${device.on ? "powered" : ""}`}
      aria-label={`${device.name} 제어`}
    >
      <div className="device-art">
        <div className="device-art-orbit" />
        <Icon size={46} strokeWidth={1.1} />
        <span className={`device-state ${device.on ? "online" : ""}`}>
          <i />
          {device.on ? "켜짐" : "꺼짐"}
        </span>
      </div>
      <div className="device-heading">
        <div>
          <span className="eyebrow">
            {rooms.find((r) => r.id === device.room)?.name} ·{" "}
            {light ? "스마트 조명" : "스마트 가전"}
          </span>
          <h3>{device.name}</h3>
        </div>
        <Toggle
          on={device.on}
          label={`${device.on ? "끄기" : "켜기"} ${device.name}`}
          onClick={toggle}
        />
      </div>
      <div className="control-divider" />
      {device.type === "robot" ? (
        <div className="robot-status">
          <span>배터리 잔량</span>
          <strong>{device.value}%</strong>
          <div className="battery-track">
            <span style={{ width: `${device.value}%` }} />
          </div>
          <p>
            {device.on
              ? "청소를 시뮬레이션하는 중이에요. 스위치를 누르면 대기로 돌아갑니다."
              : "도킹 완료. 언제든 청소할 준비가 되어 있어요."}
          </p>
        </div>
      ) : (
        <div className="slider-control">
          <label htmlFor={`value-${device.id}`}>{range.name}</label>
          <output>
            {device.value}
            <small>{range.unit}</small>
          </output>
          <input
            id={`value-${device.id}`}
            type="range"
            min={range.min}
            max={range.max}
            value={device.value}
            style={
              {
                "--fill": `${((device.value - range.min) / (range.max - range.min)) * 100}%`,
              } as React.CSSProperties
            }
            onChange={(e) => valueUpdate(Number(e.target.value))}
          />
          <div className="range-ends">
            <span>
              {range.min}
              {range.unit}
            </span>
            <span>
              {range.max}
              {range.unit}
            </span>
          </div>
        </div>
      )}
      {light && (
        <>
          <div className="temperature-heading">
            <span>색온도</span>
            <span>
              {device.temperature} <small>K</small>
            </span>
          </div>
          <input
            aria-label={`${device.name} 색온도`}
            className="temperature-slider"
            type="range"
            min={2700}
            max={6500}
            step={100}
            value={device.temperature}
            onChange={(e) => update({ temperature: Number(e.target.value) })}
          />
          <div className="temp-options">
            {[
              { name: "따뜻한 빛", value: 2700 },
              { name: "자연광", value: 4000 },
              { name: "차가운 백색", value: 6500 },
            ].map((t) => (
              <button
                key={t.name}
                className={device.temperature === t.value ? "selected" : ""}
                onClick={() => update({ temperature: t.value })}
              >
                {t.name}
              </button>
            ))}
          </div>
        </>
      )}
      {device.type === "curtain" && (
        <div className="temp-options">
          {[
            { name: "닫힘", value: 0 },
            { name: "반쯤 열림", value: 50 },
            { name: "완전히 열림", value: 100 },
          ].map((t) => (
            <button
              key={t.name}
              className={device.value === t.value ? "selected" : ""}
              onClick={() => valueUpdate(t.value)}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
      {modes[device.type] && (
        <label className="mode-label">
          {device.type === "tv"
            ? "표시 내용"
            : device.type === "speaker"
              ? "재생 내용"
              : "작동 모드"}
          <span className="select-wrap">
            <select
              aria-label={`${device.name} 모드`}
              value={device.mode}
              onChange={(e) => update({ mode: e.target.value })}
            >
              {modes[device.type]?.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </span>
        </label>
      )}
      <div className="device-footnote">
        <span className="tiny-dot" />
        {light
          ? "조명이 방에 실시간으로 반영됩니다"
          : device.type === "curtain"
            ? "커튼 열림이 모델에 실시간 동기화됩니다"
            : "기기 상태가 모델에 실시간 동기화됩니다"}
        <span>시뮬레이션</span>
      </div>
    </section>
  );
}

export default function App() {
  const [devices, setDevices] = useState<Device[]>(readDevices);
  const [room, setRoom] = useState<RoomId>("all");
  const [selectedId, setSelectedId] = useState<string | null>("living-pendant");
  const [wallMode, setWallMode] = useState<WallMode>("auto");
  const [time, setTime] = useState<TimeOfDay>("day");
  const [view, setView] = useState<ViewMode>("perspective");
  const [showLabels, setShowLabels] = useState(true);
  const [ready, setReady] = useState(false);
  const [activePreset, setActivePreset] = useState<PresetId | null>(null);
  const [category, setCategory] = useState<"light" | "appliance">("light");
  const [modal, setModal] = useState<"plan" | "help" | null>(null);
  const [toast, setToast] = useState("");
  const [mobilePanel, setMobilePanel] = useState(false);
  const sceneRef = useRef<SceneHandle>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const selected = devices.find((d) => d.id === selectedId);
  const activeRoom = rooms.find((r) => r.id === room)!;
  const filtered = devices.filter(
    (d) =>
      (room === "all" || d.room === room) &&
      (category === "light" ? d.type === "light" : d.type !== "light"),
  );
  const activeDevices = devices.filter((d) => d.on);
  const lights = devices.filter((d) => d.type === "light");
  const activeLights = lights.filter((d) => d.on);
  const power = activeDevices.reduce(
    (total, d) => total + d.watts * (d.type === "light" ? d.value / 100 : 1),
    0,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
    } catch {
      /* Private browsing can disable storage; controls still work. */
    }
  }, [devices]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    controlsRef.current?.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }, [selectedId]);
  useEffect(() => {
    if (modal) {
      previousFocus.current = document.activeElement as HTMLElement;
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
      previousFocus.current?.focus();
    }
  }, [modal]);

  function updateDevice(id: string, patch: Partial<Device>) {
    setDevices((current) =>
      current.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    );
    setActivePreset(null);
  }
  function toggleDevice(id: string) {
    const d = devices.find((v) => v.id === id)!;
    updateDevice(id, {
      on: !d.on,
      ...(d.type === "light" && d.value === 0 && !d.on ? { value: 65 } : {}),
      ...(d.type === "curtain" ? { value: d.on ? 0 : 100 } : {}),
    });
    setToast(`${d.name} ${d.on ? "꺼짐" : "켜짐"}`);
  }
  function selectDevice(id: string | null) {
    setSelectedId(id);
    if (id) {
      const d = devices.find((v) => v.id === id);
      if (d) {
        setCategory(d.type === "light" ? "light" : "appliance");
        if (room !== "all" && room !== d.room) setRoom(d.room);
        if (window.matchMedia("(max-width: 850px)").matches)
          setMobilePanel(true);
      }
    }
  }
  function selectRoom(id: RoomId) {
    setRoom(id);
    setMobilePanel(false);
    const d = devices.find((v) => v.room === id && v.type === "light");
    if (d) {
      setSelectedId(d.id);
      setCategory("light");
    } else if (id === "all") {
      setSelectedId("living-pendant");
      setCategory("light");
    }
  }
  function activatePreset(id: PresetId) {
    setDevices((current) => applyPreset(current, id));
    setActivePreset(id);
    setTime(id === "night" ? "night" : id === "movie" ? "dusk" : "day");
    setToast(`${presets.find((p) => p.id === id)?.name} 장면으로 전환했습니다`);
  }
  function allLights() {
    const hasOn = lights.some((d) => d.on);
    setDevices((current) =>
      current.map((d) =>
        d.type === "light" ? { ...d, on: !hasOn, value: d.value || 65 } : d,
      ),
    );
    setActivePreset(null);
    setToast(hasOn ? "전체 집 조명을 껐습니다" : "전체 집 조명을 켰습니다");
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setToast("현재 브라우저는 전체 화면 모드를 지원하지 않습니다");
    }
  }
  function capture() {
    try {
      const url = sceneRef.current?.capture();
      if (!url) return;
      const link = document.createElement("a");
      link.href = url;
      link.download = `둥지-${new Date().toISOString().slice(0, 10)}.png`;
      link.click();
      setToast("공간 스냅샷을 저장했습니다");
    } catch {
      setToast("스냅샷 생성에 실패했어요. 다시 시도해 주세요");
    }
  }
  const wallNames: Record<WallMode, string> = {
    auto: "스마트 히든 월",
    show: "벽 전체 보기",
    hide: "벽 숨기기",
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            selectRoom("all");
            sceneRef.current?.reset();
          }}
          aria-label="둥지, 전체 집 개요로 돌아가기"
        >
          <div className="brand-mark">
            <House size={22} strokeWidth={1.6} />
            <span />
          </div>
          <strong>둥지</strong>
          <span className="brand-en">HABITAT</span>
        </a>
        <div className="header-path">
          <span>나의 공간</span>
          <ChevronRight size={13} />
          <strong>숲속 레지던스</strong>
          <span className="demo-tag">예시 주택</span>
        </div>
        <div className="header-actions">
          <span className="local-status">
            <i />
            로컬 공간 준비 완료
          </span>
          <IconButton
            icon={CircleHelp}
            label="사용 안내"
            onClick={() => setModal("help")}
          />
          <span className="header-rule" />
          <div className="avatar">
            H<span />
          </div>
        </div>
      </header>
      <main className="workspace">
        <aside className="room-sidebar" aria-label="방 이동">
          <div className="home-heading">
            <span className="eyebrow">A PLACE TO CALL HOME</span>
            <h1>
              숲속 레지던스<span>·</span>
            </h1>
            <p>
              108 m² <span>/</span> 자연 모던 <span>/</span> 예시 평형
            </p>
          </div>
          <div className="sidebar-section-title">
            <span>공간</span>
            <span>{String(rooms.length - 1).padStart(2, "0")} ROOMS</span>
          </div>
          <nav className="room-nav">
            {rooms.map((r) => {
              const Icon = roomIcons[r.id];
              const on = devices.filter(
                (d) => (r.id === "all" || d.room === r.id) && d.on,
              ).length;
              return (
                <button
                  key={r.id}
                  className={`room-button ${room === r.id ? "selected" : ""}`}
                  onClick={() => selectRoom(r.id)}
                  aria-current={room === r.id ? "true" : undefined}
                >
                  <span className="room-icon">
                    <Icon size={19} strokeWidth={1.65} />
                  </span>
                  <span className="room-copy">
                    <strong>{r.name}</strong>
                    <small>{r.english}</small>
                  </span>
                  {r.id === "all" ? (
                    <span className="room-count">{devices.length}</span>
                  ) : (
                    <span
                      className={`room-presence ${on ? "on" : ""}`}
                      title={`${on}대의 기기 작동 중`}
                    />
                  )}
                </button>
              );
            })}
          </nav>
          <div className="sidebar-bottom">
            <div className="material-card">
              <div className="material-swatches">
                <i />
                <i />
                <i />
                <span>NATURAL LIVING</span>
              </div>
              <h3>일상을, 좋아하는 모습으로 살아가요.</h3>
              <p>따뜻한 우드톤 · 부드러운 패브릭 · 자연광</p>
              <button onClick={() => setModal("plan")}>
                평면도 보기
                <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="sidebar-note">
              <ShieldCheck size={14} />
              <span>기기 상태가 이 브라우저에 저장됩니다</span>
            </div>
          </div>
        </aside>

        <section className="central-space" aria-label="인터랙티브 홈 3D 모델">
          <div className="space-heading">
            <div>
              <div className="eyebrow">
                <span className="tiny-dot" /> LIVE YOUR SPACE
              </div>
              <h2>
                {room === "all"
                  ? "집의 모든 면이 눈앞에."
                  : `${activeRoom.name}, 지금 이 순간 편안하게.`}
              </h2>
              <p>
                {room === "all"
                  ? "조명 하나로 집의 반응을 느껴 보세요."
                  : `${activeRoom.english} · ${activeRoom.area}m² · 모델 속 기기를 클릭해 제어하세요`}
              </p>
            </div>
            <button
              className="space-menu"
              onClick={() => setModal("plan")}
              title="평면도 보기"
            >
              <Layers2 size={18} />
              <span>
                108<small> m²</small>
              </span>
            </button>
          </div>
          <div className="scene-stage">
            <div className="scene-topbar">
              <div className="view-switch" role="group" aria-label="시점">
                <button
                  className={view === "perspective" ? "selected" : ""}
                  onClick={() => setView("perspective")}
                >
                  <Maximize2 size={14} />
                  입체 뷰
                </button>
                <button
                  className={view === "top" ? "selected" : ""}
                  onClick={() => setView("top")}
                >
                  <Layers2 size={14} />
                  평면 뷰
                </button>
              </div>
              <button
                className={`wall-button ${wallMode === "auto" ? "is-auto" : ""}`}
                onClick={() =>
                  setWallMode((m) =>
                    m === "auto" ? "show" : m === "show" ? "hide" : "auto",
                  )
                }
                title="스마트 히든 월·벽 전체 보기·벽 숨기기 전환"
              >
                {wallMode === "show" ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{wallNames[wallMode]}</span>
                <ChevronDown size={12} />
              </button>
            </div>
            <div className={`scene-canvas time-${time}`}>
              <HomeScene
                ref={sceneRef}
                devices={devices}
                selectedId={selectedId}
                room={room}
                wallMode={wallMode}
                time={time}
                view={view}
                showLabels={showLabels}
                onSelect={selectDevice}
                onReady={() => setReady(true)}
              />
            </div>
            {!ready && (
              <div className="scene-loading">
                <div className="loader-house">
                  <House size={34} />
                </div>
                <strong>집을 준비하는 중이에요</strong>
                <span>공간과 빛을 만드는 중…</span>
              </div>
            )}
            <div className="compass" aria-hidden="true">
              <span>N</span>
              <svg width="42" height="42" viewBox="0 0 42 42">
                <circle
                  cx="21"
                  cy="21"
                  r="18"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity=".22"
                />
                <path
                  d="M21 8L25 26L21 23L17 26Z"
                  fill="currentColor"
                  data-compass-needle
                />
                <path d="M8 21H11M31 21H34M21 31V34" stroke="currentColor" />
              </svg>
            </div>
            <div className="time-selector" role="group" aria-label="시간대">
              {(
                [
                  { id: "day", name: "낮", icon: Sun },
                  { id: "dusk", name: "노을", icon: Sunset },
                  { id: "night", name: "밤", icon: Moon },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  className={time === t.id ? "selected" : ""}
                  onClick={() => setTime(t.id)}
                  title={`${t.name} 분위기`}
                  aria-label={`${t.name} 분위기`}
                  aria-pressed={time === t.id}
                >
                  <t.icon size={16} />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
            <div className="scene-tools">
              <IconButton
                icon={Plus}
                label="모델 확대"
                onClick={() => sceneRef.current?.zoom(1.2)}
              />
              <IconButton
                icon={Minus}
                label="모델 축소"
                onClick={() => sceneRef.current?.zoom(1 / 1.2)}
              />
              <span />
              <IconButton
                icon={RotateCcw}
                label="시점 초기화"
                onClick={() => {
                  setRoom("all");
                  setView("perspective");
                  sceneRef.current?.reset();
                }}
              />
              <IconButton
                icon={MousePointer2}
                label={showLabels ? "기기 라벨 숨기기" : "기기 라벨 표시"}
                active={showLabels}
                onClick={() => setShowLabels((v) => !v)}
              />
              <IconButton icon={Expand} label="전체 화면으로 보기" onClick={fullscreen} />
              <IconButton
                icon={ArrowDownToLine}
                label="공간 스냅샷 저장"
                onClick={capture}
              />
            </div>
            <div className="scene-instructions">
              <MousePointer2 size={13} />
              <span className="desktop-hint">
                드래그로 회전<span>·</span>휠로 확대·축소<span>·</span>오른쪽 버튼으로 평행 이동
              </span>
              <span className="touch-hint">
                한 손가락으로 회전<span>·</span>두 손가락으로 확대·축소와 평행 이동
              </span>
            </div>
            <div className="scene-caption">
              <span>INTERACTIVE RESIDENCE</span>
              <i />
              <span>01 / 숲속 레지던스</span>
            </div>
          </div>
          <section className="presets-section" aria-label="원클릭 장면">
            <div className="presets-heading">
              <div>
                <h3>
                  지금, 어떻게 살고 싶으세요<span>？</span>
                </h3>
                <span>원클릭 장면</span>
              </div>
              <button onClick={allLights}>
                <Lightbulb size={14} />
                {activeLights.length ? "전체 집 소등" : "전체 집 점등"}
              </button>
            </div>
            <div className="preset-grid">
              {presets.map((p) => (
                <button
                  key={p.id}
                  className={`preset-card preset-${p.id} ${activePreset === p.id ? "selected" : ""}`}
                  onClick={() => activatePreset(p.id)}
                  aria-pressed={activePreset === p.id}
                >
                  <span className="preset-icon">
                    <p.icon size={21} strokeWidth={1.5} />
                  </span>
                  <span className="preset-copy">
                    <strong>{p.name}</strong>
                    <small>{p.sub}</small>
                  </span>
                  {activePreset === p.id ? (
                    <Check className="preset-arrow" size={15} />
                  ) : (
                    <ArrowUpRight className="preset-arrow" size={14} />
                  )}
                </button>
              ))}
            </div>
          </section>
          <footer className="space-footer">
            <span>
              <i /> {activeDevices.length} 대 기기 작동 중 <b>/</b> {devices.length}{" "}
              대 조작 가능
            </span>
            <span>작은 디테일 하나하나가 집의 온기예요.</span>
          </footer>
        </section>

        <aside
          id="device-panel"
          className={`control-sidebar ${mobilePanel ? "mobile-open" : ""}`}
          aria-label="기기 제어 패널"
        >
          <div className="panel-title">
            <div>
              <SlidersHorizontal size={17} />
              <h2>공간 제어</h2>
            </div>
            <span>SMART HOME</span>
            <button
              className="mobile-close icon-button"
              aria-label="기기 패널 접기"
              onClick={() => setMobilePanel(false)}
            >
              <X size={20} />
            </button>
          </div>
          <div className="environment-stats">
            <div>
              <span>
                <Sun size={13} />
                켜진 조명
              </span>
              <strong>
                {String(activeLights.length).padStart(2, "0")}
                <small> / {lights.length}</small>
              </strong>
            </div>
            <i />
            <div>
              <span>
                <Zap size={13} />
                시뮬레이션 소비 전력
              </span>
              <strong>
                {(power / 1000).toFixed(2)}
                <small> kW</small>
              </strong>
            </div>
            <div className="stats-icon">
              <Leaf size={23} strokeWidth={1.1} />
            </div>
          </div>
          <div className="controls-scroll" ref={controlsRef}>
            {selected ? (
              <DeviceControl
                key={selected.id}
                device={selected}
                update={(patch) => updateDevice(selected.id, patch)}
                toggle={() => toggleDevice(selected.id)}
              />
            ) : (
              <div className="select-prompt">
                <MousePointer2 size={30} />
                <h3>집이 당신에게 반응하게</h3>
                <p>
                  모델 속 조명이나 가전을 선택하고,
                  <br />
                  여기에서 상태를 조절하세요.
                </p>
              </div>
            )}
            <section className="device-directory">
              <div className="directory-heading">
                <h3>
                  {room === "all" ? "전체 집 기기" : `${activeRoom.name} 기기`}
                </h3>
                <span>
                  {
                    devices.filter((d) => room === "all" || d.room === room)
                      .length
                  }{" "}
                  대
                </span>
              </div>
              <div className="device-tabs" role="group" aria-label="기기 유형">
                <button
                  className={category === "light" ? "selected" : ""}
                  onClick={() => setCategory("light")}
                >
                  <Lightbulb size={14} />
                  조명
                  <span>
                    {
                      devices.filter(
                        (d) =>
                          (room === "all" || d.room === room) &&
                          d.type === "light",
                      ).length
                    }
                  </span>
                </button>
                <button
                  className={category === "appliance" ? "selected" : ""}
                  onClick={() => setCategory("appliance")}
                >
                  <Settings2 size={14} />
                  가전
                  <span>
                    {
                      devices.filter(
                        (d) =>
                          (room === "all" || d.room === room) &&
                          d.type !== "light",
                      ).length
                    }
                  </span>
                </button>
              </div>
              <div className="device-list">
                {filtered.map((d) => {
                  const Icon = deviceIcons[d.type];
                  return (
                    <div
                      key={d.id}
                      className={`device-row ${selectedId === d.id ? "selected" : ""}`}
                    >
                      <button
                        className="device-row-main"
                        onClick={() => selectDevice(d.id)}
                        aria-label={`${d.name} 제어`}
                      >
                        <span className={`device-row-icon ${d.on ? "on" : ""}`}>
                          <Icon size={18} strokeWidth={1.65} />
                        </span>
                        <span>
                          <strong>{d.name}</strong>
                          <small>
                            {d.on
                              ? d.type === "light"
                                ? `밝기 ${d.value}%`
                                : "켜짐"
                              : "꺼짐"}
                            <i>·</i>
                            {rooms.find((r) => r.id === d.room)?.name}
                          </small>
                        </span>
                      </button>
                      <button
                        className={`device-power ${d.on ? "on" : ""}`}
                        aria-label={`${d.on ? "끄기" : "켜기"} ${d.name}`}
                        onClick={() => toggleDevice(d.id)}
                        title={d.on ? "끄기" : "켜기"}
                      >
                        <Power size={14} />
                      </button>
                    </div>
                  );
                })}
                {filtered.length === 0 && (
                  <p className="empty-devices">
                    이 공간에는 아직 {category === "light" ? "조명" : "가전"} 기기가 없어요
                  </p>
                )}
              </div>
            </section>
          </div>
          <div className="panel-footer">
            <span className="tiny-dot" />
            로컬 인터랙티브 데모<span>상태 자동 저장</span>
          </div>
        </aside>
      </main>
      <button
        className="mobile-controls-button"
        aria-expanded={mobilePanel}
        aria-controls="device-panel"
        onClick={() => setMobilePanel((v) => !v)}
      >
        <SlidersHorizontal size={18} />
        기기 제어<span>{activeDevices.length}</span>
      </button>
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
      <dialog
        ref={dialogRef}
        aria-labelledby="dialog-title"
        className={`app-dialog ${modal === "plan" ? "plan-dialog" : ""}`}
        onCancel={() => setModal(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setModal(null);
        }}
      >
        <div className="dialog-header">
          <div>
            <span className="eyebrow">
              HABITAT / {modal === "plan" ? "FLOOR PLAN" : "A LITTLE GUIDANCE"}
            </span>
            <h2 id="dialog-title">
              {modal === "plan" ? "숲속 레지던스 · 평면도" : "집을 탐험하는 또 다른 방법"}
            </h2>
          </div>
          <IconButton
            icon={X}
            label="팝업 닫기"
            onClick={() => setModal(null)}
          />
        </div>
        {modal === "plan" ? (
          <>
            <img
              className="floor-plan"
              src="./floorplan.svg"
              alt="108제곱미터 오리지널 예시 평면도: 안방, 서재, 주방·다이닝, 욕실, 거실과 발코니의 위치와 크기"
            />
            <p className="dialog-note">
              오리지널 예시 평형 · 12 × 9m ·
              실제 측량 결과가 아니에요. 실제 평형과 사진으로 모델을 맞춤 제작할 수 있습니다.
            </p>
          </>
        ) : (
          <>
            <div className="help-grid">
              {[
                {
                  icon: MousePointer2,
                  title: "자유 탐험",
                  text: "마우스 왼쪽 버튼으로 드래그해 회전하고, 휠로 확대·축소, 오른쪽 버튼으로 드래그해 평행 이동하세요. 터치 화면에서는 한 손가락으로 회전하고 두 손가락으로 확대·축소 또는 평행 이동할 수 있어요.",
                },
                {
                  icon: Lightbulb,
                  title: "선택과 제어",
                  text: "3D 모델 속 가전, 조명 또는 기기 라벨을 클릭하면 전원, 밝기, 색온도, 작동 모드를 조절할 수 있어요. 기기 목록을 사용해도 됩니다.",
                },
                {
                  icon: EyeOff,
                  title: "시야가 더 넓어져요",
                  text: "스마트 히든 월이 보는 방향에 따라 앞쪽 벽을 숨깁니다. 버튼을 눌러 벽 전체 보기 또는 전체 벽 숨기기로 전환하세요.",
                },
                {
                  icon: Sunset,
                  title: "다양한 분위기를 느껴 보세요",
                  text: "낮, 노을, 밤 중에서 골라 조명을 살펴보세요. 각 방의 여러 조명을 개별로 제어할 수도, 원클릭으로 생활 장면을 적용할 수도 있어요.",
                },
              ].map((h) => (
                <div key={h.title}>
                  <h.icon size={22} />
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </div>
              ))}
            </div>
            <p className="dialog-note">
              이 프로젝트는 로컬 시뮬레이션 체험으로, 실제 가전과 연결되지 않습니다. 설정은 현재 브라우저에만 저장되며, 브라우저 데이터를 지우면 기본 상태로 돌아갑니다.
            </p>
            <button
              className="reset-demo"
              onClick={() => {
                setDevices(initialDevices.map((d) => ({ ...d })));
                setActivePreset(null);
                setTime("day");
                setToast("기본 기기 상태로 복원했습니다");
                setModal(null);
              }}
            >
              <RotateCcw size={15} />
              데모 초기 상태로 복원
            </button>
          </>
        )}
      </dialog>
    </div>
  );
}
