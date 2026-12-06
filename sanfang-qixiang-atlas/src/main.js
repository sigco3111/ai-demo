import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createDistrict } from "./district.js";
import { loadPhotos, photoMarkup } from "./photos.js";
import { icon, courtyardArt } from "./icons.js";
import "./style.css";

const $ = (selector) => document.querySelector(selector);
const esc = (text = "") =>
  String(text).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

$("#app").innerHTML = `
  <header class="header">
    <a class="brand" href="./" aria-label="삼방칠항 홈"><span class="brand-seal">방<br>항</span><span class="brand-name">삼방칠항<small>SANFANG QIXIANG</small></span><span class="brand-divider"></span><span class="brand-sub">방곡 로밍<span>푸저우 · 중국</span></span></a>
    <nav class="main-nav" aria-label="안내 내비게이션"><button class="nav-item active" data-view="explore">${icon("compass")}파노라마 안내</button><button class="nav-item" data-view="routes">${icon("route")}로밍 경로</button><button class="nav-item" data-view="about">${icon("book")}방곡 소개</button></nav>
    <div class="header-actions"><span class="live-dot"></span><span class="header-caption">방곡 하나에 근대사 절반이 담겼다</span><button class="icon-button help-button" data-action="help" aria-label="사용 안내" title="사용 안내">${icon("info")}</button></div>
  </header>
  <main class="experience">
    <div id="map-stage" tabindex="0" role="application" aria-label="삼방칠항 3D 지도. 드래그로 회전, 휠로 확대/축소, 방향키로 평행 이동하며 명소 목록으로 장소를 선택할 수 있습니다."><div id="labels"></div></div>
    <div class="map-heading"><span class="overline">FUZHOU HERITAGE ATLAS</span><h1>방곡 사이에 저만의 세상이 있습니다.</h1><p>청석길을 따라 천 년 용성으로</p></div>
    <aside class="explorer" aria-label="명소 목록">
      <div class="explorer-heading"><div><span class="overline">EXPLORE THE NEIGHBORHOOD</span><h2>방곡 탐방<span class="title-dot">.</span></h2></div><span class="collection-count">삼방 · 칠항</span></div>
      <p class="explorer-intro">옛 가옥의 세월을 보고,<br>골목 사이의 푸저우를 만납니다.</p>
      <label class="search">${icon("search")}<input id="search" type="search" placeholder="명소, 골목 검색…" autocomplete="off" aria-label="명소, 골목 검색"/><kbd>/</kbd></label>
      <div class="filter-tabs" role="group" aria-label="명소 필터"><button class="filter active" data-filter="all" aria-pressed="true">전체</button><button class="filter" data-filter="residence" aria-pressed="false">명인 옛집</button><button class="filter" data-filter="heritage" aria-pressed="false">문화 유적</button><button class="filter" data-filter="street" aria-pressed="false">골목</button></div>
      <div class="list-heading"><span id="list-caption">둘러볼 만한 곳</span><span id="result-count">불러오는 중</span></div>
      <div id="place-list" class="place-list" aria-live="polite"></div>
      <div class="explorer-bottom">${icon("pin")}<span>명소를 눌러 방곡 이야기를 시작하세요</span></div>
    </aside>
    <section class="route-panel hidden" aria-label="로밍 경로"><button class="panel-close icon-button" data-action="close-routes" aria-label="경로 닫기">${icon("close")}</button><span class="overline">A WALK THROUGH TIME</span><h2>길 하나로 푸저우를 읽다.</h2><p>난허우제를 따라 옛집과 정원 사이를 거닐어 보세요.</p><div class="route-meta"><span>${icon("clock")}권장 1–2시간</span><span>${icon("route")}문화 랜드마크 5곳</span></div><ol id="route-stops"></ol><button class="primary-button" data-action="start-tour">${icon("play")}공중 로밍 시작</button><small>카메라가 각 정류장을 순서대로 방문하며, 언제든 일시 정지해 탐색할 수 있습니다</small></section>
    <div class="map-status"><span class="status-dot"></span><span id="view-state">3D 파노라마</span><span class="status-divider"></span><span id="scene-state">낮</span></div>
    <div class="view-toggle" role="group" aria-label="지도 시점"><button class="active" data-action="3d" aria-pressed="true">3D</button><button data-action="2d" aria-pressed="false">내려다보기</button></div>
    <div class="map-tools" aria-label="지도 도구"><button class="icon-button" data-action="zoom-in" aria-label="지도 확대" title="확대">${icon("plus")}</button><button class="icon-button" data-action="zoom-out" aria-label="지도 축소" title="축소">${icon("minus")}</button><span class="tool-separator"></span><button class="icon-button" data-action="home" aria-label="전체 보기 복귀" title="전체 보기 복귀">${icon("expand")}</button><button class="icon-button active" data-action="labels" aria-label="명소 라벨 표시" aria-pressed="true" title="명소 라벨">${icon("pin")}</button><button class="icon-button" data-action="theme" aria-label="야경으로 전환" title="낮/밤 전환">${icon("moon")}</button></div>
    <button class="compass" data-action="north" aria-label="지도 북쪽 맞춤" title="지도 북쪽 맞춤"><span>N</span><svg id="compass-needle" viewBox="0 0 40 40"><path d="m20 3 8 27-8-5-8 5Z" fill="#466b58"/><path d="m20 3 0 22-8 5Z" fill="#b3bfb4"/></svg></button>
    <section class="selection-card hidden" aria-live="polite"></section>
    <div class="map-legend"><span><i class="legend-point green"></i>명인 옛집</span><span><i class="legend-point clay"></i>문화 유적</span><span><i class="legend-line"></i>로밍 경로</span></div>
    <div class="tour-card"><span class="tour-icon">${icon("route")}</span><div><span class="tour-eyebrow">엄선 로밍</span><strong id="tour-title">방곡 따라 걷기 · 인문 여행</strong><span class="tour-description" id="tour-description">랜드마크 5곳, 용성의 백년 이야기를 잇다</span></div><button class="tour-start" data-action="start-tour" aria-label="로밍 시작">로밍 시작 ${icon("arrow")}</button><div class="tour-controls hidden"><button class="icon-button" data-action="pause-tour" aria-label="로밍 일시 정지">${icon("pause")}</button><button class="icon-button" data-action="next-stop" aria-label="다음 정류장">${icon("arrow")}</button><button class="icon-button" data-action="stop-tour" aria-label="로밍 종료">${icon("close")}</button></div></div>
    <div class="map-hints"><span>${icon("mouse")}휠 확대/축소</span><span>${icon("move")}드래그 회전 · 오른쪽 버튼 평행 이동</span><span>${icon("pin")}탭하여 이동</span></div>
    <div class="scale"><span id="scale-label">100 m</span><i id="scale-bar"></i></div>
    <button class="mobile-explore" data-action="toggle-explorer">${icon("search")}명소 탐색</button>
    <footer class="attribution"><span>푸저우 · 삼방칠항</span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a><a class="attribution-detail" href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener noreferrer">Overture · TopoExport</a><button data-action="sources">데이터 출처 ${icon("info")}</button></footer>
    <div class="loading"><span class="loading-seal">방곡</span><h2>한 도시의 방곡이 서서히 펼쳐집니다</h2><p id="loading-message">옛 도시 모형을 만드는 중…</p><span class="loading-bar"><i></i></span></div>
    <div class="toast" role="status"></div>
  </main>
  <dialog id="info-dialog"><button class="dialog-close icon-button" data-action="close-dialog" aria-label="닫기">${icon("close")}</button><div id="dialog-content"></div></dialog>
`;

let scene, camera, renderer, controls, district;
let points = [],
  markers = [],
  activePoint = null,
  flight = null,
  routeLine;
let activeFilter = "all",
  query = "",
  isNight = false,
  showLabels = true,
  isTopDown = false;
let tour = { active: false, paused: false, index: 0, elapsed: 0, stops: [] };
let sun,
  hemi,
  selectionRing,
  lastTime = 0,
  frameId,
  toastTimeout,
  inOverview = true;
const homeTarget = new THREE.Vector3(),
  homePosition = new THREE.Vector3();
const projected = new THREE.Vector3();
const stage = $("#map-stage");

function notify(message) {
  $(".toast").textContent = message;
  $(".toast").classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(
    () => $(".toast").classList.remove("visible"),
    3000,
  );
}

function categoryOf(p) {
  if (/제|항|방$/.test(p.name) && !/옛집|서옥|기념|희대|소황루/.test(p.name))
    return "street";
  if (/옛집|린쥐에민|빙신|옌푸/.test(p.name)) return "residence";
  return "heritage";
}
const categoryName = {
  residence: "명인 옛집",
  heritage: "문화 유적",
  street: "역사 골목",
};
const stories = [
  {
    match: /린쥐에민|빙신/,
    short: "아내에게 보내는 편지 한 통, 고향을 그리는 마음",
    body: "이 뜰은 린쥐에민과 빙신의 이야기를 이어 줍니다. 하얀 벽과 검은 기와 사이를 지나 『与妻书』를 읽고, 빙신이 글로 그린 어린 시절도 찾아보세요.",
    address: "양차오서로 17번지",
  },
  {
    match: /수사/,
    short: "물가의 정자, 백년의 연극 운율",
    body: "의금방의 수사희대는 맑은 연못, 나무 무대, 뜰이 어우러져 정취를 이룹니다. 정자 사이에서 옛 푸젠 가극의 긴 가락이 아련히 들리는 듯합니다.",
    address: "의금방 4번지",
  },
  {
    match: /옌푸/,
    short: "번역으로 깨우침을 전하다, 옛집을 찾아",
    body: "낭관항의 옌푸 옛집에는 이 계몽 사상가의 만년 삶의 흔적이 남아 있습니다. 전통 뜰 안에서 『천연론』이 연 사상의 울림을 다시 만나 보세요.",
    address: "낭관항 20번지",
  },
  {
    match: /소황루/,
    short: "깊은 골목에 숨은 정원, 맑은 바람이 누각에 든다",
    body: "황항의 소황루는 푸젠 전통 정원 저택의 대표 가운데 하나입니다. 누각, 화팅, 정원이 깊은 골목에서 고요한 정원 생활의 시간을 펼쳐 보입니다.",
    address: "황항 36번지",
  },
  {
    match: /린쩌쉬/,
    short: "바다는 모든 강을 받아들이니, 포용이 곧 큼이다",
    body: "사당, 비갤러리에서 전시실까지, 린쩌쉬 기념관에서 한 민족 영웅의 생애를 돌아봅니다. 푸젠 근대 인문 역사를 이해하는 중요한 한 걸음이기도 합니다.",
    address: "오문로 16번지",
  },
  {
    match: /이매/,
    short: "매화 그림자와 책 향기, 옛집의 모임",
    body: "낭관항의 이매서옥은 전통 격식을 보존한 옛 민가입니다. 뜰의 세부와 전시가 방곡의 일상생활에 만질 수 있는 윤곽을 줍니다.",
    address: "낭관항 25번지",
  },
  {
    match: /난허우제/,
    short: "난허우제 하나에 천 년의 삶의 기운",
    body: "난허우제는 거리를 남북으로 가로질러 서쪽의 세 방과 동쪽의 일곱 항을 잇습니다. 길을 따라 천천히 걸으며 오래된 상호, 화등, 푸저우의 일상을 찾아보세요.",
    address: "삼방칠항 남북 중심축",
  },
];
function enrich(p, index) {
  const story = stories.find((s) => s.match.test(p.name));
  return {
    ...p,
    index,
    category: categoryOf(p),
    short: story?.short || p.tagline || "문을 열면 옛 시간을 만난다",
    description:
      p.description ||
      story?.body ||
      `${p.name}은(는) 삼방칠항 역사 거리의 일부입니다. 청석길을 따라 옛 가옥, 뜰, 담장을 자세히 보고 푸저우 전통 골목의 생활 정취를 느껴 보세요.`,
    address: p.address || story?.address || "푸저우 · 삼방칠항 역사문화 거리",
  };
}

function filteredPoints() {
  return points.filter(
    (p) =>
      (activeFilter === "all" || p.category === activeFilter) &&
      `${p.name}${p.address}${p.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
}

function renderList() {
  const visible = filteredPoints();
  $("#result-count").textContent = `${visible.length}곳 명소`;
  $("#list-caption").textContent = query
    ? "검색 결과"
    : activeFilter === "all"
      ? "둘러볼 만한 곳"
      : categoryName[activeFilter];
  $("#place-list").innerHTML = visible.length
    ? visible
        .map(
          (p) =>
            `<button class="place-card ${activePoint?.id === p.id ? "selected" : ""}" data-place="${esc(p.id)}" aria-label="${esc(p.name)}(으)로 이동"><span class="place-art">${courtyardArt(p.index)}</span><span class="place-copy"><strong>${esc(p.name)}</strong><span>${esc(p.short)}</span><small><i class="tiny-dot ${p.category}"></i>${categoryName[p.category]}</small></span>${icon("chevron")}</button>`,
        )
        .join("")
    : `<div class="empty-state">${icon("search")}<strong>아직 이 장소를 찾지 못했습니다</strong><p>“옌푸”“황항” 또는 “난허우제”를 입력해 보세요</p><button data-action="clear-search">필터 지우기</button></div>`;
  const ids = new Set(visible.map((p) => p.id));
  markers.forEach((m) => {
    m.filtered = !ids.has(m.point.id);
  });
}

function ease(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function flyTo(target, position, duration = 1500) {
  flight = {
    fromTarget: controls.target.clone(),
    fromPosition: camera.position.clone(),
    target: target.clone(),
    position: position.clone(),
    start: performance.now(),
    duration: reducedMotion ? 1 : duration,
  };
}

function selectPlace(id, fromTour = false) {
  const p = points.find((p) => p.id === id);
  if (!p || !district) return;
  if (!fromTour && tour.active) stopTour(false);
  activePoint = p;
  inOverview = false;
  const target = new THREE.Vector3(p.x, p.id === "heart-tree" ? 12 : 8, p.z);
  const offset = isTopDown
    ? new THREE.Vector3(0, 330, 0.1)
    : p.id === "heart-tree" ? new THREE.Vector3(16, 17, 52) : new THREE.Vector3(155, 205, 215);
  flyTo(target, target.clone().add(offset));
  selectionRing.visible = true;
  selectionRing.scale.setScalar(p.id === "heart-tree" ? 0.2 : 1);
  selectionRing.position.set(p.x, 2.6, p.z);
  markers.forEach((m) =>
    m.element.classList.toggle("selected", m.point.id === id),
  );
  $(".selection-card").innerHTML =
    `<button class="selection-close icon-button" data-action="close-selection" aria-label="명소 상세 닫기">${icon("close")}</button><span class="overline">${categoryName[p.category]} <i>／</i> SANFANG QIXIANG</span><h2>${esc(p.name)}</h2>${photoMarkup(p.id)}<p>${esc(p.description)}</p><span class="place-address">${icon("pin")}${esc(p.address)}${p.coordinateAccuracy === "approximate" ? '<span class="approximate-label" title="공개 주소를 해당 구간에 맞춘 도식으로, 입구 실측 좌표가 아닙니다">위치 도식</span>' : ""}</span><div class="selection-footer"><span>${icon("eye")}이곳을 탐색 중</span><button data-action="home">전체 보기로 돌아가기 ${icon("arrow")}</button></div>`;
  $(".selection-card").classList.remove("hidden");
  if (window.innerWidth <= 720) $(".explorer").classList.remove("mobile-open");
  $("#view-state").textContent = "명소 가까이 보기";
  renderList();
}

function clearSelection() {
  activePoint = null;
  if (selectionRing) selectionRing.visible = false;
  $(".selection-card").classList.add("hidden");
  markers.forEach((m) => m.element.classList.remove("selected"));
  renderList();
}

function restoreOverview() {
  if (!controls) return;
  stopTour(false);
  clearSelection();
  inOverview = true;
  fitOverview();
  flyTo(
    homeTarget,
    isTopDown
      ? homeTarget
          .clone()
          .add(
            new THREE.Vector3(
              0,
              homePosition.distanceTo(homeTarget) * 0.83,
              0.1,
            ),
          )
      : homePosition,
  );
  $("#view-state").textContent = isTopDown ? "전경 내려다보기" : "3D 파노라마";
}

function prepareTour() {
  const stopPatterns = [/린쥐에민|빙신/, /옌푸/, /수사/, /소황루/, /린쩌쉬/];
  tour.stops = stopPatterns
    .map((pattern) => points.find((p) => pattern.test(p.name)))
    .filter(Boolean);
  if (tour.stops.length < 2)
    tour.stops = points.filter((p) => p.category !== "street").slice(0, 5);
  $("#route-stops").innerHTML = tour.stops
    .map(
      (p, i) =>
        `<li><button data-place="${esc(p.id)}"><span class="stop-number">${i + 1}</span><span><strong>${esc(p.name)}</strong><small>${esc(p.short)}</small></span>${icon("arrow")}</button></li>`,
    )
    .join("");
  const vertices = [];
  // The dashed line connects stops as a sightseeing sequence, not a walking navigation route.
  tour.stops.forEach((p) => vertices.push(new THREE.Vector3(p.x, 30, p.z)));
  const curve = new THREE.CatmullRomCurve3(vertices, false, "centripetal");
  routeLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(curve.getPoints(160)),
    new THREE.LineDashedMaterial({
      color: 0xb08a50,
      dashSize: 7,
      gapSize: 4,
      transparent: true,
      opacity: 0.85,
      depthTest: false,
    }),
  );
  routeLine.computeLineDistances();
  routeLine.visible = false;
  routeLine.renderOrder = 2;
  scene.add(routeLine);
}

function startTour() {
  if (!tour.stops.length) return;
  tour.active = true;
  tour.paused = false;
  tour.index = 0;
  tour.elapsed = 0;
  $(".tour-start").classList.add("hidden");
  $(".tour-controls").classList.remove("hidden");
  $(".route-panel").classList.add("hidden");
  $('[data-action="pause-tour"]').innerHTML = icon("pause");
  $('[data-action="pause-tour"]').setAttribute("aria-label", "로밍 일시 정지");
  routeLine.visible = true;
  visitStop();
}
function visitStop() {
  const p = tour.stops[tour.index];
  selectPlace(p.id, true);
  $("#tour-title").textContent =
    `${String(tour.index + 1).padStart(2, "0")} / ${tour.stops.length} · ${p.name}`;
  $("#tour-description").textContent = tour.paused
    ? "일시 정지됨 · 이 정류장을 자유롭게 탐색하세요"
    : "공중 로밍 중 · 정류장마다 10초 체류";
  tour.elapsed = 0;
}
function nextStop() {
  if (!tour.active) return;
  if (tour.index + 1 >= tour.stops.length) {
    stopTour(false);
    notify("이 방곡 여행은 끝났습니다. 자유롭게 계속 탐색하세요");
    return;
  }
  tour.index++;
  visitStop();
}
function stopTour(resetView = false) {
  tour.active = false;
  tour.paused = false;
  $(".tour-start").classList.remove("hidden");
  $(".tour-controls").classList.add("hidden");
  $("#tour-title").textContent = "방곡 따라 걷기 · 인문 여행";
  $("#tour-description").textContent = "랜드마크 5곳, 용성의 백년 이야기를 잇다";
  if (routeLine) routeLine.visible = false;
  if (resetView) restoreOverview();
}

function setView(topDown) {
  if (!camera) return;
  isTopDown = topDown;
  $('[data-action="2d"]').classList.toggle("active", topDown);
  $('[data-action="3d"]').classList.toggle("active", !topDown);
  $('[data-action="2d"]').setAttribute("aria-pressed", String(topDown));
  $('[data-action="3d"]').setAttribute("aria-pressed", String(!topDown));
  const distance = camera.position.distanceTo(controls.target);
  const offset = topDown
    ? new THREE.Vector3(0, distance, 0.1)
    : new THREE.Vector3(0.48, 0.68, 0.7).normalize().multiplyScalar(distance);
  flyTo(controls.target, controls.target.clone().add(offset));
  $("#view-state").textContent = topDown
    ? "전경 내려다보기"
    : activePoint
      ? "명소 가까이 보기"
      : "3D 파노라마";
}
function toggleTheme() {
  if (!renderer) return;
  isNight = !isNight;
  document.documentElement.classList.toggle("night", isNight);
  scene.fog.color.set(isNight ? "#243a3c" : "#e7eeeb");
  hemi.color.set(isNight ? "#93b9d2" : "#f1f7f4");
  hemi.intensity = isNight ? 1.25 : 1.8;
  sun.color.set(isNight ? "#b4d6ef" : "#fff4dc");
  sun.intensity = isNight ? 0.85 : 2.5;
  renderer.toneMappingExposure = isNight ? 0.85 : 1.0;
  district.group.traverse((obj) => {
    if (obj.isMesh && obj.material?.emissive && obj.userData?.nightGlow) {
      obj.material.emissiveIntensity = isNight ? 1.5 : 0.1;
    }
  });
  $("#scene-state").textContent = isNight ? "달밤" : "낮";
  const button = $('[data-action="theme"]');
  button.innerHTML = icon(isNight ? "sun" : "moon");
  button.setAttribute("aria-label", isNight ? "낮 장면으로 전환" : "야경으로 전환");
}

function openDialog(kind) {
  const content = {
    help: `<span class="overline">YOUR GUIDE TO EXPLORING</span><h2>자유로운 로밍, 여기서 시작</h2><div class="help-grid"><span>${icon("mouse")}<strong>휠 확대/축소</strong><p>마우스 휠을 굴려 세부를 가까이 보거나 전경을 내려다보세요.</p></span><span>${icon("move")}<strong>드래그 탐색</strong><p>왼쪽 드래그로 회전, 오른쪽 드래그로 평행 이동. 터치 화면은 한 손가락 회전, 두 손가락 확대/축소.</p></span><span>${icon("pin")}<strong>탭하여 이동</strong><p>지도 마커나 명소 목록을 누르면 카메라가 목적지로 자동 이동합니다.</p></span><span>${icon("route")}<strong>공중 로밍</strong><p>엄선 랜드마크를 순서대로 둘러보며, 언제든 일시 정지, 다음 정류장 이동 또는 종료할 수 있습니다.</p></span></div><p class="dialog-note">키보드: 방향키 평행 이동, + / − 확대/축소, Home 전체 보기 복귀, / 검색, Esc 팝업 닫기.</p>`,
    about: `<span class="overline">A CITY'S MEMORY, IN ITS LANES</span><h2>삼방칠항, 천 년 푸저우의 축소판.</h2><div class="about-art">${courtyardArt(2)}<span>하얀 벽과 검은 기와<br>반얀 그늘 깊은 골목</span></div><p>난허우제를 축으로 서쪽에는 의금방, 문유방, 광록방이, 동쪽에는 양차오항, 낭관항, 타항, 황항, 안민항, 궁항, 지비항이 있습니다. 방과 항이 이어지고 옛 가옥과 정원이 마주 봅니다.</p><p>이곳에는 푸저우 전통 리방 거리의 역사적 결들이 남아 있으며, 린쩌쉬, 옌푸, 린쥐에민, 빙신 등의 이야기와도 깊이 이어져 있습니다.</p><div class="about-facts"><span><strong>3</strong>개 역사 방</span><span><strong>7</strong>개 옛 골목</span><span><strong>1</strong>개 난허우제</span></div><p class="dialog-note">이 페이지는 인터랙티브 문화 안내입니다. 건물은 스타일화해 복원했으며, 구체적인 개방 시간과 관람 안내는 현장 공지를 기준으로 하세요.</p>`,
    sources: `<span class="overline">MAP & REFERENCE</span><h2>근거 있는 방곡</h2><p>도로와 기존 건물 평면 윤곽은 OpenStreetMap에서 가져왔고, TopoExport로내보낸 Overture Buildings 2026 건물 윤곽 216개를 보충했습니다. 거리의 역사적 구조는 UNESCO와 공개 문헌을 참고했습니다. 건물 높이, 지붕, 식생은 예술적 표현이며, 근사 명소 좌표는 상세 정보에 “위치 도식”으로 표시했습니다.</p><ul class="source-links"><li><a href="https://www.openstreetmap.org/#map=17/26.085/119.2916" target="_blank" rel="noopener noreferrer">OpenStreetMap · 삼방칠항 지역 ${icon("arrow")}</a></li><li><a href="https://whc.unesco.org/en/tentativelists/5808/" target="_blank" rel="noopener noreferrer">UNESCO · 삼방칠항 역사 구조 ${icon("arrow")}</a></li><li><a href="${import.meta.env.BASE_URL}sources.md" target="_blank" rel="noopener noreferrer">이 프로젝트의 데이터와 모델링 설명 보기 ${icon("arrow")}</a></li></ul><p class="dialog-note">지도 데이터 © OpenStreetMap 기여자, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">ODbL 라이선스</a>. 건물 보충 데이터는 Overture Maps Foundation이 제공하며 TopoExport로내보냈고 ODbL을 따릅니다. 모델은 스타일화 표현이고 상세 사진은 실사입니다. 점선은 관람 순서를 나타낼 뿐 보행 경로가 아닙니다.</p>`,
  };
  $("#dialog-content").innerHTML = content[kind] || content.help;
  if (!$("#info-dialog").open) $("#info-dialog").showModal();
}

function fitOverview() {
  if (!district) return;
  const b = district.bounds;
  homeTarget.set((b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2);
  const direction = new THREE.Vector3(0.43, 0.72, 0.74).normalize();
  const testCamera = new THREE.PerspectiveCamera(
    camera.fov,
    camera.aspect,
    1,
    10000,
  );
  const size = Math.max(b.maxX - b.minX, b.maxZ - b.minZ);
  let lo = size * 0.8,
    hi = size * 6;
  const corner = new THREE.Vector3();
  for (let step = 0; step < 22; step++) {
    const distance = (lo + hi) / 2;
    testCamera.position.copy(homeTarget).addScaledVector(direction, distance);
    testCamera.lookAt(homeTarget);
    testCamera.updateMatrixWorld();
    let fits = true;
    for (const x of [b.minX, b.maxX])
      for (const z of [b.minZ, b.maxZ])
        for (const y of [-12, 30]) {
          corner.set(x, y, z).project(testCamera);
          if (Math.abs(corner.x) > 0.89 || corner.y < -0.7 || corner.y > 0.77)
            fits = false;
        }
    if (fits) hi = distance;
    else lo = distance;
  }
  homePosition.copy(homeTarget).addScaledVector(direction, hi);
  controls.maxDistance = Math.max(2400, hi * 1.6);
  camera.far = Math.max(6000, hi * 3);
  camera.updateProjectionMatrix();
}

function resize() {
  if (!renderer) return;
  camera.aspect = stage.clientWidth / stage.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  fitOverview();
  if (district && inOverview) {
    flight = null;
    camera.position.copy(
      isTopDown
        ? homeTarget
            .clone()
            .add(
              new THREE.Vector3(
                0,
                homePosition.distanceTo(homeTarget) * 0.83,
                0.1,
              ),
            )
        : homePosition,
    );
    controls.target.copy(homeTarget);
  }
}

function addMarkers() {
  points.forEach((p) => {
    const element = document.createElement("button");
    element.className = `map-marker ${p.category}`;
    element.dataset.place = p.id;
    element.setAttribute("aria-label", `지도 명소: ${p.name}`);
    element.innerHTML = `<span class="marker-bubble">${icon(p.category === "residence" ? "home" : p.category === "street" ? "route" : "building")}<span>${esc(p.name)}</span></span><span class="marker-stem"></span><span class="marker-foot"></span>`;
    $("#labels").append(element);
    markers.push({
      point: p,
      element,
      position: new THREE.Vector3(p.x, 24, p.z),
      filtered: false,
    });
  });
}

function renderMarkers() {
  const w = stage.clientWidth,
    h = stage.clientHeight;
  const boxes = [];
  const ordered = [...markers].sort(
    (a, b) =>
      (b.point.id === activePoint?.id ? 1 : 0) -
        (a.point.id === activePoint?.id ? 1 : 0) ||
      (a.point.category === "street") - (b.point.category === "street"),
  );
  for (const marker of ordered) {
    projected.copy(marker.position).project(camera);
    const x = (projected.x * 0.5 + 0.5) * w,
      y = (-projected.y * 0.5 + 0.5) * h;
    const width = Math.min(marker.point.name.length * 13 + 44, 214);
    const box = {
      left: x - width / 2,
      right: x + width / 2,
      top: y - 57,
      bottom: y + 8,
    };
    const overlap = boxes.some(
      (b) =>
        b.left < box.right &&
        b.right > box.left &&
        b.top < box.bottom &&
        b.bottom > box.top,
    );
    const hide =
      !showLabels ||
      (marker.filtered && marker.point.id !== activePoint?.id) ||
      projected.z > 1 ||
      projected.z < -1 ||
      x < 20 ||
      x > w - 20 ||
      y < 72 ||
      y > h - 90 ||
      (overlap && marker.point.id !== activePoint?.id);
    marker.element.hidden = hide;
    if (!hide) {
      boxes.push(box);
      marker.element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
      marker.element.style.zIndex = marker.point.id === activePoint?.id ? 4 : 2;
    }
  }
  const angle = Math.atan2(
    camera.position.x - controls.target.x,
    camera.position.z - controls.target.z,
  );
  $("#compass-needle").style.transform = `rotate(${-angle}rad)`;
  const distance = camera.position.distanceTo(controls.target);
  const metersPerPixel =
    (2 * distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;
  const meters =
    metersPerPixel * 60 > 100 ? 100 : metersPerPixel * 60 > 50 ? 50 : 20;
  $("#scale-label").textContent = `${meters} m`;
  $("#scale-bar").style.width = `${meters / metersPerPixel}px`;
}

function animate(time) {
  frameId = requestAnimationFrame(animate);
  const delta = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;
  if (flight) {
    const t = Math.min(1, (time - flight.start) / flight.duration);
    camera.position.lerpVectors(flight.fromPosition, flight.position, ease(t));
    controls.target.lerpVectors(flight.fromTarget, flight.target, ease(t));
    if (t >= 1) flight = null;
  }
  controls.update();
  if (selectionRing.visible && !reducedMotion) {
    const scale = 1 + Math.sin(time / 550) * 0.06;
    selectionRing.scale.setScalar(scale * (activePoint?.id === "heart-tree" ? 0.2 : 1));
  }
  if (tour.active && !tour.paused && !document.hidden) {
    tour.elapsed += delta;
    if (tour.elapsed >= 10) nextStop();
  }
  renderMarkers();
  renderer.render(scene, camera);
}

async function init() {
  try {
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#e7eeeb", 1800, 4400);
    camera = new THREE.PerspectiveCamera(
      38,
      stage.clientWidth / stage.clientHeight,
      1,
      6000,
    );
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      logarithmicDepthBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(stage.clientWidth, stage.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.domElement.setAttribute("aria-hidden", "true");
    stage.prepend(renderer.domElement);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.minDistance = 100;
    controls.maxDistance = 2200;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.minPolarAngle = 0.001;
    controls.zoomSpeed = 0.8;
    controls.rotateSpeed = 0.65;
    controls.screenSpacePanning = false;
    controls.addEventListener("start", () => {
      flight = null;
      inOverview = false;
      if (tour.active && !tour.paused) {
        tour.paused = true;
        $("#tour-description").textContent = "일시 정지됨 · 이 정류장을 자유롭게 탐색하세요";
        $('[data-action="pause-tour"]').innerHTML = icon("play");
        $('[data-action="pause-tour"]').setAttribute("aria-label", "로밍 계속");
      }
    });
    hemi = new THREE.HemisphereLight("#f1f7f4", "#a5aea0", 1.8);
    scene.add(hemi);
    sun = new THREE.DirectionalLight("#fff4dc", 2.5);
    sun.position.set(-350, 760, 450);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, {
      left: -650,
      right: 650,
      top: 650,
      bottom: -650,
      near: 1,
      far: 2000,
    });
    sun.shadow.bias = -0.00035;
    sun.shadow.normalBias = 0.7;
    sun.shadow.radius = 3;
    scene.add(sun);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10000, 10000),
      new THREE.ShadowMaterial({ color: "#6c8376", opacity: 0.13 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -15;
    ground.receiveShadow = true;
    scene.add(ground);
    district = await createDistrict({
      scene,
      onProgress: (message) => {
        $("#loading-message").textContent =
          typeof message === "string" ? message : "방곡과 뜰을 펼치는 중…";
      },
    });
    await loadPhotos();
    const preferred = [
      /하트 트리/,
      /린쥐에민|빙신/,
      /옌푸/,
      /수사/,
      /소황루/,
      /린쩌쉬/,
      /이매/,
      /난허우제/,
    ];
    points = district.points.map(enrich).sort((a, b) => {
      const ai = preferred.findIndex((re) => re.test(a.name)),
        bi = preferred.findIndex((re) => re.test(b.name));
      return (ai < 0 ? 100 + a.index : ai) - (bi < 0 ? 100 + b.index : bi);
    });
    fitOverview();
    camera.position.copy(homePosition);
    controls.target.copy(homeTarget);
    controls.update();
    selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(22, 25, 64),
      new THREE.MeshBasicMaterial({
        color: "#72986d",
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthTest: false,
      }),
    );
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.visible = false;
    selectionRing.renderOrder = 1;
    scene.add(selectionRing);
    addMarkers();
    renderList();
    prepareTour();
    $(".loading").classList.add("loaded");
    setTimeout(() => $(".loading").remove(), 800);
    lastTime = performance.now();
    animate(lastTime);
    new ResizeObserver(resize).observe(stage);
    renderer.domElement.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      cancelAnimationFrame(frameId);
      notify("그래픽 표시가 중단되었습니다. 페이지를 새로고침해 다시 불러오세요");
    });
  } catch (error) {
    console.error(error);
    $(".loading").innerHTML =
      `<span class="loading-seal">방곡</span><h2>모형이 아직 펼쳐지지 않았습니다</h2><p>지도 데이터나 그래픽 환경을 불러오지 못했습니다. 페이지를 새로고침하세요.</p><button class="primary-button" data-action="reload">새로고침</button><small>${esc(error.message)}</small>`;
  }
}

document.addEventListener("click", (event) => {
  const placeButton = event.target.closest("[data-place]");
  if (placeButton) return selectPlace(placeButton.dataset.place);
  const filter = event.target.closest("[data-filter]");
  if (filter) {
    activeFilter = filter.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((el) => {
      el.classList.toggle("active", el === filter);
      el.setAttribute("aria-pressed", String(el === filter));
    });
    return renderList();
  }
  const view = event.target.closest("[data-view]");
  if (view) {
    if (view.dataset.view === "about") return openDialog("about");
    document
      .querySelectorAll("[data-view]")
      .forEach((el) => el.classList.toggle("active", el === view));
    $(".route-panel").classList.toggle(
      "hidden",
      view.dataset.view !== "routes",
    );
    if (routeLine)
      routeLine.visible = view.dataset.view === "routes" || tour.active;
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  const actions = {
    "zoom-in": () => zoom(0.78),
    "zoom-out": () => zoom(1.28),
    home: restoreOverview,
    "3d": () => setView(false),
    "2d": () => setView(true),
    theme: toggleTheme,
    labels: () => {
      showLabels = !showLabels;
      const el = $('[data-action="labels"]');
      el.classList.toggle("active", showLabels);
      el.setAttribute("aria-pressed", String(showLabels));
    },
    north: () => {
      if (!camera) return;
      const distance = camera.position.distanceTo(controls.target);
      const elevation = isTopDown ? 0.001 : 0.68;
      flyTo(
        controls.target,
        controls.target
          .clone()
          .add(
            new THREE.Vector3(
              0,
              Math.cos(elevation),
              Math.sin(elevation),
            ).multiplyScalar(distance),
          ),
      );
    },
    help: () => openDialog("help"),
    sources: () => openDialog("sources"),
    "close-dialog": () => $("#info-dialog").close(),
    "close-selection": clearSelection,
    "start-tour": startTour,
    "stop-tour": () => stopTour(true),
    "next-stop": nextStop,
    "pause-tour": () => {
      tour.paused = !tour.paused;
      if (tour.paused) flight = null;
      else selectPlace(tour.stops[tour.index].id, true);
      const b = $('[data-action="pause-tour"]');
      b.innerHTML = icon(tour.paused ? "play" : "pause");
      b.setAttribute("aria-label", tour.paused ? "로밍 계속" : "로밍 일시 정지");
      $("#tour-description").textContent = tour.paused
        ? "일시 정지됨 · 이 정류장을 자유롭게 탐색하세요"
        : "공중 로밍 중 · 정류장마다 10초 체류";
    },
    "close-routes": () => {
      $(".route-panel").classList.add("hidden");
      document
        .querySelectorAll("[data-view]")
        .forEach((el) =>
          el.classList.toggle("active", el.dataset.view === "explore"),
        );
      if (routeLine) routeLine.visible = tour.active;
    },
    "clear-search": () => {
      query = "";
      activeFilter = "all";
      $("#search").value = "";
      document.querySelectorAll("[data-filter]").forEach((el) => {
        el.classList.toggle("active", el.dataset.filter === "all");
        el.setAttribute("aria-pressed", String(el.dataset.filter === "all"));
      });
      renderList();
    },
    "toggle-explorer": () => $(".explorer").classList.toggle("mobile-open"),
    reload: () => location.reload(),
  };
  actions[action]?.();
});

function zoom(factor) {
  if (!camera) return;
  inOverview = false;
  const offset = camera.position.clone().sub(controls.target);
  const distance = THREE.MathUtils.clamp(
    offset.length() * factor,
    controls.minDistance,
    controls.maxDistance,
  );
  flyTo(
    controls.target,
    controls.target.clone().add(offset.setLength(distance)),
    350,
  );
}

$("#search").addEventListener("input", (event) => {
  query = event.target.value.trim();
  renderList();
});
$("#info-dialog").addEventListener("click", (event) => {
  if (event.target === $("#info-dialog")) $("#info-dialog").close();
});
document.addEventListener("keydown", (event) => {
  if (event.target.matches("input,textarea") || $("#info-dialog").open) return;
  if (event.key === "/") {
    event.preventDefault();
    $(".explorer").classList.add("mobile-open");
    $("#search").focus();
  }
  if (event.key === "Escape") {
    clearSelection();
    $(".explorer").classList.remove("mobile-open");
  }
});
stage.addEventListener("keydown", (event) => {
  if (!camera) return;
  if (
    [
      "+",
      "=",
      "-",
      "Home",
      "ArrowLeft",
      "ArrowRight",
      "ArrowUp",
      "ArrowDown",
    ].includes(event.key)
  )
    event.preventDefault();
  if (event.key === "+" || event.key === "=") zoom(0.8);
  if (event.key === "-") zoom(1.25);
  if (event.key === "Home") restoreOverview();
  const directions = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  if (directions[event.key]) {
    inOverview = false;
    const d = directions[event.key],
      offset = new THREE.Vector3(d[0] * 25, 0, d[1] * 25);
    flyTo(
      controls.target.clone().add(offset),
      camera.position.clone().add(offset),
      180,
    );
  }
});
init();
