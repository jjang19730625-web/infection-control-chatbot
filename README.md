# 감염관리 대응 챗봇

대한민국 의료기관을 위한 감염관리 전문 챗봇입니다.
「감염병의 예방 및 관리에 관한 법률」 및 질병관리청(KDCA) 지침을 기반으로 합니다.

## 주요 기능

- **법정감염병 신고기준** — 1·2·3·4급 감염병 신고 시기 및 방법
- **감염병별 대응책** — MERS, 결핵, MRSA, CRE, 노로바이러스 등 상세 대응
- **보호구(PPE) 안내** — 착용 순서, 제거 순서, 전파경로별 보호구 기준
- **격리기준** — 접촉주의·비말주의·공기주의, 감염병별 격리 해제 기준
- **관리법** — 환경소독, 손위생, 표준주의지침

## 설치 및 실행

```bash
# 1. 의존성 설치
npm install

# 2. 환경 변수 설정
cp .env.example .env
# .env 파일을 열어 ANTHROPIC_API_KEY 입력

# 3. 서버 실행
npm start

# 개발 모드 (자동 재시작)
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

## 환경 변수

| 변수명 | 설명 |
|--------|------|
| `ANTHROPIC_API_KEY` | Anthropic API 키 ([발급](https://console.anthropic.com)) |
| `PORT` | 서버 포트 (기본값: 3000) |

## 기술 스택

- **Backend**: Node.js + Express
- **AI**: Claude (Anthropic) via `@anthropic-ai/sdk`
- **Frontend**: HTML + CSS + Vanilla JS

## 지식 기반

- 법정감염병 1·2·3·4급 분류 및 신고기준
- 전파경로별 추가주의 (공기·비말·접촉주의)
- 주요 감염병(MERS, 결핵, COVID-19, MRSA, VRE, CRE 등) 상세 지침
- PPE 착용·제거 순서
- 감염병별 격리 해제 기준

## 면책사항

본 챗봇은 참고용 정보를 제공합니다. 임상적 판단은 반드시 감염관리 전문의 또는 감염관리간호사와 상담하시기 바랍니다.
최신 지침은 [질병관리청 공식 홈페이지](https://www.kdca.go.kr)를 확인하세요.
