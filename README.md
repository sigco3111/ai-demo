# AI Demo Collection (한국어판)

> 이 저장소는 [fanhuayishiy/ai-demo](https://github.com/fanhuayishiy/ai-demo)(MIT 라이선스)를 포크해 **갤러리 첫 화면을 한국어로 옮긴 버전**입니다. 원작자의 저작권 표시와 LICENSE는 그대로 유지합니다.

AI가 만든 인터랙티브 3D 프런트엔드 데모 49개를 모은 갤러리입니다. 3D 장면, 디지털 트윈, 기계 분해 모델, 웹 미니 게임이 들어 있고, 프로젝트마다 소스와 실행 방법, 생성 프롬프트가 함께 있습니다.

- 한국어 갤러리 (GitHub Pages): https://sigco3111.github.io/ai-demo/
- 원본 갤러리 (중국어): https://fanhuayishiy.github.io/ai-demo/
- 원본 저장소: https://github.com/fanhuayishiy/ai-demo
- 원본 README (중국어): [README.zh.md](./README.zh.md)

## 한글화 범위

| 구분 | 상태 |
| --- | --- |
| 갤러리 첫 화면 (`index.html`): 제목, 검색, 정렬, 필터, 프로젝트 이름과 설명, 버튼, 안내 문구 | 한국어로 번역 |
| 이 README | 한국어로 새로 작성 (원본은 `README.zh.md`) |
| 개별 데모 화면 안의 문구 (프로젝트 폴더 안의 HTML/JS) | **한국어 번역 진행 중**. 완료: mochi-foundry, theropod-skeleton-hall, molten-salt-tower, data-center-dashboard, offshore-marine-ranch, largo-piano, iphone-duo, hydrogen-energy-system, sanfang-qixiang-atlas, atelier-104, habitat-interactive-home, modular-fire-response, agras-t50-teardown, orbit-heatpump-washer-dryer (14개) |
| 프로젝트별 README와 생성 프롬프트 | 원문(중국어) 그대로 |
| 전체 프로젝트 이름 중 영문 고유 명칭 | 원문 유지 |

개별 데모는 절차 없이 바로 열리는 정적 페이지가 대부분이라, 갤러리에서 카드를 눌러 들어가면 그대로 실행됩니다. 데모 내부 한국어화는 데모 단위로 순차 진행 중입니다.

## 로컬 실행

원본과 같습니다. 저장소를 받은 뒤 정적 서버로 루트를 열면 됩니다.

```bash
git clone https://github.com/sigco3111/ai-demo.git
cd ai-demo
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 열기
```

일부 프로젝트(React/Vite 기반)는 `dist/` 폴더에 빌드 결과가 포함돼 있어서 별도 빌드 없이 볼 수 있습니다. 소스를 고치려면 각 프로젝트 폴더의 README(중국어)를 참고하세요.

## 라이선스와 출처

- 원작: fanhuayishiy, MIT License ([LICENSE](./LICENSE))
- 한국어판 번역: sigco3111 (갤러리 첫 화면과 이 README)
- 일부 프로젝트는 외부 작품(원신, NASA, Apple 등)을 모티브로 한 팬 데모이며, 해당 상표와 저작권은 각 권리자에게 있습니다.
