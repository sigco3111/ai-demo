# AI Demo Collection (한국어판)

> [fanhuayishiy/ai-demo](https://github.com/fanhuayishiy/ai-demo)(MIT 라이선스)를 포크해 갤러리 화면과 데모 내부 UI를 한국어로 옮긴 한글화 버전입니다. 원작자의 저작권 표시와 LICENSE는 그대로 유지합니다.

AI가 만든 인터랙티브 3D 프런트엔드 데모 **52개**를 모은 갤러리입니다. 3D 장면, 디지털 트윈, 기계 분해 모델, 웹 미니 게임이 들어 있고, 프로젝트마다 소스와 실행 방법, 생성 프롬프트가 함께 있습니다.

**▶ 바로 보기: https://sigco3111.github.io/ai-demo/**

![한국어 갤러리 첫 화면](docs/screenshots/gallery.jpg)

## 링크

- 한국어 갤러리 (GitHub Pages): https://sigco3111.github.io/ai-demo/
- 원본 갤러리 (중국어): https://fanhuayishiy.github.io/ai-demo/
- 원본 저장소: https://github.com/fanhuayishiy/ai-demo
- 원본 README (중국어): [README.zh.md](./README.zh.md)

## 주요 기능

- **한국어 갤러리**: 제목, 검색, 정렬, 필터, 프로젝트 이름과 설명, 버튼, 안내 문구가 모두 한국어입니다.
- **52개 데모**: 카드를 누르면 별도 설치 없이 브라우저에서 바로 실행됩니다.
- **검색과 필터**: 프로젝트 이름, 기술 태그, 사용한 AI 모델로 검색하고 분류별로 걸러 볼 수 있습니다.
- **데모 내부 한글화**: 아래 21개 데모는 화면 안의 UI, 안내문, 오류 메시지까지 한국어로 옮겼습니다.
- **프로젝트별 자료**: 각 데모 폴더에 소스, 실행 방법, 생성 프롬프트(중국어 원문)가 있습니다.

## 실행 화면

모든 스크린샷은 배포된 한국어판(https://sigco3111.github.io/ai-demo/)을 헤드리스 Chrome으로 직접 캡처한 것입니다.

| | |
| --- | --- |
| ![Mochi Foundry](docs/screenshots/mochi-foundry.jpg) | ![Atelier 104](docs/screenshots/atelier-104.jpg) |
| **Mochi Foundry** (별빛 공방·장인판) | **Atelier 104** (기계식 키보드 스튜디오) |
| ![Starship Atlas](docs/screenshots/starship-atlas.jpg) | ![Agras T50 분해](docs/screenshots/agras-t50-teardown.jpg) |
| **Starship Atlas** (스타십 15차 비행) | **Agras T50 분해 아카이브** |
| ![데이터센터 운영](docs/screenshots/data-center-dashboard.jpg) | ![수소 에너지 디지털 트윈](docs/screenshots/hydrogen-energy-system.jpg) |
| **데이터센터 룸 운영 상황** | **종합 에너지 디지털 트윈** |
| ![Ocean Shallows](docs/screenshots/ocean-shallows.jpg) | |
| **Ocean Shallows** (얕은 바다) | |

## 한글화 범위

| 구분 | 상태 |
| --- | --- |
| 갤러리 첫 화면 (`index.html`): 제목, 검색, 정렬, 필터, 프로젝트 이름과 설명, 버튼, 안내 문구, 공유 위젯 | 한국어로 번역 |
| 이 README | 한국어로 새로 작성 (원본은 `README.zh.md`) |
| 개별 데모 화면 안의 문구 | **21개 완료**: mochi-foundry, theropod-skeleton-hall, molten-salt-tower, data-center-dashboard, offshore-marine-ranch, largo-piano, iphone-duo, hydrogen-energy-system, sanfang-qixiang-atlas, atelier-104, habitat-interactive-home, modular-fire-response, agras-t50-teardown, orbit-heatpump-washer-dryer, smart-traffic-intersection, tyrant-rex, starship-atlas, sunset-flight-study, boeing-787-digital-twin, ocean-shallows, tiangong-space-station |
| 나머지 31개 데모 내부 문구 | 원문 그대로 (순차 진행) |
| 프로젝트별 README와 생성 프롬프트 | 원문(중국어) 그대로 |
| 영문 고유 명칭 | 원문 유지 |

## 실행 방법

### 온라인
위 Pages 주소를 열고 카드를 누르면 됩니다.

### 로컬
저장소를 받은 뒤 정적 서버로 루트를 열면 됩니다.

```bash
git clone https://github.com/sigco3111/ai-demo.git
cd ai-demo
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기
```

React/Vite 기반 프로젝트는 `dist/` 폴더에 빌드 결과가 포함돼 있어서 별도 빌드 없이 볼 수 있습니다. 소스를 고치려면 각 프로젝트 폴더의 README(중국어)를 참고하세요.

갤러리 테스트와 Pages 빌드 (Node.js 22 이상):

```bash
npm ci
npm test
npm run build:pages
```

## 기술 구성

- **언어/형식**: HTML, CSS, JavaScript(ES 모듈). 갤러리는 정적 페이지입니다.
- **3D**: 대부분의 데모가 [Three.js](https://threejs.org/) 기반이며, 일부는 WebGL2/GLSL 셰이더나 Canvas를 직접 씁니다.
- **UI 프레임워크**: 일부 데모는 React와 Vite로 빌드합니다. 해당 데모의 `package.json`에 `react`, `@react-three/fiber`, `@react-three/drei`, `recharts`, `lucide-react` 등이 선언돼 있습니다.
- **갤러리 의존성**: `html2canvas`(공유 카드 캡처), `qrcode-generator`, `parse5`. 테스트는 `node --test`와 `jsdom`, `jsqr`을 씁니다.
- **동작 방식**: 루트 `index.html`의 카드 목록이 곧 발행 순서이며, `scripts/prepare-pages.mjs`가 카드 순서대로 각 데모의 미리보기를 찾아 Pages 산출물을 만듭니다. `assets/gallery-controls.js`가 검색과 필터를, `shared/`가 공유 위젯과 방문수 표시를 맡습니다.
- **배포**: `.github/workflows/pages.yml`이 `main` 푸시마다 `npm test`와 `npm run build:pages`를 실행한 뒤 GitHub Pages에 올립니다.

### 폴더 구조

```text
ai-demo/
├─ index.html            # 갤러리 첫 화면 (한국어)
├─ assets/               # 갤러리 스크립트, 썸네일
├─ shared/               # 공유 위젯, 방문수, 공유 카드
├─ scripts/              # Pages 빌드, 프로젝트 추가 스크립트
├─ tests/                # 갤러리/빌드 테스트
├─ stats/                # 방문 통계 페이지
├─ docs/                 # 유지보수 문서, 스크린샷
├─ <demo-name>/          # 데모 52개 (각자 index.html 또는 dist/)
├─ README.zh.md          # 원본 README (중국어)
└─ LICENSE
```

## 라이선스와 출처

- 원작: fanhuayishiy, MIT License ([LICENSE](./LICENSE))
- 한국어판 번역: sigco3111 (갤러리, 위 21개 데모 내부, 이 README)
- 일부 프로젝트는 외부 작품(원신, NASA, Apple 등)을 모티브로 한 팬 데모이며, 해당 상표와 저작권은 각 권리자에게 있습니다.
