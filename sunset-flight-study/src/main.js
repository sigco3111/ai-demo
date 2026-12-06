import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createAircraft } from "./aircraft.js";
import { Playback, formatTime } from "./playback.js";
import { FlightAudio } from "./audio.js";
import { FlightMusic } from "./music.js";
import { loadVideoMusic } from "./video-music.js";
import { OriginalMusic } from "./original-music.js";
import { bindSunsetControls, adjacentChapterIndex } from "./sunset-controls.js";
import { PilotMotion, PILOT_CAMERA_FOLLOW, PILOT_LIMITS } from "./pilot-motion.js";
import { bindPilotInput } from "./pilot-input.js";
import {
  frameCamera,
  frameReferenceCamera,
  constrainOrbitCamera,
} from "./camera.js";
import { bindSceneLifecycle } from "./lifecycle.js";
import { sampleGunfire } from "./combat.js";
import { createAnimeRenderer } from "./anime-renderer.js";
import { getSceneProfile } from "./scene-profile.js";
import { createReferenceEffects } from "./reference-effects.js";
import "./style.css";

const $ = (id) => document.getElementById(id);
const profile = getSceneProfile(window.location.search);
const DURATION = profile.duration;
const SHOTS = profile.shots;
const { sampleFlight, sampleCamera } = profile;
const isReference = profile.id === "sunset";
document.body.classList.toggle("reference-film", isReference);
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
// The sunset experience explicitly starts playing on entry; its pause control
// remains available. Preserve the classic edition's reduced-motion default.
const player = new Playback(DURATION, { reducedMotion: !isReference && reducedMotion });
const audio = new FlightAudio();
let musicSource = "original";
let music = isReference ? createMusic() : null;
const pilot = isReference ? new PilotMotion() : null;
let pilotInput;
const canvas = $("scene");
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  44,
  innerWidth / innerHeight,
  0.4,
  16000,
);
const clock = new THREE.Clock();
let renderer;
let world;
let controls;
let animeRenderer;
let mode = "cinematic";
let quality = innerWidth < 700 ? "low" : "high";
let lastShot = -1;
let soundBusy = false;
let musicBusy = false;
let startupMusicPending = isReference;
let sunsetDock;
let frameId;
let toastTimeout;
let hasRendered = false;
let sceneAvailable = true;
const lastOrbitTarget = new THREE.Vector3();
const lastPilotOffset = new THREE.Vector3();
let orbitSteeringFrame = null;
const displacement = new THREE.Vector3();
const red = profile.createAircraft();
const blue = createAircraft("blue");
blue.visible = profile.showOpponent;
scene.add(red, blue);

function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => $("toast").classList.remove("visible"), 2400);
}

function syncPlayback() {
  if (player.paused) pilotInput?.clear();
  document.body.classList.toggle("is-paused", player.paused);
  $("play-toggle").setAttribute(
    "aria-label",
    player.paused ? "비행 재생" : "비행 일시 정지",
  );
  $("play-toggle").setAttribute("aria-pressed", String(player.paused));
  audio.setPlaying(sceneAvailable && !player.paused && !document.hidden);
  syncMusicPlayback(!player.paused && !document.hidden);
  syncDock();
  syncPilot();
}

function syncPilot() {
  if (!pilot) return;
  const axes = pilotInput?.axes() || { x: 0, y: 0 };
  $("pilot-help").dataset.active = String(Boolean(axes.x || axes.y));
  for (const [direction, pressed] of Object.entries({
    up: axes.y > 0, down: axes.y < 0, left: axes.x < 0, right: axes.x > 0,
  })) $("pilot-" + direction).dataset.pressed = String(pressed);
  const boundary = (axes.x !== 0 && Math.sign(pilot.x) === Math.sign(axes.x) && Math.abs(pilot.x) >= PILOT_LIMITS.x - 0.001) ||
    (axes.y !== 0 && Math.sign(pilot.y) === Math.sign(axes.y) && Math.abs(pilot.y) >= PILOT_LIMITS.y - 0.001);
  $("pilot-help").dataset.boundary = String(boundary);
  $("pilot-help").dataset.controlMode = pilot.engaged ? "manual" : "auto";
  const needsFocus = document.activeElement?.matches?.("input,textarea,select,[contenteditable],iframe");
  const position = `${pilot.x < 0 ? "왼쪽" : "오른쪽"} ${Math.abs(pilot.x).toFixed(1)} · ${pilot.y < 0 ? "아래" : "위"} ${Math.abs(pilot.y).toFixed(1)} m`;
  $("pilot-status").textContent = player.paused
    ? "일시 정지됨 · 재생 후 조종"
    : needsFocus
      ? "화면을 다시 누르면 조종을 계속할 수 있습니다"
      : boundary
        ? "이동 경계에 도달 · 반대로 이동 / G 귀항"
        : pilot.active
          ? `${mode === "orbit" ? "자유 시점" : "안정 추적"} · ${position}`
          : "자동 순항 · 키를 눌러 인계";
}

function resetPilot() {
  pilotInput?.clear();
  pilot?.reset();
  syncPilot();
  syncDock();
}

function steeringFrame(time) {
  if (mode === "orbit" && controls) {
    return (
      orbitSteeringFrame || {
        position: camera.position,
        target: controls.target,
        roll: 0,
      }
    );
  }
  const frame = sampleCamera(time, mode === "chase" ? "chase" : "cinematic");
  return pilot ? pilot.steeringCamera(frame, sampleFlight(time).red) : frame;
}

function samplePilotedFlight(time) {
  const flight = sampleFlight(time);
  if (pilot) flight.red = pilot.applyPose(flight.red, steeringFrame(time), {
    stabilize: mode !== "orbit",
  });
  return flight;
}

function syncDock() {
  if (!music) return;
  sunsetDock?.sync({
    paused: player.paused,
    mode: mode !== "orbit" && pilot?.engaged ? "pilot" : mode,
    musicEnabled: music.enabled,
    musicPlaying: musicSource === "original"
      ? music.audible
      : music.playing && music.context?.state === "running",
    musicVolume: music.volume,
    musicBusy,
    musicSource,
    musicStatus: music.status,
    musicTime: music.duration > 0
      ? `${formatTime(music.position || 0)} / ${formatTime(music.duration)}`
      : "",
  });
}

function createMusic() {
  return musicSource === "clip"
    ? new FlightMusic({ renderer: loadVideoMusic })
    : new OriginalMusic({
      mount: $("music-player-mount"),
      onChange: (current) => { if (current === music) syncDock(); },
    });
}

async function selectMusicSource(source) {
  if (!music || musicBusy || !sceneAvailable || source === musicSource ||
      !["original", "clip"].includes(source)) return;
  const wasEnabled = music.enabled;
  const volume = music.volume;
  musicBusy = true;
  syncDock();
  try {
    await music.dispose();
    if (!sceneAvailable) return;
    musicSource = source;
    music = createMusic();
    await music.setVolume(volume);
    await music.setPlaying(sceneAvailable && !player.paused && !document.hidden);
  } catch {
    toast("음원 전환에 실패했습니다. 음악을 다시 켜 주세요");
  } finally {
    musicBusy = false;
    syncDock();
  }
  if (wasEnabled) await toggleMusic();
}

function syncMusicPlayback(playing) {
  if (music) void music.setPlaying(playing && sceneAvailable).then(syncDock);
}

async function toggleMusic() {
  if (!music || musicBusy || !sceneAvailable) return;
  // A manual choice before the first visible frame must override autostart.
  startupMusicPending = false;
  musicBusy = true;
  syncDock();
  try {
    const enabled = await music.toggle();
    toast(
      enabled
        ? player.paused
          ? "음악이 켜졌습니다. 비행 재생 시 울립니다"
          : musicSource === "original"
            ? "rumination · BAANDIT! · 공식 플레이어가 켜졌습니다"
            : "영상 클립 · 15.44초 루프"
        : "음악을 껐습니다",
    );
  } catch {
    toast("음악을 시작하지 못했습니다. 다시 시도해 주세요. 원곡은 네트워크가 필요하며 영상 클립으로 전환할 수도 있습니다");
  } finally {
    musicBusy = false;
    syncDock();
  }
}

function togglePlayback() {
  if (!sceneAvailable) return;
  player.paused = !player.paused;
  syncPlayback();
}

function setMode(nextMode) {
  if (nextMode === mode) return;
  resetPilot();
  mode = nextMode;
  orbitSteeringFrame = null;
  document
    .querySelectorAll("[data-mode]")
    .forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.mode === mode)),
    );
  controls.enabled = mode === "orbit";
  if (mode === "orbit") {
    const time = player.time === DURATION ? DURATION - 0.001 : player.time;
    lastPilotOffset.set(0, 0, 0);
    if (pilot)
      lastPilotOffset.subVectors(red.position, sampleFlight(time).red.position);
    controls.target.copy(red.position).addScaledVector(lastPilotOffset, -(1 - PILOT_CAMERA_FOLLOW));
    lastOrbitTarget.copy(red.position);
    camera.up.set(0, 1, 0);
    controls.update();
    $("interaction-hint").textContent = "드래그 회전 · 휠 확대·축소 · 스페이스 비행 일시 정지";
    toast("자유 시점 · 드래그로 회전, 휠로 확대·축소");
  } else {
    $("interaction-hint").textContent =
      "스페이스 일시 정지 · 타임라인을 드래그해 매번의 교차를 다시 보세요";
  }
  syncDock();
}

function seek(time) {
  resetPilot();
  player.seek(time);
  if (mode === "orbit") {
    const next = sampleFlight(player.time).red.position;
    displacement.subVectors(next, lastOrbitTarget);
    if (pilot) displacement.addScaledVector(lastPilotOffset, 1 - PILOT_CAMERA_FOLLOW);
    camera.position.add(displacement);
    controls.target.copy(next);
    lastOrbitTarget.copy(next);
    lastPilotOffset.set(0, 0, 0);
    orbitSteeringFrame = null;
  }
  updateScene(0);
}

function jumpToShot(index) {
  const shot = SHOTS[index];
  if (!shot) return;
  if (mode === "orbit") setMode("cinematic");
  seek(shot.start + 0.02);
  toast(`${String(index + 1).padStart(2, "0")} / ${shot.title}`);
}

async function toggleSound() {
  if (soundBusy) return;
  soundBusy = true;
  try {
    const enabled = await audio.toggle();
    $("sound-toggle").setAttribute("aria-pressed", String(enabled));
    $("sound-toggle").setAttribute(
      "aria-label",
      enabled ? "엔진 음향 끄기" : "엔진 음향 켜기",
    );
    $("sound-toggle").title = enabled
      ? "엔진 음향 끄기(M)"
      : "엔진 음향 켜기(M)";
    toast(enabled ? "엔진과 바닷바람, 켜졌습니다" : "음향을 껐습니다");
  } catch {
    toast("이 브라우저에서는 음향을 켤 수 없습니다. 소리 권한을 확인해 주세요");
  } finally {
    soundBusy = false;
  }
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen)
      await document.documentElement.requestFullscreen();
    else toast("이 브라우저는 아직 전체 화면을 지원하지 않습니다");
  } catch {
    toast("전체 화면에 진입할 수 없습니다. 브라우저에서 열어 체험해 주세요");
  }
}

function applyQuality() {
  renderer?.setPixelRatio(
    Math.min(devicePixelRatio, quality === "high" ? 1.75 : 1),
  );
  world?.setQuality(quality);
  referenceEffects?.setQuality(quality);
  animeRenderer?.resize(innerWidth, innerHeight, quality);
  $("quality-toggle").innerHTML =
    `${quality === "high" ? "고화질" : "원활"} <span>⌄</span>`;
  $("quality-toggle").setAttribute(
    "aria-label",
    quality === "high" ? "원활한 화질로 전환" : "고화질로 전환",
  );
}

function createTrails() {
  const lines = [];
  for (const aircraft of [red, blue]) {
    for (const tip of aircraft.userData.wingTips || []) {
      const points = new Float32Array(40 * 3);
      const colors = new Float32Array(40 * 3);
      for (let i = 0; i < 40; i++) {
        const light = (1 - i / 40) * 0.75;
        colors.set([light, light, light], i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const material = new THREE.LineBasicMaterial({
        color: "#e6ecd7",
        vertexColors: true,
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geometry, material);
      line.frustumCulled = false;
      scene.add(line);
      lines.push({
        line,
        aircraft: aircraft === red ? "red" : "blue",
        tip,
        positions: points,
      });
    }
  }
  return lines;
}

const trails = profile.showOpponent ? createTrails() : [];
const referenceEffects = isReference
  ? createReferenceEffects(scene, samplePilotedFlight, red.userData.wingTips, {
      quality,
    })
  : null;
const trailPoint = new THREE.Vector3();
const bulletPoints = new Float32Array(10 * 2 * 3);
const bulletGeometry = new THREE.BufferGeometry();
bulletGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(bulletPoints, 3),
);
const tracers = new THREE.LineSegments(
  bulletGeometry,
  new THREE.LineBasicMaterial({
    color: "#ffde91",
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  }),
);
tracers.frustumCulled = false;
scene.add(tracers);
const bulletDirection = new THREE.Vector3();
const bulletStart = new THREE.Vector3();

function updateEffects(time, flight) {
  if (referenceEffects) {
    referenceEffects.update(time);
    tracers.visible = false;
    return;
  }
  // Short, faint wing condensation emphasizes banks without long smoke ribbons.
  const trailSamples = Array.from({ length: 40 }, (_, i) =>
    sampleFlight(time - i * 0.025),
  );
  for (const { line, aircraft, tip, positions } of trails) {
    line.visible = time > 23 && time < 60;
    for (let i = 0; i < 40; i++) {
      const pose = trailSamples[i][aircraft];
      trailPoint.copy(tip).applyQuaternion(pose.quaternion).add(pose.position);
      trailPoint.toArray(positions, i * 3);
    }
    line.geometry.attributes.position.needsUpdate = true;
  }
  const burst = sampleGunfire(time, flight);
  tracers.visible = Boolean(burst);
  if (tracers.visible) {
    bulletStart.copy(burst.origin);
    bulletDirection.copy(burst.direction);
    const length = burst.distance;
    for (let i = 0; i < 10; i++) {
      const travel = ((time * 2.1 + i / 10) % 1) * length;
      trailPoint
        .copy(bulletStart)
        .addScaledVector(bulletDirection, travel)
        .toArray(bulletPoints, i * 6);
      trailPoint
        .addScaledVector(bulletDirection, 0.85)
        .toArray(bulletPoints, i * 6 + 3);
    }
    bulletGeometry.attributes.position.needsUpdate = true;
  }
}

function updateOrbitCamera(time, delta) {
  displacement.subVectors(red.position, lastOrbitTarget);
  if (pilot) {
    const offset = red.position.clone().sub(sampleFlight(time).red.position);
    // Follow the automatic route completely, with the shared manual follow gain.
    // Applying this to the offset delta also handles G/reset without drifting.
    displacement
      .addScaledVector(lastPilotOffset, 1 - PILOT_CAMERA_FOLLOW)
      .addScaledVector(offset, -(1 - PILOT_CAMERA_FOLLOW));
    lastPilotOffset.copy(offset);
  }
  camera.position.add(displacement);
  controls.target.add(displacement);
  lastOrbitTarget.copy(red.position);
  controls.update(delta);
  constrainOrbitCamera(camera, controls.target);
}

function updateScene(delta) {
  const wasEngaged = pilot?.engaged;
  pilot?.update(delta, pilotInput?.sample(delta) || { x: 0, y: 0 }, !player.paused);
  if (pilot?.engaged && !wasEngaged) {
    toast(mode === "orbit" ? "인계됨 · 자유 시점 조종 · G 귀항" : "인계됨 · 안정 추적 · G 영화 항로로 복귀");
    syncDock();
  }
  // OrbitControls may rotate/damp later in this render. Keep the aircraft and
  // every historical vapor sample in the same immutable steering frame. While
  // paused, retain that frame so orbiting cannot rotate the aircraft's offset.
  if (mode === "orbit" && controls) {
    if (!player.paused || !orbitSteeringFrame) {
      orbitSteeringFrame = {
        position: camera.position.clone(),
        target: controls.target.clone(),
        roll: 0,
      };
    }
  } else {
    orbitSteeringFrame = null;
  }
  const time = player.time === DURATION ? DURATION - 0.001 : player.time;
  const flight = samplePilotedFlight(time);
  for (const [model, pose] of [
    [red, flight.red],
    [blue, flight.blue],
  ]) {
    model.position.copy(pose.position);
    model.quaternion.copy(pose.quaternion);
    model.userData.propeller.rotation.z = time * profile.propellerSpeed;
  }
  let cameraFrame = steeringFrame(time);
  // Orbit's steering snapshot has no shot metadata; the authored route still owns chapters.
  if (mode === "orbit") cameraFrame = { ...cameraFrame, shotIndex: sampleCamera(time).shotIndex };
  if (pilot && mode !== "orbit") cameraFrame = pilot.applyCamera(cameraFrame);
  if (mode !== "orbit") {
    if (isReference) {
      camera.position.copy(
        frameReferenceCamera(
          cameraFrame.position,
          cameraFrame.target,
          camera.aspect,
        ),
      );
    } else {
      camera.position.copy(
        frameCamera(cameraFrame.position, cameraFrame.target, camera.aspect),
      );
    }
    camera.up.set(0, 1, 0);
    camera.fov = cameraFrame.fov;
    camera.lookAt(cameraFrame.target);
    camera.rotateZ(cameraFrame.roll);
    camera.updateProjectionMatrix();
  } else {
    updateOrbitCamera(time, delta);
  }
  world?.update(time, camera);
  updateEffects(time, flight);
  $("current-time").textContent = formatTime(player.time);
  $("timeline").value = player.time;
  $("timeline").style.setProperty(
    "--progress",
    `${(player.time / DURATION) * 100}%`,
  );
  $("timeline").setAttribute(
    "aria-valuetext",
    `${formatTime(player.time)} / 총 ${formatTime(DURATION)}`,
  );
  const shotIndex = cameraFrame.shotIndex;
  if (lastShot !== shotIndex) {
    lastShot = shotIndex;
    $("shot-number").textContent = String(shotIndex + 1).padStart(2, "0");
    $("shot-label").textContent = SHOTS[shotIndex].title;
    $("reference-shot").textContent = SHOTS[shotIndex].subtitle;
    document
      .querySelectorAll(".chapter")
      .forEach((button, i) =>
        button.setAttribute("aria-current", String(i === shotIndex)),
      );
  }
  $("altitude").textContent = Math.round(red.position.y);
  const nextPosition = samplePilotedFlight(time + 0.1).red.position;
  $("airspeed").textContent = Math.round(
    nextPosition.distanceTo(red.position) * 36,
  );
  const direction = nextPosition.sub(red.position);
  $("compass-needle").style.transform =
    `rotate(${Math.atan2(direction.x, direction.z)}rad)`;
  audio.update(time, camera.position.distanceTo(red.position));
  syncPilot();
}

function animate() {
  if (!sceneAvailable) return;
  frameId = requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  if (document.hidden) return;
  player.update(delta);
  updateScene(delta);
  animeRenderer.render(player.time);
  if (!hasRendered) {
    hasRendered = true;
    $("loading").classList.add("ready");
    document.body.dataset.ready = "true";
    if (startupMusicPending) {
      startupMusicPending = false;
      if (music && !music.enabled) void toggleMusic();
    }
  }
}

function bindControls() {
  $("timeline").max = String(DURATION);
  $("total-time").textContent = formatTime(DURATION);
  $("shot-count").textContent = String(SHOTS.length).padStart(2, "0");
  $("chapters").style.gridTemplateColumns = `repeat(${SHOTS.length}, 1fr)`;
  $("scene-version").href = isReference ? "?scene=classic" : "./";
  $("scene-version").textContent = isReference ? "낮 공중전 ↗" : "석양 하늘 비행 ↗";
  if (isReference) {
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-describedby", "pilot-help");
    canvas.addEventListener("pointerdown", () =>
      canvas.focus({ preventScroll: true }),
    );
    const returnToRoute = () => {
      if (!sceneAvailable) return;
      resetPilot();
      toast("자동 항로로 돌아왔습니다");
    };
    pilotInput = bindPilotInput(document, window, {
      canControl: () =>
        sceneAvailable && !player.paused && !$("notes-dialog").open,
      onReset: returnToRoute,
      onChange: syncPilot,
    });
    $("pilot-reset").addEventListener("click", returnToRoute);
    document.title = "석양 하늘 비행 · Just breathe";
    canvas.setAttribute(
      "aria-label",
      "크림 화이트 단엽기가 보라색 석양 구름 바다를 가로지르는 3D 비행 장면",
    );
    $("notes-title").textContent = "석양을 따라 구름 바다를 지나세요";
    $("notes-intro").textContent =
      "보내 주신 영상을 바탕으로 다시 디자인했습니다. 크림 화이트 단엽기, 보라색 입체 구름 떼, 주황빛 석양, 그리고 꼬리에 바짝 붙는 롤 추적 카메라. 장면은 Web3D 실시간 렌더링이며 영상 배경이 아닙니다.";
    $("notes-details").innerHTML =
      "<div><dt>단엽기와 날개 끝 기류</dt><dd>낮게 단 타원형 주날개, 원형 날개 문장, 삼색 수직미익과 투명한 날개 끝 기류. 모델과 재질은 모두 로컬에서 생성합니다.</dd></div><div><dt>석양 하늘의 네 동작</dt><dd>추적, 가위, 선회, 급강하가 24초 연속 루프를 이룹니다. 자유 시점에서 드래그해 볼 수 있습니다.</dd></div><div><dt>원래 버전도 그대로</dt><dd>위의 「낮 공중전」을 누르면 두 비행기와 아드리아해의 맑은 장면으로 돌아갑니다.</dd></div>";
    $("notes-details").insertAdjacentHTML(
      "beforeend",
      "<div><dt>rumination · BAANDIT!</dt><dd>영상 속 원곡을 식별했으며, 기본으로 아티스트가 SoundCloud에 공개한 공식 플레이어로 온라인 재생합니다. 약 1분 56초이고 영화 《붉은 돼지》 사운드트랙이 아닙니다. 음악 버튼을 누르거나 P를 눌러 켜고 끄며, 비행을 멈추면 음악도 멈춥니다. 브라우저가 자동 재생을 막으면 플레이어의 재생 버튼을 눌러 주세요. 로컬 15.44초 영상 클립으로 전환할 수 있습니다. 엔진 소리는 M으로 따로 제어합니다.</dd></div>",
    );
    $("notes-disclaimer").textContent =
      "모델과 환경은 프로그램으로 생성했습니다. 원곡은 공식 플레이어로 스트리밍하고 예비 클립은 보내 주신 영상에서 가져왔으며, 원곡 전체 오디오를 다운로드하거나 재배포하지 않았습니다. 음악 권리는 원작자에게 있으니 공개 배포 전에 적용 라이선스를 확인해 주세요.";
    $("notes-details").insertAdjacentHTML(
      "beforeend",
      "<div><dt>직접 조종</dt><dd>WASD 또는 방향키를 짧게 또는 길게 누를 수 있습니다. 키를 누르면 부드럽게 안정 추적 시점으로 들어가 좌우 기울여 이동, 상하 피치 이동하며 손을 떼면 빠르게 안정됩니다. 범위는 좌우 20미터, 상하 12미터로 넓혔고 경계에 닿으면 알려줍니다. G 또는 「항로로 돌아가기」로 영화 항로를 복구합니다. 일시 정지, 컷·카메라 전환이나 다시 재생 때 키 입력은 해제됩니다. 영화 항로 주변의 보조 조종이며 무제한 자유 비행은 아닙니다.</dd></div>",
    );
    $("notes-shortcuts").textContent = "1–4";
    $("loading-copy").textContent = "한 줄기 빛이 구름 바다를 지나기를.";
    sunsetDock = bindSunsetControls(document, {
      togglePlayback,
      restart: () => $("restart").click(),
      previous: () => jumpToShot(adjacentChapterIndex(SHOTS, player.time, -1)),
      next: () => jumpToShot(adjacentChapterIndex(SHOTS, player.time, 1)),
      cycleCamera: () => {
        const modes = ["cinematic", "chase", "orbit"];
        setMode(modes[(modes.indexOf(mode) + 1) % modes.length]);
      },
      toggleMusic,
      selectMusicSource,
      setVolume: (value) => {
        void music.setVolume(value).then(syncDock);
        syncDock();
      },
    });
  }
  const setControls = (shown) => {
    document.body.classList.toggle("controls-open", shown);
    $("controls-toggle").setAttribute("aria-expanded", String(shown));
    $("controls-toggle").textContent = shown ? "컨트롤 접기" : "컨트롤 보이기";
  };
  $("controls-toggle").addEventListener("click", () =>
    setControls(!document.body.classList.contains("controls-open")),
  );
  for (const [index, shot] of SHOTS.entries()) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chapter";
    button.setAttribute("aria-label", `컷 ${index + 1}: ${shot.title}`);
    button.innerHTML = `<span class="chapter-number">${String(index + 1).padStart(2, "0")}</span><span class="chapter-title">${shot.title}<span class="chapter-english">${shot.subtitle}</span></span>`;
    button.addEventListener("click", () => jumpToShot(index));
    $("chapters").append(button);
  }
  $("play-toggle").addEventListener("click", togglePlayback);
  $("restart").addEventListener("click", () => {
    if (!sceneAvailable) return;
    seek(0);
    player.paused = false;
    syncPlayback();
    toast(isReference ? "다시 석양을 향해" : "아드리아해 상공으로 돌아가기");
  });
  $("timeline").addEventListener("input", (event) =>
    seek(Number(event.target.value)),
  );
  document
    .querySelectorAll("[data-mode]")
    .forEach((button) =>
      button.addEventListener("click", () => setMode(button.dataset.mode)),
    );
  $("sound-toggle").addEventListener("click", toggleSound);
  $("fullscreen-toggle").addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () =>
    $("fullscreen-toggle").setAttribute(
      "aria-label",
      document.fullscreenElement ? "전체 화면 나가기" : "전체 화면 진입",
    ),
  );
  $("quality-toggle").addEventListener("click", () => {
    quality = quality === "high" ? "low" : "high";
    applyQuality();
    toast(
      quality === "high"
        ? "고화질 · 더 섬세한 바다와 하늘"
        : "원활한 화질 · 렌더링 부하 낮추기",
    );
  });
  $("notes-open").addEventListener("click", () => {
    pilotInput?.clear();
    $("notes-dialog").showModal();
  });
  $("notes-close").addEventListener("click", () => $("notes-dialog").close());
  $("notes-dialog").addEventListener("click", (event) => {
    if (event.target === $("notes-dialog")) {
      const rect = event.target.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        event.target.close();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (
      !sceneAvailable ||
      event.isComposing || event.keyCode === 229 ||
      $("notes-dialog").open ||
      event.target.closest("input,textarea,select,[contenteditable]") ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    )
      return;
    // Native buttons and disclosures own Space/Enter.
    if (event.code === "Space" && !event.target.closest("button,a,summary")) {
      event.preventDefault();
      togglePlayback();
    }
    if (/^[1-6]$/.test(event.key)) jumpToShot(Number(event.key) - 1);
    if (event.key.toLowerCase() === "r") $("restart").click();
    if (event.key.toLowerCase() === "m") toggleSound();
    if (event.key.toLowerCase() === "p" && !event.repeat) void toggleMusic();
    if (event.key.toLowerCase() === "f") toggleFullscreen();
    if (event.key.toLowerCase() === "h") {
      if (isReference) {
        setControls(!document.body.classList.contains("controls-open"));
        return;
      }
      document.body.classList.toggle("ui-hidden");
      toast(
        document.body.classList.contains("ui-hidden")
          ? "H를 눌러 인터페이스 다시 보이기"
          : "인터페이스를 보입니다",
      );
    }
  });
  window.addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    animeRenderer.resize(innerWidth, innerHeight, quality);
  });
  document.addEventListener("visibilitychange", () => {
    clock.getDelta();
    audio.setPlaying(sceneAvailable && !player.paused && !document.hidden);
    syncMusicPlayback(!player.paused && !document.hidden);
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    sceneAvailable = false;
    player.paused = true;
    syncPlayback();
    cancelAnimationFrame(frameId);
    audio.setPlaying(false);
    syncMusicPlayback(false);
    $("error-message").hidden = false;
    $("error-message").textContent =
      "화면이 잠시 끊겼습니다. 페이지를 새로 고쳐 비행을 복구하거나 그래픽 카드를 쓰는 다른 탭을 닫고 다시 시도해 주세요.";
  });
  bindSceneLifecycle(window, {
    suspend() {
      cancelAnimationFrame(frameId);
      audio.setPlaying(false);
      syncMusicPlayback(false);
    },
    resume() {
      if (!sceneAvailable) return;
      clock.getDelta();
      audio.setPlaying(!player.paused && !document.hidden);
      syncMusicPlayback(!player.paused && !document.hidden);
      animate();
    },
    dispose() {
        sceneAvailable = false;
      cancelAnimationFrame(frameId);
      audio.dispose();
      void music?.dispose();
      sunsetDock?.dispose();
      pilotInput?.dispose();
      controls.dispose();
      world.dispose();
      referenceEffects?.dispose();
      animeRenderer.dispose();
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material)
          (Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((material) => materials.add(material));
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => {
        material.gradientMap?.dispose();
        material.dispose();
      });
      renderer.dispose();
    },
  });
}

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  renderer.setSize(innerWidth, innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1;
  world = profile.createWorld(scene, { quality });
  animeRenderer = createAnimeRenderer(renderer, scene, camera, {
    bloom: profile.bloom,
  });
  controls = new OrbitControls(camera, canvas);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.minDistance = 15;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.83;
  applyQuality();
  bindControls();
  syncPlayback();
  updateScene(0);
  animate();
} catch (error) {
  console.error("Flight scene initialization failed:", error);
  $("loading").classList.add("ready");
  $("error-message").hidden = false;
  $("error-message").textContent =
    "이 하늘에는 WebGL 2를 지원하는 브라우저가 필요합니다. 최신 Chrome, Edge 또는 Safari에서 하드웨어 가속을 켜고 페이지를 새로 고쳐 주세요.";
}
