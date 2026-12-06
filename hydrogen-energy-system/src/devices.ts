import type { Simulation } from './simulation';
import type { Carrier } from './palette';

export interface Device {
  id: string;
  name: string;
  english: string;
  code: string;
  carrier: Carrier;
  position: [number, number];
  labelHeight: number;
  formula: string;
  description: string;
  values: (s: Simulation) => [string, number, string][];
}

export const devices: Device[] = [
  { id: 'solar', name: '태양광 발전 어레이', english: 'PHOTOVOLTAIC ARRAY', code: 'PV-01', carrier: 'electricity', position: [-14, -8], labelHeight: 2.8, formula: '태양 복사 → 전기', description: '900 kWp 태양광 어레이. 일사량과 주변 온도가 함께 출력에 영향을 주며, 온도 계수는 -0.4%/°C.', values: s => [['발전 출력', s.pv, 'kW'], ['정격 용량', 900, 'kWp'], ['부하율', s.pv / 9, '%']] },
  { id: 'wind', name: '풍력 발전기', english: 'WIND TURBINES', code: 'WT-01', carrier: 'electricity', position: [-21, -9], labelHeight: 9, formula: '풍력 → 전기', description: '300 kW 풍력기 2대. 3 m/s 컷인, 12 m/s 정격, 25 m/s 컷아웃, 출력은 3차 곡선 적용.', values: s => [['발전 출력', s.wind, 'kW'], ['정격 용량', 600, 'kW'], ['부하율', s.wind / 6, '%']] },
  { id: 'electrolyzer', name: 'PEM 전해 수소 생산', english: 'PEM ELECTROLYZER', code: 'EL-01', carrier: 'hydrogen', position: [-2, -8], labelHeight: 3.7, formula: '전기 + 물 → 수소 + 산소 + 방열', description: '재생 전력 잉여분을 우선해 수소를 생산. 순효율 68%(보조 설비 포함, LHV). 저장 탱크가 가득 차면 자동 정지.', values: s => [['입력 전력', s.electrolyzer, 'kW'], ['수소 생산 속도', s.hydrogenKgPerHour, 'kg/h'], ['시스템 효율 · LHV', 68, '%'], ['방열 손실', s.electrolysisLoss, 'kW']] },
  { id: 'storage', name: '고압 수소 저장 탱크', english: 'HYDROGEN STORAGE', code: 'HS-01', carrier: 'hydrogen', position: [9, -9], labelHeight: 5.5, formula: '전해 수소 생산 → 저장 → 연료전지', description: '4,000 kWh 수소 저장 용량, 수소 저위발열량 33.33 kWh/kg 기준 환산. 재고는 시뮬레이션 시간으로 적분.', values: s => [['저장 수소 에너지', s.nextStored, 'kWh'], ['저장 수소 질량', s.nextStored / 33.33, 'kg'], ['재고 비율', s.nextStored / 40, '%'], ['순 충전 출력', s.hydrogenDelta, 'kW']] },
  { id: 'fuelcell', name: '수소 연료전지', english: 'HYDROGEN FUEL CELL', code: 'FC-01', carrier: 'hydrogen', position: [19, -8], labelHeight: 3.4, formula: '수소 + 산소 → 전기 + 열 + 물', description: '전기 효율 52%, 회수 열효율 32%, 나머지 16%는 방열. 재생 전력이 부족할 때 방전하며 저장 수소 재고 제약을 받음.', values: s => [['발전 출력', s.fuelElectric, 'kW'], ['회수 열출력', s.fuelHeat, 'kW'], ['수소 입력 · LHV', s.fuelHydrogen, 'kW'], ['방열 손실', s.fuelLoss, 'kW']] },
  { id: 'gas', name: '천연가스 조정 스테이션', english: 'NATURAL GAS INLET', code: 'NG-01', carrier: 'gas', position: [-20, 5], labelHeight: 3.1, formula: '천연가스 배관망 → 조정 → 열병합발전', description: '외부 천연가스 공급, 저위발열량 출력으로 계량. 모델은 천연가스를 전기로 직접 간주하지 않음.', values: s => [['가스 입력 · LHV', s.chpGas, 'kW'], ['환산 가스량', s.chpGas / 9.7, 'Nm³/h']] },
  { id: 'chp', name: '가스 열병합발전', english: 'COMBINED HEAT & POWER', code: 'CHP-01', carrier: 'heat', position: [-10, 4], labelHeight: 5.2, formula: '천연가스 → 전기 36% + 열 46% + 손실 18%', description: '가스 내연기관이 발전기를 구동하고, 배기가스와 실린더 재킷 잔열을 회수해 난방과 흡수식 냉각에 사용. 열과 전기는 각각 모선으로 입력.', values: s => [['출력 전력', s.chpElectric, 'kW'], ['회수 열출력', s.chpHeat, 'kW'], ['가스 입력', s.chpGas, 'kW'], ['종합 효율', 82, '%']] },
  { id: 'heatpump', name: '공기열원 히트펌프', english: 'AIR SOURCE HEAT PUMP', code: 'HP-01', carrier: 'heat', position: [0, 5], labelHeight: 3.2, formula: '전기 + 환경 열 → 난방', description: '난방 부하 부족분을 보충. COP는 기온에 따라 변하고 환경 흡열은 에너지 수지에 별도 계상되므로 난방 출력이 소비 전력보다 클 수 있음.', values: s => [['난방 출력', s.heatPumpHeat, 'kW'], ['입력 전력', s.heatPumpElectric, 'kW'], ['환경 흡열', s.ambientHeat, 'kW'], ['난방 COP', s.heatPumpCOP, '']] },
  { id: 'chiller', name: '복합 냉각 유닛', english: 'HYBRID COOLING PLANT', code: 'CL-01', carrier: 'cold', position: [9, 5], labelHeight: 3.3, formula: '잔열 → 흡수식 냉각 / 전기 → 압축식 냉각', description: '흡수식 COP 0.72, 압축식 COP는 기온에 따라 변동. 냉량은 사용자 측에서 제거한 열이며, 응축 배열은 냉량과 구동 에너지를 포함.', values: s => [['총 냉방 출력', s.coldLoad, 'kW'], ['잔열 구동 냉각', s.absorptionCold, 'kW'], ['전기 구동 냉각', s.chillerCold, 'kW'], ['압축식 COP', s.chillerCOP, '']] },
  { id: 'load', name: '종합 에너지 센터', english: 'CAMPUS ENERGY LOAD', code: 'LD-01', carrier: 'electricity', position: [19, 7], labelHeight: 6.6, formula: '전기 모선 + 온수 배관망 + 냉수 배관망 → 사용자', description: '단지 건물의 전기, 열, 냉방 부하는 독립 조절 가능. 전력망과 양방향 교환으로 전력 부족 또는 잉여를 평형.', values: s => [['전기 부하', s.electricLoad, 'kW'], ['열 부하', s.heatLoad, 'kW'], ['냉방 부하', s.coldLoad, 'kW'], ['전력망 순 구매 전력', s.grid, 'kW']] },
];
