import type { ModuleGroupMeta, PartCatalogEntry } from '../models/types';

export const MODULE_GROUPS: ModuleGroupMeta[] = [
  {
    id: 'tianhe',
    name: '톈허 핵심 모듈',
    englishName: 'Tianhe Core Module (TH)',
    accentColor: '#4DA6FF',
    summary: '우주정거장 “T”자형 구성의 중축이자 제어 중심. 전장 16.6m, 최대 직경 4.2m, 중량 약 22.5톤.'
  },
  {
    id: 'wentian',
    name: '원톈 실험 모듈(우현)',
    englishName: 'Wentian Lab Module I (WT)',
    accentColor: '#3EC9A7',
    summary: '우현 계류구에 영구 정박. 길이 17.9m, 중량 약 23톤. 생명과학, 선외활동 주 통로, 핵심 플랫폼 백업을 한곳에 통합.'
  },
  {
    id: 'mengtian',
    name: '멍톈 실험 모듈(좌현)',
    englishName: 'Mengtian Lab Module II (MT)',
    accentColor: '#E6A93B',
    summary: '좌현 계류구에 영구 정박. 길이 17.88m, 중량 약 23톤. 미세중력 물리 실험과 자동화 화물 선외 반출에 특화.'
  },
  {
    id: 'shenzhou-nadir',
    name: '선저우 유인 우주선(반경방향 상시)',
    englishName: 'Shenzhou Crewed Spacecraft · Nadir',
    accentColor: '#F07167',
    summary: '노드 모듈 나디어 도킹 포트에 반경방향으로 정박. 3모듈 1구간 구성으로 지구 왕복 승무원 수송과 비상 구조 임무를 담당.'
  },
  {
    id: 'tianzhou',
    name: '톈저우 화물 우주선(후방 보급)',
    englishName: 'Tianzhou Cargo Spacecraft · Aft',
    accentColor: '#9B8CFF',
    summary: '톈허 핵심 모듈 후방 도킹 포트에 도킹. 물자 보급, 궤도상 추진제 보충, 폐기물 하행 소각 임무를 담당.'
  },
  {
    id: 'shenzhou-fwd',
    name: '선저우 유인 우주선(전방·교대)',
    englishName: 'Shenzhou Crewed Spacecraft · Forward',
    accentColor: '#FF9F68',
    summary: '궤도 승무원 교대 기간 노드 모듈 전방 도킹 포트에 정박해 “3모듈 3우주선” 6인 동시 체류 구성을 이룸.',
    handoverOnly: true
  }
];

export const PART_CATALOG: PartCatalogEntry[] = [
  // ===================== 1. 톈허 핵심 모듈 (9 件) =====================
  {
    id: 'tianhe-node',
    moduleId: 'tianhe',
    name: '톈허 노드 모듈(6통 구형 허브)',
    englishName: 'Tianhe Docking Hub / Node Module',
    shortLabel: '노드 모듈',
    category: '도킹 허브 / 예비 에어록',
    metrics: [
      { label: '본체 직경', value: '≈ 2.8 m' },
      { label: '포트 수', value: '도킹/계류구 5개 + 통로 1개' },
      { label: '기능 위치', value: '정거장 전체의 교통 교차로' },
      { label: '선외활동 출구 위치', value: '천정(+Y) 예비 에어록 출구' }
    ],
    summary:
      '톈허 핵심 모듈 최전방의 구형 6통 가압 허브. 우주정거장 전체 “T”자형 구성의 기계적·기밀 연결 중심. 전방 포트는 방문 우주선과 실험 모듈의 첫 도킹을 맞이하고, 좌우 측방 포트는 원톈과 멍톈 실험 모듈을 영구 체결하며, 나디어 반경방향 포트에는 선저우 유인 우주선이 상시 정박하고, 천정에는 선외활동 출구가 있음.',
    highlights: [
      '이형동구 주변식 도킹 기구(APAS 파생형)를 채택해 능동 포획과 고강성 체결을 지원',
      '원톈 실험 모듈 입궤 전까지 우주정거장 첫 우주인 선외활동의 에어록 임무를 담당',
      '원톈, 멍톈 모두 먼저 전방 포트에 도킹한 뒤 평면 전위 기구로 좌우현 영구 계류 위치로 이동'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, -3.4],
    labelAnchor: [0, 2.2, 0]
  },
  {
    id: 'tianhe-small-cyl',
    moduleId: 'tianhe',
    name: '톈허 생활제어 구간 · 소구경 구간',
    englishName: 'Tianhe Small Cylinder (Habitation Section)',
    shortLabel: '톈허 소구경 구간',
    category: '우주인 생활 구역',
    metrics: [
      { label: '외경', value: '2.8 m' },
      { label: '축방향 길이', value: '≈ 5.0 m' },
      { label: '내부 시설', value: '독립 침실 3개 + 위생 구역 1개' },
      { label: '외경 비율', value: '대구경 구간의 2/3(페어링 수납에 유리)' }
    ],
    summary:
      '노드 모듈과 대구경 구간을 잇는 직경 2.8m의 단차 구간. 내부에는 독립 정음 수면 구역 3개, 우주 화장실, 방사선 차폐 현창을 배치. 가는 직경 덕에 발사 시 창정 5B 페어링 안에 귀중한 환형 공간이 남아 대형 유연 태양 전지판, 중계 안테나, 제어 모멘트 자이로를 접어 수납.',
    highlights: [
      '각 독립 수면 구역에는 방향성 환기, 조명, 우주를 향한 방사선 차폐 관찰창을 갖춤',
      '외벽에 태양 전지판 구동 기구(SADA)와 여러 대의 제어 모멘트 자이로(CMG) 유닛을 대칭 통합',
      '표면을 다층 단열재(MLI)로 덮고 우주인 선외활동용 미끄럼 방지 손잡이와 발 고정 장치 포트를 갖춤'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 1.9, 3.8]
  },
  {
    id: 'tianhe-large-cyl',
    moduleId: 'tianhe',
    name: '톈허 생활제어 구간 · 대구경 구간과 전이 콘',
    englishName: 'Tianhe Large Cylinder & Conical Transition',
    shortLabel: '톈허 대구경 구간',
    category: '정거장 전체 제어·작업 센터',
    metrics: [
      { label: '최대 직경', value: '4.2 m' },
      { label: '활동 공간', value: '핵심 모듈 약 50 m³' },
      { label: '외관 표기', value: '오성홍기 · CMS · 톈허' },
      { label: '핵심 랙', value: '종합제어/환경제어/무용기/고미세중력' }
    ],
    summary:
      '톈허 핵심 모듈에서 가장 넓은 본체 구간. 2.8m → 4.2m 전이 콘으로 소구경 구간과 매끄럽게 연결. 내부에 종합 디스플레이·제어 콘솔, 식사·운동 구역, 의무 모니터링 구역, 고미세중력/무용기 재료과학 실험 랙을 수용한 명실상부한 우주정거장의 “두뇌”.',
    highlights: [
      '4.2m의 직경은 일반 지하철 차량 폭을 넘어 장기 궤도 체류의 쾌적성을 크게 개선',
      '환경제어·생명유지(재생 물과 산소 순환) 핵심 장비를 통합해 높은 폐쇄도의 물자 재생을 실현',
      '벽 외측에 열제어 백색 도장과 금속 미세유성체 방호판을 입히고 대형 로봇팔 타깃 어댑터를 장착'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 3.8],
    labelAnchor: [0, 2.7, 9.8]
  },
  {
    id: 'tianhe-resource',
    moduleId: 'tianhe',
    name: '톈허 후단 자원 구간과 후방 도킹 통로',
    englishName: 'Tianhe Aft Resource Module & Rear Tunnel',
    shortLabel: '톈허 자원 구간',
    category: '동력·에너지와 화물 도킹',
    metrics: [
      { label: '구조 형태', value: '환형 비기밀 자원 구간 + 후단 통로' },
      { label: '후방 포트', value: '톈저우 화물 우주선 상시 도킹' },
      { label: '주 추진', value: '이원 추진제 자세·궤도 제어 + 궤도상 보충 배관' },
      { label: '열제어 시스템', value: '짙은 색 환형 복사 방열판' }
    ],
    summary:
      '핵심 모듈 후단에 씌운 환형 비기밀 자원 구간과 내부 기밀 통로. 화학 추진제 탱크, 궤도 제어 주 엔진, 고압 가스병, 고효율 복사 방열판을 집중 배치하고, 끝단에는 후방 도킹 포트와 추진제 궤도상 보충 포트가 있어 톈저우 화물 우주선이 정박해 “우주 급유”를 수행.',
    highlights: [
      '내외 중첩 구조: 중심은 우주인이 톈저우에 들어가 물자를 옮기는 가압 통로, 외환은 비기밀 동력실',
      '자동 배관 연결 능력을 갖춰 톈저우 화물 우주선에서 직접 추진제를 보충받을 수 있음',
      '외주에 여러 조의 화학 자세제어 스러스터와 열제어 복사 배열 면을 배치'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 0, 7.6],
    labelAnchor: [0, 2.4, 13.6]
  },
  {
    id: 'tianhe-hall-thrusters',
    moduleId: 'tianhe',
    name: 'HET-80 홀 전기추진 시스템(4대)',
    englishName: 'Quad HET-80 Hall-Effect Ion Thrusters',
    shortLabel: '홀 전기추진기',
    category: '고효율 궤도 유지 동력',
    metrics: [
      { label: '배치 수량', value: 'HET-80 4대' },
      { label: '대당 추력', value: '80 mN' },
      { label: '추진 작제', value: '고순도 제논 가스(Xe)' },
      { label: '역사적 위치', value: '유인 우주선 세계 최초 적용' }
    ],
    summary:
      '톈허 핵심 모듈 후단 자원 구간 외환에 대칭 설치된 80mN급 홀 효과 전기추진기 4대. 자기장으로 전자를 구속해 제논을 이온화하고 이온류를 고속 분출해, 화학 로켓을 크게 웃도는 비추력으로 저지구궤도의 희박한 대기 저항을 지속 보상하고 추진제 보급 빈도를 크게 줄임.',
    highlights: [
      '인류 유인 우주선 최초로 홀 전기추진 시스템을 장기 궤도 유지 실전 운용에 투입',
      '상시 운용 시 보통 두 대를 대칭으로 켜며, 분구에는 특유의 푸른 이온화 제논 플룸이 빛남',
      '순수 화학 추진 대비 연료를 수 배 절약해 우주정거장의 저비용 장수명 운용의 핵심'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, -3.2, 10.2],
    labelAnchor: [0, -1.6, 14.3]
  },
  {
    id: 'tianhe-solar-stbd',
    moduleId: 'tianhe',
    name: '톈허 우현 유연 태양 전지판',
    englishName: 'Tianhe Starboard Flexible Solar Array',
    shortLabel: '톈허 우측 태양 전지판',
    category: '에너지 발전 시스템',
    metrics: [
      { label: '판당 길이', value: '12.6 m' },
      { label: '판당 면적', value: '67 m²' },
      { label: '자유도', value: '단자유도 태양 추적(SADA)' },
      { label: '설치 위치', value: '소구경 구간 우현 외측' }
    ],
    summary:
      '중국이 우주선에 처음 공학 적용한 초박형 대형 유연 태양 전지판. 접을 때는 아코디언처럼 소구경 구간 외벽에 밀착하고, 입궤 후 중앙 전개 기구가 12.6m 길이로 펼침. 고효율 삼중접합 갈륨비소 태양전지를 사용해 앞면은 짙은 남보라색, 뒷면은 호박금색 폴리이미드 기판.',
    highlights: [
      '실측과 공학 최적화를 거쳐 3모듈 T자형 구성 완성 후에도 소구경 구간에 남겨 예비 발전을 제공',
      '단판 전개 두께는 밀리미터급으로 면밀도가 전통적인 강성 탄소섬유 기판 전지판보다 훨씬 낮음',
      '단자유도 태양 전지판 구동 기구가 궤도 위치에 따라 회전하며 태양광을 계속 추적'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [6.4, 1.8, 0.5],
    labelAnchor: [8.5, 0.8, 5.0]
  },
  {
    id: 'tianhe-solar-port',
    moduleId: 'tianhe',
    name: '톈허 좌현 유연 태양 전지판',
    englishName: 'Tianhe Port Flexible Solar Array',
    shortLabel: '톈허 좌측 태양 전지판',
    category: '에너지 발전 시스템',
    metrics: [
      { label: '판당 길이', value: '12.6 m' },
      { label: '양판 총면적', value: '134 m²' },
      { label: '판당 발전', value: '≈ 9 kW급' },
      { label: '설치 위치', value: '소구경 구간 좌현 외측' }
    ],
    summary:
      '우현과 대칭으로 톈허 핵심 모듈 소구경 구간 외측에 배치된 유연 태양 전지판. 우측판과 함께 134m²의 태양광 수광 면적을 이루며, 건설 초기에는 톈허와 방문 선저우/톈저우 우주선의 전력 전부를 독자 공급하고 3모듈 결합 후에는 중요한 전원 백업이 됨.',
    highlights: [
      '아코디언식 2차원 접이 설계로 발사 수납 부피를 크게 줄임',
      '광전 변환 효율 30% 초과, 리튬이온 배터리와 함께 음영 구간에서도 끊김 없는 전력 공급을 보장',
      '독립 구동축과 차광 방지 여유를 갖춰 실험 모듈과 안전 거리를 유지'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [-6.4, 1.8, 0.5],
    labelAnchor: [-8.5, 0.8, 5.0]
  },
  {
    id: 'tianhe-relay-antenna',
    moduleId: 'tianhe',
    name: '톈롄 고이득 중계 통신 안테나',
    englishName: 'Tianlian High-Gain Relay Antenna',
    shortLabel: '중계 통신 안테나',
    category: '지구-우주 측제어 통신',
    metrics: [
      { label: '설치 위치', value: '소구경 구간 천정(+Y) 지지대' },
      { label: '통신 링크', value: '지구 정지궤도 톈롄 중계위성과 연결' },
      { label: '양방향 구동', value: '피치/방위 2축 서보 짐벌' },
      { label: '핵심 역할', value: '지구-우주 고속 음성/고화질 영상/원격측정' }
    ],
    summary:
      '톈허 핵심 모듈 소구경 구간 천정 측에 설치된 포물면 고이득 중계 통신 안테나. 3만 6천km 상공의 “톈롄” 데이터 중계위성 시스템을 겨냥해 커버리지 85% 이상의 우주 고속 정보 연결로를 구축하고, “톈궁 클래스” 고화질 생중계와 전천후 지구-우주 실시간 통화를 보장.',
    highlights: [
      '2축 만능 지지대가 머리 위를 지나는 지구 정지궤도 톈롄 중계위성을 자동 추적',
      '지상 측제어소의 추적 구간 제한을 깨고 실시간 고화질 영상과 고속 과학 데이터 하향 전송을 지원',
      '안테나 반사면은 경량 탄소섬유 복합재와 정밀 도금을 사용'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [0, 4.6, -0.4],
    labelAnchor: [0, 3.6, 3.1]
  },
  {
    id: 'tianhe-large-arm',
    moduleId: 'tianhe',
    name: '우주정거장 대형 로봇팔(10.2m 7자유도)',
    englishName: 'Chinarm Large Robotic Arm (CMM)',
    shortLabel: '10.2m 대형 로봇팔',
    category: '선외 지능 작업 로봇팔',
    metrics: [
      { label: '전개 총길이', value: '10.2 m' },
      { label: '자유도', value: '7 DOF(어깨 3 / 팔꿈치 1 / 손목 3)' },
      { label: '최대 적재', value: '25톤(실험 모듈 전체를 옮길 수 있음)' },
      { label: '자체 중량', value: '약 738kg' }
    ],
    summary:
      '중국 현재 지능화 수준이 가장 높고 규모와 기술 난도가 가장 큰 우주 로봇 시스템. 중앙 대칭의 “어깨-팔꿈치-손목” 7자유도 구조로 양끝에 동일한 말단 작업기를 갖춰, 자벌레처럼 모듈 곳곳의 타깃 어댑터를 이용해 정거장 표면을 스스로 “기어다닐” 수 있음.',
    highlights: [
      '25톤급 초대형 적재 능력으로 우주인을 받쳐 선외 정비를 돕거나 모듈 전체를 잡아 전위 가능',
      '양단 대칭 말단 작업기에 비전 카메라와 힘 센서를 내장해 넓은 범위의 표면 이동을 실현',
      '원톈 실험 모듈의 5m 소형 로봇팔과 궤도에서 결합해 길이 15m의 초대형 조합팔을 형성'
    ],
    stage1Offset: [0, 0, 0],
    stage2Offset: [3.2, 4.4, 4.2],
    labelAnchor: [2.8, 3.2, 9.2]
  },

  // ===================== 2. 원톈实验舱 (6 件) =====================
  {
    id: 'wentian-docking',
    moduleId: 'wentian',
    name: '원톈 전방 도킹 및 평면 전위 기구',
    englishName: 'Wentian Docking Ring & Indexing Arm',
    shortLabel: '원톈 도킹 및 전위 기구',
    category: '모듈 도킹과 전위',
    metrics: [
      { label: '도킹 방식', value: '이형동구 주변식 도킹 기구' },
      { label: '전위 방식', value: '전방 포트에서 90° 평면 전위로 우현 이동' },
      { label: '기밀 통로', value: '직경 ≈ 0.8m 양방향 내압 문' },
      { label: '보조 기구', value: '단자유도 전용 전위 로봇팔' }
    ],
    summary:
      '원톈 실험 모듈 최전방의 핵심 연결 컴포넌트. 2022년 7월 원톈 입궤 시 이를 통해 톈허 전방 도킹 포트와 랑데부 도킹을 마쳤고, 이후 자체 평면 전위 기구로 전방 포트에서 분리해 부드럽게 90° 회전, 노드 모듈 우현(IV 사분면) 계류구에 영구 체결.',
    highlights: [
      '고강도 전동 록 후크 12조를 통합해 23톤급 대형 실험 모듈의 강성 기밀 체결을 실현',
      '외측에 접이식 전용 전위 로봇팔을 수납하고, 모듈 전위 임무 때만 펼쳐 90° 대각도 스윙을 구동',
      '도킹면에 전원, 정보, 열제어 유체의 모듈 간 상호연결 블라인드 메이팅 포트를 내장'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [-2.8, 0, 0],
    labelAnchor: [2.2, 1.8, 0]
  },
  {
    id: 'wentian-work',
    moduleId: 'wentian',
    name: '원톈 작업 구간(생명과학 실험실)',
    englishName: 'Wentian Pressurized Work Module',
    shortLabel: '원톈 작업 구간',
    category: '생명과학 / 플랫폼 백업',
    metrics: [
      { label: '구간 직경', value: '4.2 m' },
      { label: '구간 길이', value: '≈ 9.5 m' },
      { label: '거주 확장', value: '수면 구역 3개 + 위생 구역 1개 추가' },
      { label: '과학 랙', value: '생명생태/생명공학/과학 글로브박스/가변중력' }
    ],
    summary:
      '중국 현재 가장 큰 단일 모듈 유인 기밀 작업 구간. 내부에 동식물 배양과 세포 연구를 위한 생명과학 실험 랙을 배치했을 뿐 아니라 완전한 에너지, 제어, 재생 생명유지 시스템과 세로 배치 수면 구역 3개를 통합해, 우주정거장이 이중 센터 장애허용 백업과 6인 교대 거주 능력을 갖추게 함.',
    highlights: [
      '정거장 전체 핵심 플랫폼 관리 기능의 이중화 백업을 담당해 핵심 모듈 이상 시 정거장 제어를 무중단 인계',
      '내부 수면 구역은 “수직형” 배치에 방사선 차폐 현창을 갖춰, 톈허의 침실 3개와 합쳐 6인 동거를 지원',
      '넓은 작업대와 파노라마 과학 관찰창을 갖춰 여러 차례 “톈궁 클래스” 우주 수업을 진행'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [7.5, 2.7, 0]
  },
  {
    id: 'wentian-airlock',
    moduleId: 'wentian',
    name: '원톈 “외방내원” 선외활동 에어록과 노출 플랫폼',
    englishName: 'Wentian EVA Airlock & 22-Port Exposure Platform',
    shortLabel: '원톈 에어록',
    category: '우주인 주 선외활동 통로',
    metrics: [
      { label: '구조 형태', value: '외방내원(외부 트러스 사각 상자 + 내부 원통 가압실)' },
      { label: '내부 공간', value: '12–13 m³(노드 모듈보다 현저히 큼)' },
      { label: '선외활동 출구 직경', value: 'Ø 1.0m(나디어 -Y 방향)' },
      { label: '선외 포트', value: '표준 노출 탑재체 어댑터 22개' }
    ],
    summary:
      '원톈 실험 모듈에서 가장 눈에 띄는 외관 표지: 외부는 모서리를 깎은 사각 하중 프레임과 장비 외피, 내부는 내압 원통형 에어록실. 톈허 노드 모듈을 대신해 정거장 상시 선외활동 주 통로가 되었고, 외부 네 벽에 표준 선외 탑재체 어댑터 22개를 빼곡히 통합해 “플러그 앤 플레이” 우주 노출 실험에 사용.',
    highlights: [
      '1m 대구경 원형 하부 출구 덕에 “페이톈” 선외복을 입은 우주인이 큰 도구를 들고 더 여유롭게 드나듦',
      '독립 감압·재가압 시스템으로 선외활동 중 노드 모듈 통행과 핵심 모듈 정상 운영을 전혀 방해하지 않음',
      '외부 사각 트러스 표면에 표준 탑재체 어댑터 22개를 배치해 로봇팔의 전자동 실험 패키지 탈부착을 지원'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [3.6, 0, 0],
    labelAnchor: [14.0, 2.6, 0]
  },
  {
    id: 'wentian-small-arm',
    moduleId: 'wentian',
    name: '원톈 소형 로봇팔(5m 정밀 작업팔)',
    englishName: 'Wentian Small Robotic Arm (5 m)',
    shortLabel: '5m 소형 로봇팔',
    category: '고정밀 선외 조작',
    metrics: [
      { label: '전개 길이', value: '약 5.0m' },
      { label: '자유도', value: '7 DOF(말단 위치 정밀도가 더 높음)' },
      { label: '최대 부하', value: '3톤' },
      { label: '조합 모드', value: '대형팔과 결합해 15m 조합팔 구성' }
    ],
    summary:
      '원톈 실험 모듈 에어록 외벽에 설치된 가볍고 고정밀인 7자유도 로봇팔. 10.2m 헤라클레스형 대형 로봇팔보다 자체 중량이 가볍고 위치 정밀도가 몇 배 높아 원톈 선외 노출 실험 탑재체를 전담 관리하며, 대형 로봇팔 말단과 결합해 15m 조합팔을 이뤄 정거장 전체를 커버.',
    highlights: [
      '정밀한 과학 탑재체 설치, 탈부착, 선외 상태 점검에 최적화된 설계',
      '역시 양단 대칭 말단 작업기를 갖춰 실험 모듈 표면에서 스스로 기어 작업 지점을 옮김',
      '대소팔 결합 후 작업 반경이 15m로 넓어져 3모듈 조합체 거의 모든 곳에 닿음'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [3.4, 4.4, -2.6],
    labelAnchor: [13.5, 3.0, -1.8]
  },
  {
    id: 'wentian-resource',
    moduleId: 'wentian',
    name: '원톈 자원 구간과 2자유도 태양 지향 기구',
    englishName: 'Wentian Resource Module & Dual-Axis SADA',
    shortLabel: '원톈 자원 구간',
    category: '에너지 동력 후미 구간',
    metrics: [
      { label: '구조 위치', value: '원톈 실험 모듈 원단 후미' },
      { label: '지향 기구', value: 'α + β 2자유도 태양 지향 짐벌' },
      { label: '내부 구성', value: '추진제 탱크 / 전원 제어 / 저장' },
      { label: '차광 방지 이점', value: '핵심 모듈 본체에서 멀어 시야 차광 없음' }
    ],
    summary:
      '원톈 실험 모듈 최외단의 비기밀 수축 후미 구간. 실험 모듈 자율 비행기의 추진과 에너지 관리를 담당하고, 후미에 정밀한 2자유도 태양 전지판 태양 지향 구동 기구(SADA)를 장착해 거대 전지판이 해바라기처럼 두 축으로 태양광을 동시 추적하게 함.',
    highlights: [
      '대형 구동 기구를 실험 모듈 원단에 배치해 방문 우주선과 인접 모듈의 그림자 차광을 완전히 회피',
      '2자유도 도전 슬립링이 1만W급 대전류와 제어 신호의 꼬임 없는 연속 회전 전송을 지원',
      '자세제어 엔진 조를 갖춰 독립 랑데부 도킹 단계에서 23톤 원톈 모듈에 정밀 자세 제어를 제공'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [7.4, 0, 0],
    labelAnchor: [17.8, 2.2, 0]
  },
  {
    id: 'wentian-solar-wings',
    moduleId: 'wentian',
    name: '원톈 2자유도 거대 유연 태양 전지판(55m 날개 폭)',
    englishName: 'Wentian 55m Dual-Axis Flexible Solar Wings',
    shortLabel: '원톈 55m 태양 전지판',
    category: '주 발전 어레이',
    metrics: [
      { label: '판당 길이', value: '27m(천정/나디어 양판 대칭)' },
      { label: '양판 총폭', value: '≈ 55 m' },
      { label: '조당 면적', value: '≈ 138 m²' },
      { label: '정격 출력', value: '판당 최대 18kW급' }
    ],
    summary:
      '원톈 자원 구간 최후미에 설치된 두 폭의 초대형 유연 태양 전지판. 총 날개 폭 약 55m, 전개 면적은 농구장에 필적. 양판은 중앙 삼각형 자동 전개 트러스로 유연 광전 블랭킷을 팽팽히 당기고, 멍톈 동형 전지판과 함께 정거장 전력의 약 80%를 공급.',
    highlights: [
      '두 열의 유연 광전 전지 블랭킷과 중앙 삼각형 경량 접이 전개 트러스의 고강성 구조를 채택',
      '판당 길이 27m지만 두께 십수cm의 발사 수납 상자에 접혀 창정 5B로 입궤',
      '2자유도 짐벌과 함께 전천후 태양 지향으로 1만W급 고효율 발전과 계통 연계 배전을 실현'
    ],
    stage1Offset: [7.5, 0, 0],
    stage2Offset: [11.6, 0, 0],
    labelAnchor: [19.2, 16.0, 0]
  },

  // ===================== 3. 멍톈实验舱 (7 件) =====================
  {
    id: 'mengtian-docking',
    moduleId: 'mengtian',
    name: '멍톈 전방 도킹 및 평면 전위 기구',
    englishName: 'Mengtian Docking Ring & Indexing Arm',
    shortLabel: '멍톈 도킹 및 전위 기구',
    category: '모듈 도킹과 전위',
    metrics: [
      { label: '도킹 방식', value: '이형동구 주변식 도킹 기구' },
      { label: '전위 시점', value: '2022년 11월 좌현으로 전위' },
      { label: '역사적 의의', value: '“T”자형 기본 구성의 완전한 완성을 의미' },
      { label: '기밀 체결', value: '전동 고강도 체결 유닛 12조' }
    ],
    summary:
      '멍톈 실험 모듈 전단과 톈허 핵심 모듈 노드 모듈 좌현 계류구를 잇는 강성 도킹 및 전위 어셈블리. 2022년 11월 3일 멍톈이 수평면 90° 전위를 마치고 노드 모듈 좌현에 체결되면서 중국 우주정거장 3모듈 “T”자형 기본 구성이 공식 확정.',
    highlights: [
      '먼저 톈허 전방에 도킹한 뒤 전위 기구로 좌선회 90°하여 좌현 영구 계류구에 체결',
      '좌우 대칭 T자형 빔 하중 구조를 이뤄 조합체의 동역학 안정성을 크게 향상',
      '모듈 간 고압 모선 전력 계통 연계, 고속 광섬유 버스, 열제어 배관 연결을 제공'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [2.8, 0, 0],
    labelAnchor: [-2.2, 1.8, 0]
  },
  {
    id: 'mengtian-work',
    moduleId: 'mengtian',
    name: '멍톈 작업 구간(미세중력 과학 공장)',
    englishName: 'Mengtian Pressurized Work Module',
    shortLabel: '멍톈 작업 구간',
    category: '미세중력 물리 실험실',
    metrics: [
      { label: '총 길이 / 구간', value: '9.3m(구간 6.6m)' },
      { label: '구간 직경', value: '4.2 m' },
      { label: '작업 공간', value: '32m³ 초과(수면 구역 없음)' },
      { label: '핵심 랙', value: '유체/재료/연소/초저온 원자/고정밀 시간주파수' }
    ],
    summary:
      '순수하게 최첨단 과학 연구를 위한 우주 “작업실”. 내부에 수면 구역과 화장실이 없고 모든 공간을 고밀도 과학 실험 랙 13개에 할애해, 우주 냉원자 시계, 고온 재료 용광로, 유체 물리, 연소 과학, 궤도상 정비 조립 등 세계 선도적인 연구 장치를 다룸.',
    highlights: [
      '중국 우주정거장 최초의 고정밀 시간주파수 실험 시스템 탑재(수소 시계/루비듐 시계/광 시계/냉원자 마이크로파 시계)',
      '완전 기밀 4.2m 대구경 구간, 저미세중력 노이즈 방진 설계와 고출력 방열 능력을 갖춤',
      '외관은 매끄러운 일체형 원통체로 원톈의 사각 에어록 구간과 뚜렷이 구분'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [-7.2, 2.7, 0]
  },
  {
    id: 'mengtian-payload-shell',
    moduleId: 'mengtian',
    name: '멍톈 탑재 구간 외통(사각 아치형 자동 문 포함)',
    englishName: 'Mengtian Outer Payload Bay & 1.2m Sliding Hatch',
    shortLabel: '멍톈 탑재 구간 외통',
    category: '이중 중첩 외부 구간',
    metrics: [
      { label: '탑재 구간 길이', value: '4.5 m' },
      { label: '탑재 구간 직경', value: '4.1 m' },
      { label: '자동 문', value: '1.2m × 1.2m 아치형 슬라이딩 도어' },
      { label: '특색 설계', value: '내장 화물 에어록을 감싸는 “마트료시카” 외통' }
    ],
    summary:
      '멍톈 실험 모듈 독창의 “이중 중첩(마트료시카)” 구성의 외층 비기밀 원통 구간. 분해 전개 시 이 외통이 위로 들리며 내부에 숨겨진 기밀 화물 에어록을 드러냄. 외벽에는 중국 최초의 폭 1.2m 전자동 아치형 슬라이딩 사각 문이 있어 대형 과학 탑재체가 자동으로 드나듦.',
    highlights: [
      '비기밀 외통은 유선형 공기역학 외형을 유지하면서 선외 탑재체에 차폐와 설치 기대를 제공',
      '최초의 1.2m × 1.2m 전동 아치형 슬라이딩 도어로 원통 벽면에 밀착해 여닫히며 간섭이 없고 기밀이 확실',
      '분해 뷰에서 위로 분리되어 멍톈 특유의 내외 마트료시카 중첩 배치를 직관적으로 보여줌'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, 5.2, 0],
    labelAnchor: [-13.7, 2.7, 0]
  },
  {
    id: 'mengtian-cargo-airlock',
    moduleId: 'mengtian',
    name: '멍톈 내장형 화물 에어록(이중 중첩 내부 코어)',
    englishName: 'Mengtian Nested Cargo Airlock & Transfer Rail',
    shortLabel: '내장 화물 에어록',
    category: '자동화 화물 선외 반출 허브',
    metrics: [
      { label: '내부 치수', value: '길이 2.3m · 직경 2.2m' },
      { label: '내부 용적', value: '약 8m³' },
      { label: '회당 운반력', value: '400 kg / 1.15×1.2×0.9 m' },
      { label: '핵심 기구', value: '전동 탑재체 이송 레일과 포획 플랫폼' }
    ],
    summary:
      '멍톈 탑재 구간 내부에 교묘히 “숨겨진” 전용 기밀 화물 에어록. 우주인이 내부에서 대형 과학 탑재체를 이송 기구에 고정하고 안쪽 문을 닫아 자동 진공을 만들면, 바깥 사각 자동 문을 열어 최대 400kg의 탑재체를 자동으로 선외로 내보내 로봇팔이 가져가 설치. 전 과정에 우주인의 선외활동이 필요 없음.',
    highlights: [
      '세계 선진 수준의 전자동 화물 에어록 아키텍처로 우주인을 고되고 위험한 선외 운반에서 해방',
      '내장 신축 탑재체 이송 레일로 회당 400kg급 대형 실험 상자를 운반',
      '작업 구간 및 외층 탑재 구간과 이중 중첩을 이뤄 45%–100% 분해 단계에서 온전히 드러남'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, 0, 0],
    labelAnchor: [-13.7, -1.5, 0]
  },
  {
    id: 'mengtian-exposure-platforms',
    moduleId: 'mengtian',
    name: '전개식 선외 노출 플랫폼과 소형위성 방출 기구',
    englishName: 'Deployable Exposure Platforms & MicroSat Deployer',
    shortLabel: '전개식 노출 플랫폼/소형위성 방출',
    category: '선외 실험과 위성 배치',
    metrics: [
      { label: '전개 플랫폼', value: '2개(2.0m × 2.5m/개)' },
      { label: '배치 사분면', value: '탑재 구간 외벽 1, 3사분면' },
      { label: '확장 기능', value: '100kg급 소형위성 궤도 사출 방출' },
      { label: '표준 포트', value: '다구좌 전력/데이터 전송 일체형 어댑터' }
    ],
    summary:
      '멍톈 탑재 구간 외벽에 설치된 두 개의 대형 접이 전개식 선외 노출 실험 플랫폼과 소형위성 궤도 방출 기구. 입궤 후 2m × 2.5m 플랫폼 두 개가 자동 전개·체결되어 다수의 우주 환경, 천문, 재료 노출 장치를 탑재하고, 중국 우주정거장에 소형위성 궤도 발사 능력을 부여.',
    highlights: [
      '두 개의 대형 평판 트러스 구조가 선외 노출 실험 장착 면적을 크게 확장',
      '화물 에어록으로 내보내고 로봇팔로 소형위성 방출기를 장착해 정밀한 궤도 사출을 지원',
      '대학, 연구기관, 국제 협력 실험 탑재체에 표준화된 외부 실험 구좌를 제공'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-3.8, -3.6, 4.2],
    labelAnchor: [-13.7, -2.5, 2.2]
  },
  {
    id: 'mengtian-resource',
    moduleId: 'mengtian',
    name: '멍톈 자원 구간과 2자유도 태양 지향 기구',
    englishName: 'Mengtian Resource Module & Dual-Axis SADA',
    shortLabel: '멍톈 자원 구간',
    category: '에너지 동력 후미 구간',
    metrics: [
      { label: '구간 길이', value: '≈ 5.1m(후미 전이부 포함)' },
      { label: '최대 직경', value: '> 2.5m 수축 후미 콘 구조' },
      { label: '태양 지향 구동', value: '2자유도 태양 지향 회전 짐벌' },
      { label: '전력 계통 연계', value: '정거장 전체 고압 모선 계통 연계 급전' }
    ],
    summary:
      '멍톈 실험 모듈 최좌단의 비기밀 자원 후미 구간. 원톈 자원 구간과 T자형 빔 양끝에 대칭 배치. 추진 시스템, 전원 제어 유닛, 후미 2자유도 태양 전지판 회전 구동 기구를 설치해 멍톈의 고전력 과학 실험 랙과 정거장 전체 전력망에 지속 송전.',
    highlights: [
      '원톈 후미와 대칭 균형의 T자형 빔 관성 분포를 이뤄 정거장 전체 자세제어 에너지를 절감',
      '고효율 열제어 회로와 추진 시스템을 내장해 발사 후 신속 자율 랑데부 도킹을 독자 지원',
      '후미에 거대 2자유도 유연 태양 전지판의 뿌리 회전 슬립링 기구를 탑재'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-7.8, 0, 0],
    labelAnchor: [-17.8, 2.2, 0]
  },
  {
    id: 'mengtian-solar-wings',
    moduleId: 'mengtian',
    name: '멍톈 2자유도 거대 유연 태양 전지판(55.6m 날개 폭)',
    englishName: 'Mengtian 55.6m Dual-Axis Flexible Solar Wings',
    shortLabel: '멍톈 55.6m 태양 전지판',
    category: '주 발전 어레이',
    metrics: [
      { label: '판당 길이', value: '27m(천정/나디어 대칭 전개)' },
      { label: '양판 총폭', value: '≈ 55.6 m' },
      { label: '조당 면적', value: '138 m²' },
      { label: '발전 효율', value: '원톈과 함께 정거장 전력의 약 80% 공급' }
    ],
    summary:
      '멍톈 자원 구간 좌단 후미에 설치된 동형 2자유도 거대 유연 태양 전지판. 우현의 원톈 전지판과 호응해 웅장한 대칭 “4거대 전지판” 우주 발전소 구도를 이루고, 수십 대의 고출력 과학 실험 랙, 생명유지, 전기추진 시스템에 풍부한 전력을 공급.',
    highlights: [
      '초박형 유연 기판과 삼중접합 갈륨비소 전지를 사용해 앞면은 남보라 격자, 뒷면은 호박금색 폴리이미드 피복',
      '2자유도 태양 지향 구동으로 어떤 궤도 경사각에서도 높은 발전 효율을 유지',
      '독립 전기제어 절연과 계통 연계 조정 능력으로 모듈을 넘나들며 조합체 전체에 피크 전력을 공급'
    ],
    stage1Offset: [-7.5, 0, 0],
    stage2Offset: [-11.8, 0, 0],
    labelAnchor: [-19.2, 16.0, 0]
  },

  // ===================== 4. 선저우载人우주선 · 径向常态 (4 件) =====================
  {
    id: 'shenzhou-nadir-orbital',
    moduleId: 'shenzhou-nadir',
    name: '선저우 궤도 모듈과 전방 도킹 기구(반경방향)',
    englishName: 'Shenzhou Orbital Module & Docking Ring (Nadir)',
    shortLabel: '선저우 궤도 모듈',
    category: '유인 우주선 · 전방 구간',
    metrics: [
      { label: '직경 / 길이', value: 'Ø 2.25m · 길이 약 3.1m' },
      { label: '정박 포트', value: '톈허 노드 모듈 나디어(-Y) 반경방향 포트' },
      { label: '보조 에너지', value: '소형 강성 태양 전지판 한 쌍' },
      { label: '주요 용도', value: '출입 통로 / 비상 저장 / 에어록 백업' }
    ],
    summary:
      '선저우 유인 우주선 “3모듈 1구간” 구성의 전방 원통형 기밀 구간. 상부에 능동 이형동구 주변식 도킹 기구를 장착해 톈허 노드 모듈의 지구를 향한 나디어 포트에 상시 반경방향 수직 도킹. 궤도 체류 중 우주인의 완충 통로와 하행 물품 저장에 쓰이고, 귀환 전 귀환 모듈과 분리되어 궤도에 남아 재돌입 소각.',
    highlights: [
      '전단에 고정밀 레이저/마이크로파/광학 랑데부 도킹 센서와 십자 표적 조명등을 배치',
      '벽에 소형 보조 태양 전지판 2개와 통신 편모 안테나를 장착',
      '에어록 기능을 겸한 설계로 우주인의 독립 비행 단계 생활·확장 공간으로 사용 가능'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, 0, 0],
    labelAnchor: [1.8, -3.3, 0]
  },
  {
    id: 'shenzhou-nadir-reentry',
    moduleId: 'shenzhou-nadir',
    name: '선저우 귀환 모듈(종형 뭉툭한 조종실 · 반경방향)',
    englishName: 'Shenzhou Reentry Capsule (Nadir)',
    shortLabel: '선저우 귀환 모듈',
    category: '유인 우주선 · 지휘와 귀환',
    metrics: [
      { label: '최대 직경', value: '2.5m(높이 약 2.0m)' },
      { label: '내부 용적', value: '약 6m³(우주인 3명 탑승)' },
      { label: '공기역학 외형', value: '대형 뭉툭한 역원추형(종형)' },
      { label: '핵심 방호', value: '천도 고온을 견디는 소실 방열 바닥' }
    ],
    summary:
      '선저우 우주선의 지휘제어 중추이자 우주인 3명을 태우고 통신 두절 구간을 지나 둥펑 착륙장으로 안전 귀환하는 유일한 구간. 고전적인 종형 뭉툭한 공기역학 외형은 대기 재돌입 시 제어 가능한 양항비를 만들어 과부하를 낮추고, 고단열 소실 방열층과 내고온 석영 유리 현창 2개를 갖춤.',
    highlights: [
      '정거장 정박 중 대기 근무 상태로, 언제든 전원 30분 비상 탈출 “구명정” 역할 가능',
      '바닥에 소실 방열 바닥과 착륙 역추진 엔진을 갖춰 낙하산 착지 순간 부드러운 완충을 보장',
      '궤도 모듈 및 추진 모듈과의 사이에 폭발 볼트 분리 기구가 있어 귀환 감속 후 정확히 해제·분리'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -3.2, 0],
    labelAnchor: [1.9, -5.8, 0]
  },
  {
    id: 'shenzhou-nadir-service',
    moduleId: 'shenzhou-nadir',
    name: '선저우 추진 모듈(금색 MLI 동력 구간 · 반경방향)',
    englishName: 'Shenzhou Service / Propulsion Module (Nadir)',
    shortLabel: '선저우 추진 모듈',
    category: '유인 우주선 · 동력과 에너지',
    metrics: [
      { label: '최대 직경', value: '2.8m(바닥 나팔형 스커트)' },
      { label: '주 엔진', value: '2500N 주 궤도제어 엔진 4대' },
      { label: '외관 특색', value: '상징적인 금색 다층 단열 포일(MLI)' },
      { label: '핵심 기능', value: '궤도 변경 기동 / 자세 제어 / 귀환 감속' }
    ],
    summary:
      '선저우 우주선 후미의 비기밀 동력 구간. 눈부신 금색 폴리이미드 다층 단열재를 입혀 은백색 정거장 본체와 뚜렷한 시각 대비를 이룸. 내부에 대추력 궤도제어 주 엔진 4대, 여러 조의 자세제어 스러스터, 연료 탱크, 환경·열제어 핵심 장비를 통합.',
    highlights: [
      '금색 열제어 피복이 태양의 강한 복사를 효과적으로 반사해 최장 반년의 궤도 정박 열평형을 유지',
      '바닥의 주 엔진 4대가 발사 후 신속 자율 궤도 변경으로 정거장을 추격하고 이궤 귀환 감속 점화를 담당',
      '정박 중 계통 연계 케이블로 정거장에서 전력을 받아 자체 배터리와 추진제를 최적 귀환 상태로 유지'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -6.4, 0],
    labelAnchor: [2.0, -8.8, 0]
  },
  {
    id: 'shenzhou-nadir-solar',
    moduleId: 'shenzhou-nadir',
    name: '선저우 주 강성 태양 전지판(17m 날개 폭 · 반경방향)',
    englishName: 'Shenzhou 17m Main Rigid Solar Arrays (Nadir)',
    shortLabel: '선저우 주 태양 전지판',
    category: '유인 우주선 · 태양광 발전',
    metrics: [
      { label: '총 날개 폭', value: '약 17m' },
      { label: '판면 구조', value: '양측 4접이 강성 탄소섬유 기판' },
      { label: '설치 부위', value: '추진 모듈 중단 대칭 구동축' },
      { label: '태양 지향 기구', value: '단자유도 자동 태양 추적 회전' }
    ],
    summary:
      '선저우 추진 모듈 양측에 설치된 한 쌍의 대형 4접이 강성 태양 전지판. 완전 전개 시 총폭 약 17m. 우주선의 독립 랑데부 도킹과 이탈 귀환 단계에 전선 주 전원을 제공하고, 정거장 반경방향 포트 정박 중에도 자세에 따라 수광각을 조정해 보조 급전.',
    highlights: [
      '경량 허니콤 샌드위치 강성 탄소섬유 프레임으로 전개가 빠르고 자세제어 점화 과부하에 강함',
      '각 측이 4개의 광전 하부 패널을 경첩으로 이어 구성하고, 표면에 고신뢰성 우주급 태양전지를 배치',
      '노드 모듈 나디어 포트에 정박할 때 실험 모듈 아래에 위치해 정거장 전체 태양 전지판과 충분한 안전 간격을 유지'
    ],
    stage1Offset: [0, -6.5, 0],
    stage2Offset: [0, -6.6, 3.6],
    labelAnchor: [6.0, -8.6, 0]
  },

  // ===================== 5. 톈저우货运우주선 (3 件) =====================
  {
    id: 'tianzhou-cargo',
    moduleId: 'tianzhou',
    name: '톈저우 완전 기밀 화물 구간과 능동 도킹 기구',
    englishName: 'Tianzhou Pressurized Cargo Module (Ø3.35m)',
    shortLabel: '톈저우 화물 구간',
    category: '우주 택배 · 물자 보급',
    metrics: [
      { label: '최대 직경', value: '3.35 m' },
      { label: '상행 적재', value: '최대 7.4톤(개량형)' },
      { label: '유효 화물 용적', value: '약 22.5m³ 기밀 적재 공간' },
      { label: '정박 포트', value: '톈허 핵심 모듈 후방(+Z) 도킹 포트' }
    ],
    summary:
      '현역 세계 최대 운반력의 화물 우주선 핵심 구간(톈저우 6호 개량형부터 적재 7.4톤). 직경 3.35m 대구경 완전 기밀 설계로 내부에 화물 꾸러미를 구역별로 적재해 승무원에게 수개월 분의 우주식품, 식수, 실험 장비, 선외복 예비품을 운반하고, 임무 종료 후 생활 폐기물을 가득 싣고 재돌입 소각.',
    highlights: [
      '세계 선도적인 적재 비율(50% 초과)로 8개월에 한 번 보급만으로 3인 승무원 운용을 지원',
      '전단에 능동 도킹 기구와 궤도상 추진제 보충 플로팅 액체로 커넥터를 갖춤',
      '2–3시간급 초고속 자율 랑데부 도킹을 지원해 “우주판 순펑 택배”로 불림'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 2.4, 18.6]
  },
  {
    id: 'tianzhou-service',
    moduleId: 'tianzhou',
    name: '톈저우 추진 모듈과 궤도상 추진제 보충 시스템',
    englishName: 'Tianzhou Service Module & Refueling System',
    shortLabel: '톈저우 추진 모듈',
    category: '우주 급유와 궤도제어 지원',
    metrics: [
      { label: '전선 총 길이', value: '10.6m(이륙 중량 약 13.5–14t)' },
      { label: '우주 급유', value: '2톤 초과 액체 추진제 보충 가능' },
      { label: '조합 궤도제어', value: '정거장 전체를 대신해 대추력 궤도 상승 가능' },
      { label: '급전 모선', value: '100V 고압 태양광 배전 시스템' }
    ],
    summary:
      '톈저우 화물 우주선 후미의 비기밀 동력 구간. 대용량 추진제 탱크, 주 엔진 4대, 자세제어 엔진 24대를 내장. 톈허 후방 도킹 포트 정박 중 정거장에 추진제를 자동 보충할 뿐 아니라 직접 점화해 100톤급 정거장 조합체의 궤도 상승이나 우주 파편 회피를 추진 가능.',
    highlights: [
      '조합체의 주요 비상 충돌 회피와 대폭 궤도 상승 기동을 담당하는 명실상부한 “우주 예인선”',
      '고효율 고압 기액 보충 배관으로 여러 차례 반복 가능한 우주 연료 전송을 지원',
      '후미에 여러 조의 주/자세제어 분구와 금색/은색 다층 단열 피복을 통합'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 0, 3.8],
    labelAnchor: [0, 2.2, 23.6]
  },
  {
    id: 'tianzhou-solar',
    moduleId: 'tianzhou',
    name: '톈저우 태양 전지판(14.9m 날개 폭)',
    englishName: 'Tianzhou 14.9m Solar Arrays',
    shortLabel: '톈저우 태양 전지판',
    category: '화물 우주선 발전 시스템',
    metrics: [
      { label: '전개 날개 폭', value: '14.9 m' },
      { label: '양판 면적', value: '약 30m²' },
      { label: '전지 아키텍처', value: '고효율 삼중접합 갈륨비소 반강성 3접이 판' },
      { label: '계통 연계 능력', value: '100V 체제로 정거장 모선과 상호 연결' }
    ],
    summary:
      '톈저우 추진 모듈 양측에 대칭 설치된 3접이 고효율 태양 전지판. 총 전개 폭 14.9m. 자율 비행 중 톈저우의 냉장 화물칸과 유도 항법에 전력을 공급하고, 정거장 정박 후 100V 계통 연계 급전 체계로 핵심 모듈과 에너지를 공유.',
    highlights: [
      '경량 3접이 패널 구조로 전개가 빠르고 창정 7호 로켓 페어링에 적합',
      '톈허 핵심 모듈 및 실험 모듈과 통일된 100V 고압 모선 체제로 양방향 계통 연계 상호 지원',
      '정거장 최후단에 위치해 T자형 빔에서 멀어 차광이 없음'
    ],
    stage1Offset: [0, 0, 11.5],
    stage2Offset: [0, 3.2, 5.4],
    labelAnchor: [5.5, 1.8, 23.2]
  },

  // ===================== 6. 선저우载人우주선 · 前向轮换 (4 件, 3+3 模式) =====================
  {
    id: 'shenzhou-fwd-orbital',
    moduleId: 'shenzhou-fwd',
    name: '선저우 궤도 모듈과 도킹 기구(전방·교대)',
    englishName: 'Shenzhou Orbital Module (Forward Handover)',
    shortLabel: '교대 선저우 궤도 모듈',
    category: '교대 우주선 · 전방 구간',
    metrics: [
      { label: '도킹 포트', value: '톈허 노드 모듈 전방(-Z) 축방향 포트' },
      { label: '구성 상태', value: '“3모듈 3우주선” 궤도 교대' },
      { label: '동시 체류', value: '우주인 6명이 함께 궤도에서 작업' },
      { label: '구간 직경', value: 'Ø 2.25m(소형 태양 전지판 장착)' }
    ],
    summary:
      '궤도 승무원 교대 기간 톈허 노드 모듈 전방 도킹 포트에 정박하는 두 번째 선저우 우주선의 궤도 모듈. 신구 두 3인 승무원이 이 기간 약 5일간 함께 궤도에서 근무하며 정거장 열쇠 인계와 궤도 실험 상태 인도를 마치면, 이전 승무원이 다른 선저우를 타고 지구로 귀환.',
    highlights: [
      '정거장 비행 정전방 방향으로 축방향 랑데부 도킹을 실시해 웅장한 “3모듈 3우주선” 전성기 구성을 형성',
      '두 선저우의 궤도 체류 중 우주인 6명에게 이중의 독립 비상 귀환 수송력을 보장',
      '반경방향 선저우와 동일 구조로, 전단 능동 도킹 기구가 노드 모듈 전방 포트에 정확히 체결'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, 0],
    labelAnchor: [0, 2.0, -3.3],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-reentry',
    moduleId: 'shenzhou-fwd',
    name: '선저우 귀환 모듈(전방·교대)',
    englishName: 'Shenzhou Reentry Capsule (Forward Handover)',
    shortLabel: '교대 선저우 귀환 모듈',
    category: '교대 우주선 · 귀환 조종실',
    metrics: [
      { label: '최대 직경', value: '2.5m(높이 2.0m)' },
      { label: '승무원 편성', value: '3명(새로 도착한 교대 승무원)' },
      { label: '공기역학 구성', value: '종형 뭉툭한 역원추형' },
      { label: '정박 기간', value: '약 6개월 궤도 근무' }
    ],
    summary:
      '전방 교대 선저우 우주선의 유인 귀환 모듈. 새로운 우주인 3명을 태우고 도착해 인계한 뒤 반년간 정거장에 계속 정박하다가, 다음 승무원이 도착해 교대를 마치면 승무원을 태우고 지상 착륙장으로 귀환.',
    highlights: [
      '내고온 소실 바닥과 양방향 기밀창으로 승무원이 대기 재돌입 통신 두절 구간을 안전하게 통과하도록 보장',
      '조종실 내부에 3연 맞춤형 완충 좌석과 일체형 터치 종합 계기판을 배치',
      '궤도상 정기 누기밀 점검, 전원 순회 점검, 비상 신속 활성화를 지원'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, -3.2],
    labelAnchor: [0, 2.0, -5.8],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-service',
    moduleId: 'shenzhou-fwd',
    name: '선저우 추진 모듈(전방·교대)',
    englishName: 'Shenzhou Service Module (Forward Handover)',
    shortLabel: '교대 선저우 추진 모듈',
    category: '교대 우주선 · 동력 구간',
    metrics: [
      { label: '최대 직경', value: '2.8 m' },
      { label: '단열 피복', value: '금색 다층 단열 포일(MLI)' },
      { label: '추진 구성', value: '주 엔진 4대 + 다수 자세제어 엔진' },
      { label: '임무 역할', value: '입궤 궤도 변경과 반년 후 이궤 감속' }
    ],
    summary:
      '전방 교대 선저우 우주선의 후미 동력·에너지 구간. 금색 MLI 열제어 필름을 덮고 주 궤도제어 엔진 4대와 연료 탱크를 장착해 교대 승무원을 정거장 전방 도킹 회랑으로 신속히 보내고, 반년 후 정밀 귀환 감속을 수행.',
    highlights: [
      '금색 다층 방열 포일이 정거장 영풍면에 장기 노출되는 추진 시스템에 뛰어난 열제어를 제공',
      '4기 병렬 주 엔진 이중화 설계로 고신뢰성 이궤 귀환 감속을 보장',
      '궤도 랑데부 레이더 응답기와 측제어 통신 어레이를 자체 탑재'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 0, -6.4],
    labelAnchor: [0, 2.2, -8.8],
    handoverOnly: true
  },
  {
    id: 'shenzhou-fwd-solar',
    moduleId: 'shenzhou-fwd',
    name: '선저우 주 강성 태양 전지판(17m · 전방 교대)',
    englishName: 'Shenzhou 17m Main Solar Arrays (Forward)',
    shortLabel: '교대 선저우 주 태양 전지판',
    category: '교대 우주선 · 에너지 시스템',
    metrics: [
      { label: '총 날개 폭', value: '약 17m' },
      { label: '전개 방위', value: '±X 수평으로 전개해 실험 모듈에서 확실히 이격' },
      { label: '구조 형태', value: '양측 4접이 강성 탄소섬유 전지판' },
      { label: '단축 추적', value: '태양광 각도를 자동 추적' }
    ],
    summary:
      '전방 교대 선저우 우주선의 한 쌍의 17m 날개 폭 강성 주 태양 전지판. 톈허 노드 모듈 전방 약 8.6m에 위치해 좌우의 원톈, 멍톈 실험 모듈과 함께 앞서가고 층층이 어우러진 우주선 군집 윤곽을 이룸.',
    highlights: [
      '4접이 강성 패널 구조가 견고해 후방 55m 유연 거대 전지판과 뚜렷한 세대 공학 대비를 이룸',
      '노드 모듈 전방에 정박할 때 좌우현으로 전개해 실험 모듈과 6.5m 이상의 안전 거리를 유지',
      '궤도상 페더링 자세 조정을 지원해 저지구궤도 영풍 공기 저항을 줄임'
    ],
    stage1Offset: [0, 0, -7.8],
    stage2Offset: [0, 3.2, -6.6],
    labelAnchor: [6.0, 1.5, -8.6],
    handoverOnly: true
  }
];

export const PART_CATALOG_MAP = new Map<string, PartCatalogEntry>(
  PART_CATALOG.map((entry) => [entry.id, entry])
);
