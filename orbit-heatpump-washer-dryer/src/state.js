export const clampExplosion = value => Number.isFinite(Number(value)) ? Math.max(0, Math.min(100, Number(value))) : 0;
export const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const views = {
  assembled: { explosion: 0, shell: true, flow: false, title: '완전한 형태', description: '복잡함을 단순함으로.' },
  exploded: { explosion: 62, shell: true, flow: false, title: '층별 분해', description: '구조를 따라가며 모든 세부를 읽어 보세요.' },
  cutaway: { explosion: 18, shell: false, flow: false, title: '내부 분해', description: '외장을 걷어 내고 정밀한 기계 세계로 들어가 보세요.' },
  thermal: { explosion: 25, shell: false, flow: true, title: '히트펌프 순환', description: '두 개의 독립 회로가 열을 순환 재사용합니다.' },
};
export const viewState = id => ({ ...(views[id] || views.exploded) });
export const PART_INFO = {
  drum: { index: '03', name: '정밀 스테인리스 내통', en: 'STAINLESS STEEL DRUM', description: '촘촘한 구멍으로 물과 공기가 지나갑니다. 세 개의 리프터가 옷감을 들어 올려 회전 속에 낙하, 세탁, 고른 건조를 완성합니다. 내통과 외통 사이에는 물 흐름과 회전 공간이 남겨져 있습니다.', specs: [['재질', '브러시드 스테인리스'], ['구조', '천공 통벽 · 삼익 리프터']] },
  heatpump: { index: '07', name: '폐쇄 루프 히트펌프 시스템', en: 'CLOSED-LOOP HEAT PUMP', description: '압축기가 밀폐된 냉매 순환을 구동합니다. 증발기가 먼저 젖은 공기를 식혀 수분을 응결시키고, 응축기가 열을 마른 공기에 돌려줍니다. 뜨거운 바람은 드럼으로 돌아가 옷감의 수분을 계속 빼앗습니다.', specs: [['냉매 회로', '압축 → 방열 → 교축 → 흡열'], ['공기 회로', '제습 → 재가열 → 순환']] },
  motor: { index: '04', name: '직결 인버터 모터', en: 'DIRECT DRIVE MOTOR', description: '외통 뒤쪽에 동축으로 배치되어 로터가 토크를 드럼에 직접 전달합니다. 구리 권선, 고정자 톱니, 회전자 자석 링이 세탁 반전과 고속 탈수를 함께 제어합니다.', specs: [['구동 방식', '동축 직결'], ['보이는 구조', '구리 권선 · 고정자 · 회전자']] },
  door: { index: '01', name: '복합 도어 어셈블리', en: 'MULTI-LAYER PORTHOLE', description: '금속 트림 링, 짙은 하중 프레임, 곡면 관찰창이 겹쳐 완전한 도어를 이룹니다. 안쪽 탄성 도어 씰은 고정 패널과 서스펜션 외통을 이어 진동을 흡수하고 밀봉을 유지합니다.', specs: [['구성', '금속 / 유리 / 탄성 씰'], ['연결', '측면 힌지 · 안전 도어 잠금']] },
  control: { index: '08', name: '스마트 제어 어셈블리', en: 'CONTROL & DOSING', description: '패널 뒤의 제어 회로가 모터, 온도 센서, 구동 부품을 잇습니다. 독립 세제함은 급수 경로를 통해 세제를 외통으로 보내며 건조 공기 회로와 분리되어 있습니다.', specs: [['제어', '디스플레이 인터랙션 · 센서 조절'], ['투입', '독립 세제 통로']] },
  cabinet: { index: '10', name: '모듈식 금속 본체', en: 'MODULAR ENCLOSURE', description: '절곡 측판, 배판, 보강 섀시가 외부 프레임을 이룹니다. 상단 스프링, 하단 댐퍼, 카운터웨이트가 함께 외통의 움직임을 억제해 기계 진동을 본체 안에 가둡니다.', specs: [['표면', '새틴 금속 코팅'], ['지지', '스프링 서스펜션 · 댐퍼 감쇠']] },
  tub: { index: '05', name: '서스펜션 외통', en: 'SUSPENDED OUTER TUB', description: '외통은 세탁수를 담고 내통 베어링을 지지합니다. 보강 리브가 셸 강성을 높이고, 앞뒤 셸은 체결구로 연결되며, 서스펜션 구조는 탈수 시 동적 변위를 위한 여유를 남깁니다.', specs: [['구조', '분할 셸 · 원주 보강 리브'], ['기능', '저수 · 지지 · 감쇠']] },
  gasket: { index: '02', name: '유연한 도어 씰', en: 'FLEXIBLE BELLOWS SEAL', description: '여러 겹의 유연한 주름 링이 외통과 전면 패널을 잇습니다. 세탁수 넘침을 막으면서 서스펜션 통이 작동 중 제한된 변위를 갖도록 허용합니다.', specs: [['재질', '탄성체'], ['구조', '다주름 링 씰']] },
  suspension: { index: '06', name: '서스펜션 감쇠 시스템', en: 'SUSPENSION & DAMPING', description: '상단 코일 스프링이 통의 무게를 받치고, 하단 경사 댐퍼가 진폭을 억제합니다. 카운터웨이트와 보강 섀시가 안정된 하중 시스템을 이룹니다.', specs: [['상부', '이중 스프링 서스펜션'], ['하부', '경사 댐퍼 지지']] },
  pump: { index: '09', name: '배수와 필터 어셈블리', en: 'DRAIN & FILTRATION', description: '외통 바닥의 집수관이 배수 펌프로 이어지고, 필터가 큰 이물질을 모읍니다. 건조 제습으로 생긴 응축수는 독립 배관을 통해 배수 시스템으로 합류합니다.', specs: [['흐름', '집수 → 여과 → 배출'], ['유지보수', '전면 필터 점검구']] },
  inlet: { index: '11', name: '냉수 급수구와 급수 밸브', en: 'COLD WATER INLET & VALVE', description: '등판 위쪽의 파란 나사 연결구가 외부 냉수관과 이어집니다. 내장 필터가 불순물을 걸러 내고, 전자 급수 밸브가 급수를 제어해 파란 급수관을 거쳐 세제함으로, 다시 외통으로 흘립니다. 히트펌프 냉매 회로와는 서로 독립적입니다.', specs: [['위치', '등판 위쪽 · 파란 연결구'], ['수로', '급수 밸브 → 투입함 → 외통']] },
  outlet: { index: '12', name: '배수 출구와 배수 호스', en: 'DRAIN OUTLET & HOSE', description: '배수 펌프가 기내 호스로 등판 아래쪽 출구에 연결되고, 바깥 주름 호스가 세탁 폐수를 기체 밖으로 배출합니다. 클램프와 고무 커버가 연결부를 보호합니다. 외부 배출 호스의 들어 올림과 고정은 배치 예시일 뿐 실제 기종의 설치 요건을 대신하지 않습니다.', specs: [['위치', '등판 아래쪽 · 회색 주름관'], ['수로', '배수 펌프 → 출구 → 외부 배출 호스']] },
  waterlines: { index: '13', name: '세탁 급배수 배관', en: 'WASH-WATER CIRCUIT', description: '파란 가는 관이 급수 밸브와 세제함을 잇고, 더 굵은 호스가 세제함을 외통에 연결합니다. 또 다른 호스가 배수 펌프와 등판 출구를 잇습니다. 펼칠 때 호스는 예시로 늘어나며 포트 연결 관계를 읽기 좋게 유지할 뿐 실제 분해 작업이 아닙니다.', specs: [['급수', '파란 급수관'], ['배수', '회색 유연 호스']] },
};
