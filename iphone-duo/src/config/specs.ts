/**
 * iPhone Duo (Model A3721 - China Mainland official specs & Apple Developer Dimensional Drawings)
 * Scale convention: 1 Three.js world unit = 10 mm (1 cm).
 */
export const MM = 0.1;

export type FinishId = 'night-sky' | 'star-white';
export type StorageId = '256GB' | '512GB' | '1TB' | '2TB';
export type LightingPresetId = 'soft-studio' | 'dark-monolith' | 'raking-key';
export type ScreenModeId = 'lock' | 'home' | 'camera';
export type WallpaperId = 'dusk-dunes' | 'dawn-dunes' | 'archway' | 'titanium-aurora' | 'custom';
export type EvidenceLevel = '공식 확인' | '사진 확인' | '도식 근사';

export interface FinishSpec {
  id: FinishId;
  nameZh: string;
  nameEn: string;
  swatchHex: string;
  swatchEdgeHex: string;
  frameColor: number;
  hingeSpineColor: number;
  backGlassColor: number;
  plateauColor: number;
  logoColor: number;
  logoMetalness: number;
  logoRoughness: number;
  cameraRingColor: number;
  antennaColor: number;
  buttonColor: number;
  innerTrimColor: number;
  summaryNote: string;
}

export const FINISH_SPECS: Record<FinishId, FinishSpec> = {
  'night-sky': {
    id: 'night-sky',
    nameZh: '나이트 컬러',
    nameEn: 'Night Sky',
    swatchHex: '#253242',
    swatchEdgeHex: '#152030',
    frameColor: 0x263547,        // Mirror-polished deep blue-slate Grade 5 Titanium
    hingeSpineColor: 0x354457,   // Bead-blasted satin 3D-printed Titanium contrast
    backGlassColor: 0x2a3748,    // Matte Ceramic Shield slate-navy glass
    plateauColor: 0x243141,      // Contoured frosted-satin plateau
    logoColor: 0x131b26,         // Subtle deep glossy Apple mark
    logoMetalness: 0.45,
    logoRoughness: 0.14,
    cameraRingColor: 0x29394d,   // Dark polished titanium lens bezel
    antennaColor: 0x3c4b5d,      // Ceramic-fiber antenna insert
    buttonColor: 0x28384c,
    innerTrimColor: 0x11151b,
    summaryNote: '딥 블루 폴리시 5등급 티타늄 프레임 · 마이크로 비드 블라스트 힌지 커버 · 매트 세라믹 실드 백 패널'
  },
  'star-white': {
    id: 'star-white',
    nameZh: '스타라이트 화이트',
    nameEn: 'Star White',
    swatchHex: '#EAE7E0',
    swatchEdgeHex: '#C5C0B6',
    frameColor: 0xd9d5cc,        // Mirror-polished warm silver-champagne Grade 5 Titanium
    hingeSpineColor: 0xc9c4ba,   // Bead-blasted matte warm titanium spine
    backGlassColor: 0xf1efe9,    // Porcelain warm-white Ceramic Shield back glass
    plateauColor: 0xebe8e1,      // Smooth warm-white sculpted camera plateau
    logoColor: 0xdcd9d1,         // Soft translucent-silver Apple mark
    logoMetalness: 0.35,
    logoRoughness: 0.16,
    cameraRingColor: 0xd6d2c9,   // Mirror-polished silver titanium camera bezel
    antennaColor: 0xcbc7be,      // Subtle warm ceramic-fiber antenna insert
    buttonColor: 0xd8d4cb,
    innerTrimColor: 0x15171a,
    summaryNote: '라이트 실버 폴리시 5등급 티타늄 프레임 · 마이크로 비드 블라스트 힌지 커버 · 웜 화이트 세라믹 실드 백 패널'
  }
};

export const STORAGE_OPTIONS: StorageId[] = ['256GB', '512GB', '1TB', '2TB'];

/**
 * Dimensions directly sourced from Apple official CN tech specs &
 * Apple Developer Dimensional Drawings (iphone-duo.pdf, 2026-09-09).
 */
export const DIMS = {
  // Overall physical dimensions (mm)
  unfoldedWidth: 164.60,
  unfoldedHeight: 117.80,
  unfoldedBodyDepth: 5.20,     // Official Apple marketing thickness (body)
  cadHalfDepth: 5.48,          // CAD drawing half depth incl. inner trim rim
  closedWidth: 84.10,
  closedHeight: 117.80,
  closedDepth: 11.30,
  weightGrams: 254,

  // Derived half geometry (mm)
  // Unfolded: left half spans [-82.30, -0.55], right half spans [+0.55, +82.30]
  halfOuterEdge: 82.30,
  hingeHalfSeam: 0.55,         // Tight visual seam when flat (180°)
  halfWidth: 81.75,            // 82.30 - 0.55
  halfThickness: 5.20,
  innerTrimLip: 0.28,          // Raised protective inner display trim (5.20 + 0.28 = 5.48 mm)
  closedHalfGap: 0.34,         // Cushion gap between trims when closed (2*5.48 + 0.34 = 11.30 mm)

  // Corner radii (mm) - Detail A & Detail AY
  outerCornerRadius: 16.50,    // G2 continuous squircle outer corner
  hingeCornerRadius: 2.40,     // Tight hinge-side corner (Detail AY)
  frameEdgeBevel: 1.35,        // Rounded polished titanium rail profile (Detail B)

  // Outer 5.4-inch Display (Sheet 1)
  outerDisplayW: 77.17,
  outerDisplayH: 112.28,
  outerGlassW: 79.93,
  outerGlassH: 115.04,
  outerBezelOuter: 2.71,       // Outer/top/bottom housing exterior to active area
  outerBezelHinge: 4.13,       // Hinge exterior to active area (closed width 84.10 -> 2.33 from half seam)
  outerCamFromOuterEdge: 10.71,// 84.10 - 73.39 = 10.71 mm from outer right edge
  outerCamFromTop: 10.62,
  outerCamDiameter: 6.07,
  receiverSlitWidth: 13.12,    // 49.22 - 36.10 mm
  receiverSlitFromTop: 1.40,

  // Inner 7.6-inch Display (Sheet 4)
  innerBorder: 3.45,
  innerDisplayW: 157.70,       // 164.60 - 2*3.45
  innerDisplayH: 110.90,       // 117.80 - 2*3.45
  innerCamFromCenterX: 25.58,  // 107.88 - 82.30 = +25.58 mm (right half!)
  innerCamFromTop: 10.55,      // 117.80 - 107.25

  // Rear Camera Plateau (Sheet 1 Detail D & Sheet 3 Detail N)
  // Coordinates measured from BACK GLASS outer edge (left when viewing back, i.e. +X outer edge of right half!)
  plateauFromOuterEdge: 4.94,
  plateauLength: 55.62,        // 60.56 - 4.94 mm flat capsule top
  plateauFromTop: 4.70,
  plateauHeight: 21.10,        // 25.80 - 4.70 mm
  plateauProtrusion: 3.64,     // Back plate to camera plateau top
  lensTotalProtrusion: 5.72,   // Back plate to sapphire camera glass
  lensRingDiameter: 16.20,     // 2x Ø16.20 mm
  lens1FromOuterEdge: 15.25,   // 48MP Ultra Wide (closer to outer edge)
  lens2FromOuterEdge: 32.98,   // 48MP Fusion Main (closer to hinge)
  lensFromTop: 15.25,
  flashFromOuterEdge: 49.58,
  flashFromTop: 19.70,
  flashDiameter: 3.75,
  rearMicFromOuterEdge: 49.58,
  rearMicFromTop: 10.95,
  rearMicWidth: 3.32,
  rearMicHeight: 1.50,

  // Buttons (Sheet 1 & Sheet 2) - ALL on Back Glass Half (Right half when facing inner display)
  sideBtnFromTop: 42.87,       // Touch ID / Side Button
  sideBtnLength: 15.67,
  sideBtnWidth: 2.83,
  sideBtnProtrusion: 0.45,

  camCtrlFromTop: 84.97,       // Camera Control capacitive sapphire strip
  camCtrlLength: 17.44,
  camCtrlWidth: 2.80,
  camCtrlProtrusion: 0.075,

  volDownFromHinge: 44.35,     // Top edge of Back Glass half (measured from closed hinge exterior)
  volUpFromHinge: 57.73,
  volBtnLength: 10.88,
  volBtnWidth: 2.40,
  volBtnProtrusion: 0.45,

  // Bottom / Top Ports (Sheet 1 Detail C)
  usbcFromHinge: 42.70,        // Bottom edge of Outer Display half
  usbcWidth: 8.59,
  usbcHeight: 2.67,
  screw1FromHinge: 38.42,
  screw2FromHinge: 46.99,
  screwDiameter: 1.50,
  portHoleDiameter: 1.53,
  bottomLeftHoles: [17.78, 20.03, 22.29, 24.54],
  bottomRightHoles: [60.85, 63.10, 65.36, 67.61],
  topSpeakerHoles: [37.0, 39.28, 41.56, 43.84, 46.12, 48.40],

  // MagSafe coil & Apple Logo on Back Glass (Sheet 5)
  magsafeDiameter: 61.50,
  magsafeCenterFromOuterEdge: 41.30,
  magsafeCenterFromTop: 61.31
} as const;

export interface PartMetadata {
  id: string;
  nameZh: string;
  nameEn: string;
  category: 'exterior' | 'display' | 'power' | 'compute' | 'camera' | 'hinge' | 'acoustic';
  half: 'left' | 'right' | 'center';
  evidenceLevel: EvidenceLevel;
  sourceRef: string;
  functionDesc: string;
  confirmedDetail: string;
  approximationNote: string;
}

export const PART_CATALOG: PartMetadata[] = [
  {
    id: 'inner-display',
    nameZh: '7.6형 폴더블 내부 디스플레이 어셈블리',
    nameEn: '7.6" Foldable Inner Display',
    category: 'display',
    half: 'center',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 중국 사양 페이지 / Support 127676 EV_ID / 보도자료',
    functionDesc: '7.6형 슈퍼 레티나 XDR OLED 폴더블 전면 디스플레이(1878×2670, 430 ppi), 표면에 나노 텍스처 반사 방지 층과 고강성 폴리머 보호층.',
    confirmedDetail: '펼침 크기 157.70×110.90 mm 가시 영역, 3.45 mm 사변 등폭 베젤, 내부 화면 가장자리 보호 몰딩(Inner display trim)과 하단 티타늄 지지 백플레이트.',
    approximationNote: '폴딩 벤드는 호장을 유지하는 연속 메시 변형으로 워터드롭 곡률을 시뮬레이션했으며, 미시적 다층 슬립 접착제 역학 시뮬레이션은 하지 않음.'
  },
  {
    id: 'outer-display',
    nameZh: '5.4형 세라믹 실드 외부 디스플레이',
    nameEn: '5.4" Outer Display (Ceramic Shield 2)',
    category: 'display',
    half: 'left',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 중국 사양 페이지 / CAD Sheet 1 & 3 / Support 127676 EV_CG',
    functionDesc: '닫힘 상태의 주 인터랙션 화면(1398×2034, 460 ppi), 스크래치 저항이 3배 향상된 세라믹 실드 패널 2를 덮고 120Hz ProMotion과 상시 표시 지원.',
    confirmedDetail: '가시 영역 77.17×112.28 mm, 오른쪽 상단 단일 원형 전면 카메라 홀(Ø6.07 mm), 상단 초슬림 이어피스 슬릿(13.12 mm).',
    approximationNote: '화면 표시 내용은 HTML Canvas 웹 시뮬레이션이며 실제 iOS 시스템 구동이 아님.'
  },
  {
    id: 'back-glass',
    nameZh: '세라믹 실드 백 패널과 MagSafe 코일',
    nameEn: 'Ceramic Shield Back Glass & MagSafe',
    category: 'exterior',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / CAD Sheet 1 & 5 / Support 127676 EV_BG',
    functionDesc: '후면 내부 부품을 보호하고 일체 성형된 수평 캡슐 카메라 베이스를 통합하며, 안쪽에 MagSafe(최대 15W)와 Qi2 무선 충전 자석 코일을 부착.',
    confirmedDetail: '백 패널은 평평한 매트 글래스와 매끄럽게 이어지는 돌출 베이스(높이 3.64 mm), 내부에 Ø61.50 mm MagSafe 자석 링과 NFC 액세서리 인식 영역 내장.',
    approximationNote: '백 패널 안쪽 코일 배선과 흑연 방열 필름은 공개 구조를 바탕으로 단순화된 기하로 표현.'
  },
  {
    id: 'enclosure-left',
    nameZh: '왼쪽 5등급 티타늄 미드 프레임(외부 화면 측)',
    nameEn: 'Left Grade 5 Titanium Frame (Outer Display Side)',
    category: 'exterior',
    half: 'left',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 보도자료 / CAD Sheet 1 & 5 / Support 127676 Internal_View_CG',
    functionDesc: '외부 화면 측 주 구조 하중 프레임으로, 미러 폴리시 5등급 티타늄에 세라믹 섬유 안테나 절연대를 쓰며 상단 스피커, 배터리 2와 USB-C 포트를 수용.',
    confirmedDetail: '외곽 프레임은 물리 버튼 없이 매끄럽고, 상단에 6홀 스피커 개구, 하단 중앙에 USB-C 개구와 PL1.1 오각 나사 2개, 글로벌 eSIM 전용으로 카드 슬롯 없음.',
    approximationNote: '미드 프레임 내부 CNC 보강 리브와 미세 스터드는 127676 평면도를 기준으로 구조를 단순화.'
  },
  {
    id: 'enclosure-right',
    nameZh: '오른쪽 5등급 티타늄 미드 프레임(백 패널 측)',
    nameEn: 'Right Grade 5 Titanium Frame (Back Glass Side)',
    category: 'exterior',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 보도자료 / CAD Sheet 1 & 2 / Support 127676 Internal_View_BG',
    functionDesc: '백 패널 측 주 구조 하중 프레임으로, 후면 듀얼 카메라, A20 Pro 메인보드, L자형 배터리 1, 탭틱 엔진과 모든 측면/상단 물리 컨트롤 버튼을 수용.',
    confirmedDetail: '상단 볼륨 마이너스/플러스 버튼(길이 10.88 mm), 오른쪽 터치 ID 사이드 버튼(길이 15.67 mm)과 거의 평평한 카메라 컨트롤 스트립(길이 17.44 mm), 하단 대칭 4+4 음향 개구와 나사 2개.',
    approximationNote: '내부 실드 클립과 버튼 스위치 플렉스 케이블은 단순화된 기하로 표현.'
  },
  {
    id: 'hinge-assembly',
    nameZh: '3D 프린팅 티타늄 힌지와 중앙 회전축',
    nameEn: '3D-Printed Titanium Hinge & Spine',
    category: 'hinge',
    half: 'center',
    evidenceLevel: '사진 확인',
    sourceRef: 'Apple 보도자료 / CAD Sheet 7 / Support 127676 EV_CG / WekiHome 분해',
    functionDesc: '100개 이상의 정밀 부품으로 구성된 듀얼축 연동 회전축 시스템으로, 펼칠 때 중앙을 평평하게 지지하고 닫을 때 워터드롭 벤드 공간을 수용하며, 바깥은 100% 재생 티타늄 3D 프린팅 마이크로 비드 블라스트 커버.',
    confirmedDetail: '힌지 커버는 대비가 뚜렷한 마이크로 비드 블라스트 매트 티타늄 질감. 펼치면 커버가 안쪽으로 수납되어 평평해지고, 닫으면 노출되어 전체 너비 84.10 mm. 이중 광폭 힌지 통과 플렉스 케이블(Interposer Flex)이 그 안을 지남.',
    approximationNote: '내부 100여 개의 초소형 기어, 토션 스프링, 아크 가이드 레일과 힌지 흑연 방열 통로는 모듈식 지지판과 연동 골격으로 도식 근사했으며 완전한 기계 시뮬레이션이 아님.'
  },
  {
    id: 'rear-camera',
    nameZh: '4800만 화소 퓨전 듀얼 카메라 모듈',
    nameEn: '48MP Dual Fusion Camera Module',
    category: 'camera',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / CAD Sheet 1 & 3 / Support 127676 Internal_View_BG #1',
    functionDesc: '4800만 화소 퓨전 울트라 와이드(13 mm ƒ/2.2)와 4800만 화소 퓨전 메인 카메라(26 mm ƒ/1.6, 센서 시프트 OIS, 2배 광학 품질 망원 지원)를 포함하고, 트루톤 플래시와 후면 노이즈 감소 마이크 탑재.',
    confirmedDetail: '수평 듀얼 렌즈 배럴은 백 패널 왼쪽 상단에 위치(바깥쪽이 울트라 와이드, 안쪽이 메인), 금속 렌즈 링 직경 16.20 mm, 총 돌출 5.72 mm, 투명/금속 브래킷으로 고정.',
    approximationNote: '렌즈 내부 다매 렌즈군과 센서 시프트 보이스 코일 모터 내부 구조는 광학 층위 도식.'
  },
  {
    id: 'under-display-camera',
    nameZh: '내부 화면 언더디스플레이 FaceTime 카메라',
    nameEn: 'Under-Display FaceTime Camera',
    category: 'camera',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / CAD Sheet 4 / Support 127676 Internal_View_BG #2',
    functionDesc: '7.6형 내부 화면 오른쪽 위 픽셀층 아래 숨겨진 전면 영상통화 렌즈(ƒ/1.8, 1080p 인물 중앙), 미사용 시 화면과 하나로 어우러짐.',
    confirmedDetail: '후면 메인 카메라 안쪽에 인접(힌지 중심 오른쪽 25.58 mm, 상단 가장자리 10.55 mm), 독립 실드 커버(FaceTime camera cowling) 포함.',
    approximationNote: '마이크론급 언더디스플레이 투명 픽셀 배열은 아주 희미한 시각 영역으로만 표시.'
  },
  {
    id: 'outer-front-camera',
    nameZh: '외부 화면 1200만 화소 Center Stage 전면 카메라',
    nameEn: 'Outer 12MP Center Stage Camera',
    category: 'camera',
    half: 'left',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / CAD Sheet 1 & 3 / Support 127676 Internal_View_CG #2',
    functionDesc: '5.4형 외부 화면 오른쪽 위의 1200만 화소 Center Stage 카메라(ƒ/2.2)로, 자동 구도 인물 중앙과 모든 방향 셀카 지원.',
    confirmedDetail: '독립 사각 금속 케이스 모듈이 외부 화면 절반의 오른쪽 위에 위치하며 외부 화면 Ø6.07 mm 원형 홀과 동축 정렬.',
    approximationNote: '렌즈 내부 광학 렌즈와 센서 패키지는 단순화 표현.'
  },
  {
    id: 'logic-board',
    nameZh: 'A20 Pro 단층 메인보드와 VC 베이퍼 챔버',
    nameEn: 'A20 Pro Logic Board & Vapor Chamber',
    category: 'compute',
    half: 'right',
    evidenceLevel: '사진 확인',
    sourceRef: 'Apple 보도자료 / Support 127676 Internal_View_BG #3 / WekiHome & iFixit 분해',
    functionDesc: '2nm 공정 A20 Pro 칩(6코어 CPU / 7코어 GPU / 듀얼 16코어 Neural Engine), Apple C2 셀룰러 모뎀과 N1 무선 칩 탑재, 전용 VC 베이퍼 챔버에 직결해 고효율 방열.',
    confirmedDetail: '백 패널 측 오른쪽 위(힌지 안쪽에 밀착)에 위치, 계단식 세로 스트립 단층 PCB 배치, 검은 흑연/EMI 실드 커버와 이중 힌지 통과 플렉스 케이블 커넥터 예비.',
    approximationNote: '구체적인 초소형 저항·캡 부품, 칩 실크 인쇄 번호와 내부 동분 소결 균열 미세 채널은 도식 근사이며, 검증되지 않은 부품 모델을 지어내지 않음.'
  },
  {
    id: 'battery-1',
    nameZh: '스틸 케이스 배터리 1(백 패널 측 L자형 셀)',
    nameEn: 'Battery 1 (Steel-Cased L-Cell)',
    category: 'power',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'Support 127676 Internal_View_BG #8 (661-66166) / WekiHome & iFixit 분해',
    functionDesc: '듀얼 셀 구조의 백 패널 측 L자형 고밀도 스틸 케이스 리튬이온 배터리(분해 실측 약 1921 mAh / 7.5 Wh), 배터리 2와 협력해 최대 44시간 외부 화면 비디오 재생.',
    confirmedDetail: '특징적인 L자형 스테인리스 스틸 케이스, 후면 카메라 모듈 아래와 단층 메인보드 왼쪽/아래 틈에 밀착, 저전압 전기반응 박리 기술로 고정.',
    approximationNote: '스틸 케이스 표면 레이저 각인은 공정 텍스처 도식이며 셀 내부 권취 극판은 펼치지 않음.'
  },
  {
    id: 'battery-2',
    nameZh: '스틸 케이스 배터리 2(외부 화면 측 메인 셀)',
    nameEn: 'Battery 2 (Steel-Cased Primary Cell)',
    category: 'power',
    half: 'left',
    evidenceLevel: '공식 확인',
    sourceRef: 'Support 127676 Internal_View_CG #3 (661-66165) / WekiHome & iFixit 분해',
    functionDesc: '듀얼 셀 구조에서 용량이 더 큰 외부 화면 측 대면적 직사각 스틸 케이스 리튬이온 배터리(분해 실측 약 2962 mAh / 11.6 Wh, 듀얼 셀 합계 약 4883 mAh / 19.1 Wh).',
    confirmedDetail: '외부 화면 측 본체 중앙 공간을 차지하는 대형 은회색 스테인리스 배터리 케이스, 오른쪽 아래에 I/O 보드 회피 노치, 같은 전기반응 박리로 고정.',
    approximationNote: '배터리 라벨 문자와 보호 보드 미세 스폿 용접은 단순화된 공정 도식.'
  },
  {
    id: 'io-usbc',
    nameZh: 'I/O 서브보드와 모듈식 USB-C 포트',
    nameEn: 'I/O Board & Modular USB-C Port',
    category: 'compute',
    half: 'left',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / Support 127676 Internal_View_CG #6 & #7',
    functionDesc: '외부 화면 측 전원 관리, 내외부 화면 디스플레이 연결, 힌지 통과 고속 신호 중계와 USB 3(10Gb/s) / DisplayPort / 60W 고속 충전 포트 담당.',
    confirmedDetail: '외부 화면 측 하단에 위치, 독립 I/O 서브보드(금속 실드 커버와 프레스 커버 포함)와 개별 교체 가능한 모듈식 USB-C 포트 어셈블리로 구성.',
    approximationNote: '보드의 미세 칩 모델과 마이크론급 BTB 핀은 도식 기하로 표현.'
  },
  {
    id: 'taptic-engine',
    nameZh: 'Taptic Engine 리니어 햅틱 엔진',
    nameEn: 'Taptic Engine',
    category: 'acoustic',
    half: 'right',
    evidenceLevel: '공식 확인',
    sourceRef: 'CAD Sheet 5 / Support 127676 Internal_View_BG #9 (923-15994)',
    functionDesc: '명쾌하고 정확한 시스템 햅틱 피드백, 버튼 시뮬레이션 진동과 카메라 컨트롤 촉각 피드백 제공.',
    confirmedDetail: '백 패널 측 하단 힌지 쪽에 가로로 배치된 납작한 진회색 금속 막대 케이스, 하단 스피커와 나란히 배치.',
    approximationNote: '내부 코일과 무게추 진자는 분해해 보여 주지 않음.'
  },
  {
    id: 'speakers',
    nameZh: '대칭 스테레오 스피커 시스템(상/하)',
    nameEn: 'Stereo Speaker System (Top & Bottom)',
    category: 'acoustic',
    half: 'center',
    evidenceLevel: '공식 확인',
    sourceRef: 'Apple 사양 페이지 / Support 127676 Internal_View_CG #1 & BG #11',
    functionDesc: '위아래로 어긋나게 배치된 듀얼 스테레오 스피커(외부 화면 측 상단 스피커 + 백 패널 측 하단 스피커)와 메인 마이크, 공간 오디오와 Dolby Atmos 외장 재생 지원.',
    confirmedDetail: '상단 스피커는 외부 화면 측 왼쪽 위(상단 6홀에 대응), 하단 스피커는 백 패널 측 왼쪽 아래(하단 개구에 대응), 메인 마이크(#10)에 인접.',
    approximationNote: '음향 챔버 내부 발음 유닛 진동판과 폼 흡음 입자는 절개해 보여 주지 않음.'
  },
  {
    id: 'interposer-flex',
    nameZh: '힌지 통과 인터커넥트 플렉스 케이블군',
    nameEn: 'Interposer Flex Cables',
    category: 'hinge',
    half: 'center',
    evidenceLevel: '사진 확인',
    sourceRef: 'Support 127676 Internal_View_BG #5 & CG #9 / EV_BG #9',
    functionDesc: '좌우 양쪽 본체의 메인보드, I/O 서브보드, 듀얼 배터리와 내외부 화면 고속 디스플레이 채널을 연결하는 고내굴곡 플렉시블 회로 케이블.',
    confirmedDetail: '두 가닥의 광폭 검은 플렉스 케이블이 각각 백 패널 측 메인보드 중앙과 외부 화면 측 I/O 보드 하단에서 힌지 축 공동으로 들어가 벤드 브리지를 형성.',
    approximationNote: '분해 상태에서는 매끄러운 아치형 벨트로 경로와 축 통과 연결 관계를 도식했으며, 완전한 다층 폴리이미드 동박 적층은 모델링하지 않음.'
  }
];

export interface CameraPreset {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  target: [number, number, number];
  requiredFold?: number;    // If set, transitions fold angle per coordination rules
  requiredExplode?: number; // If set, transitions explode progress
}

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: '3/4 개요',
    shortLabel: '개요',
    position: [14.2, 5.8, 25.8],
    target: [0, 0, 0]
  },
  {
    id: 'closed-front',
    label: '닫힘 정면',
    shortLabel: '닫힘 정면',
    position: [-1.8, 0.5, 24.8],
    target: [0, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'closed-back',
    label: '닫힘 후면',
    shortLabel: '후면 듀얼 카메라',
    position: [2.0, 0.8, -24.8],
    target: [0, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'open-inner',
    label: '펼친 내부 화면',
    shortLabel: '펼친 내부 화면',
    position: [0.0, 0.4, 29.2],
    target: [0, 0, 0],
    requiredFold: 180,
    requiredExplode: 0
  },
  {
    id: 'side-buttons',
    label: '측면 버튼',
    shortLabel: '측면 버튼',
    position: [22.8, 1.8, 5.8],
    target: [3.2, 0, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'bottom-ports',
    label: '하단 포트',
    shortLabel: '하단 포트',
    position: [2.6, -19.8, 11.8],
    target: [0, -4.2, 0],
    requiredFold: 0,
    requiredExplode: 0
  },
  {
    id: 'hinge-detail',
    label: '힌지 클로즈업',
    shortLabel: '힌지',
    position: [-16.8, 4.2, -17.5],
    target: [0, 0, -0.4],
    requiredFold: 115,
    requiredExplode: 0
  }
];

/**
 * Fold kinematics reference curve derived from Apple Developer CAD Sheet 7 (0°–90° half-angle).
 * User-facing foldAngle: 0° = Closed, 180° = Fully Flat Unfolded.
 * Internal halfFoldAngle alpha = (180 - foldAngle) / 2 in [0°, 90°].
 */
export function computeHingeKinematics(foldAngleDeg: number) {
  const clamped = Math.max(0, Math.min(180, foldAngleDeg));
  const tClose = 1 - clamped / 180; // 0 = flat (180°), 1 = closed (0°)
  const halfAngleRad = (tClose * Math.PI) / 2; // 0 (flat) -> PI/2 (closed)

  // Center-to-pivot half offset matching Apple CAD Sheet 7:
  // Using sin(halfAngleRad) ensures pivotHalfGap ALWAYS exceeds (halfThickness/2)*sin(alpha)
  // at every intermediate fold angle so the two titanium inner rails NEVER collide or clip the OLED!
  // Flat (alpha=0): 0.55 mm seam; Closed (alpha=PI/2): 2.91 mm half-center (11.30 mm total thickness!)
  const sinA = Math.sin(halfAngleRad);
  const pivotHalfGapMm = DIMS.hingeHalfSeam + sinA * (2.91 - DIMS.hingeHalfSeam);

  // Hinge spine cover stays flush with rear plane when flat (-1.75 mm) and seats tightly
  // between the two closed halves (-0.45 mm -> crown reaches -1.85 mm = 84.10 mm closed width, ZERO gap!)
  const smooth = 0.5 - 0.5 * Math.cos(tClose * Math.PI);
  const spineRetractMm = 1.75 - smooth * 1.3;

  return {
    foldAngleDeg: clamped,
    tClose,
    halfAngleRad,
    pivotHalfGap: pivotHalfGapMm * MM,
    spineZ: -spineRetractMm * MM
  };
}
