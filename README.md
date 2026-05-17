# HueFlow — 알고리즘으로 설계하는 컬러 조합과 그래디언트

![메인 화면](public/readme/screenshot-main.png)

자연어 입력으로 팔레트를 생성하고, 컬러 하모니·그래디언트·테마를 한 화면에서 다루는 프리미엄 디자이너 도구입니다. Next.js 16 App Router + React 19 위에서 Tailwind v4와 styled-components를 함께 쓰며, Google Gemini API로 AI 테마를 즉석에서 생성합니다.

---

## 핵심 기능

- **Color Harmony Generator** — Hex / RGB / HSL / HSB 입력 → Complementary, Analogous, Triadic, Split-complementary, Tetradic, Monochromatic 6가지 조화 알고리즘으로 5색 팔레트 실시간 생성
- **AI Theme Search** — "Jeju Island Sea", "Cyberpunk City", "제주 바다" 같은 자연어 → Gemini가 5색 팔레트 응답 (실패 시 22종 프리셋 키워드 매칭으로 자동 폴백)
- **Gradient Lab** — 다중 color stop, angle slider, 라이브 미리보기, `linear-gradient(...)` CSS 원클릭 복사
- **My Collection** — LocalStorage 기반 즐겨찾기. 팔레트·그래디언트 분리 보관, Heart 토글로 저장/해제
- **다크/라이트 테마** — `next-themes` 기반 자동 시스템 감지, 토글, 글래스모피즘 효과 양쪽 모두 지원
- **WCAG 대비 보장** — `getContrastColor()`로 모든 칩에 4.5:1 이상 대비 텍스트 자동 배치
- **반응형** — Desktop 그리드 / Mobile 하단 네비게이션

---

## 기술 스택

| 영역 | 라이브러리 |
|------|----------|
| 프레임워크 | Next.js 16.2.6 (App Router, Turbopack) |
| 런타임 | React 19, Node 18+ |
| 언어 | TypeScript 5.7 (strict) |
| 스타일 | Tailwind CSS v4 + styled-components 6 |
| 디자인 시스템 | shadcn/ui (Radix primitives) |
| 애니메이션 | Framer Motion 12 |
| 폼/검증 | React Hook Form + Zod |
| 토스트 | sonner |
| AI | `@google/genai` (Gemini 2.5 Flash) |
| 패키지 매니저 | pnpm 11 |

---

## 빠른 시작

### 1. 의존성 설치

```bash
pnpm install
```

> pnpm 11은 신뢰되지 않은 패키지의 빌드 스크립트를 차단합니다. 본 프로젝트의 `pnpm-workspace.yaml`에 `@google/genai`, `protobufjs`, `sharp`가 허용 목록으로 등록되어 있어 별도 조치 없이 동작합니다.

### 2. 환경 변수

프로젝트 루트에 `.env.local` 생성:

```env
GEMINI_API_KEY=여기에_API_키_붙여넣기
```

- 키 발급: [Google AI Studio](https://aistudio.google.com/apikey) (Google 계정만 있으면 무료, 신용카드 불필요)
- 무료 한도: 15 RPM, 약 1,500 req/일
- 키가 없어도 앱은 정상 동작 — AI 호출이 실패하면 자동으로 키워드 매칭 프리셋으로 폴백됩니다.

### 3. 개발 서버

```bash
pnpm run dev
```

http://localhost:3000 접속.

### 4. 프로덕션 빌드

```bash
pnpm run build
pnpm run start
```

---

## 폴더 구조

기능(Feature) 단위로 분리되어 있습니다.

```
hueflow/
├── app/                              # Next.js App Router
│   ├── api/
│   │   └── ai-theme/route.ts         # Gemini 호출 서버 라우트
│   ├── collection/page.tsx           # 저장된 팔레트/그래디언트 보기
│   ├── globals.css                   # Tailwind v4 + OKLCH 토큰
│   ├── layout.tsx                    # 루트 레이아웃 (Provider 조립)
│   └── page.tsx                      # 메인 (Hero + 3개 도구 그리드)
│
├── components/
│   ├── ui/                           # shadcn/ui primitive 컴포넌트
│   ├── layout/
│   │   ├── header.tsx                # 데스크탑 헤더
│   │   └── mobile-nav.tsx            # 모바일 하단 네비
│   ├── color-input/
│   │   └── color-input.tsx           # 컬러 하모니 생성기
│   ├── ai-theme/
│   │   └── ai-theme.tsx              # AI 테마 검색
│   ├── gradient/
│   │   └── gradient-builder.tsx      # 그래디언트 빌더
│   ├── collection/
│   │   └── palette-card.tsx          # 저장된 카드 UI (Palette/Gradient)
│   ├── theme-provider.tsx            # next-themes 래퍼
│   └── styled-components-registry.tsx # SSR 스타일 시트 레지스트리
│
├── hooks/
│   ├── use-mobile.ts                 # 미디어 쿼리 훅
│   ├── use-storage.ts                # LocalStorage 팔레트/그래디언트 관리
│   └── use-toast.ts                  # 토스트 헬퍼
│
├── lib/
│   ├── color-utils.ts                # HEX↔RGB↔HSL↔HSB 변환, 하모니, AI, 대비
│   └── utils.ts                      # cn() 유틸
│
├── public/                           # 정적 자산 (아이콘 등)
├── next.config.mjs                   # styled-components SWC 플러그인 ON
├── pnpm-workspace.yaml               # pnpm 11 allowBuilds 설정
├── postcss.config.mjs                # @tailwindcss/postcss
├── tsconfig.json                     # paths: @/* → ./*
└── components.json                   # shadcn 설정
```

---

## 스크립트

| 명령 | 설명 |
|------|-----|
| `pnpm run dev` | Turbopack 개발 서버 (http://localhost:3000) |
| `pnpm run build` | 프로덕션 번들 생성 |
| `pnpm run start` | 빌드 결과 서빙 |
| `pnpm run lint` | ESLint (현재 설정 파일 없음 — 필요 시 `next lint`로 교체) |

---

## API 레퍼런스

### `POST /api/ai-theme`

**요청**
```json
{ "prompt": "Jeju Island Sea" }
```
- `prompt`: 문자열 (1–200자, 200자 초과는 서버에서 절단)

**성공 응답 (200)**
```json
{ "colors": ["#0077B6", "#00B4D8", "#48CAE4", "#90E0EF", "#CAF0F8"] }
```
- 정확히 5개의 6자리 hex (대문자)
- 라이트/미드/다크 톤이 섞이도록 프롬프트에서 강제

**에러 응답**
| 상태 | 의미 |
|-----|-----|
| 400 | body가 JSON이 아니거나 `prompt`가 비어있음 |
| 500 | `GEMINI_API_KEY` 미설정 또는 SDK 예외 |
| 502 | AI가 빈 응답이거나 hex 검증 5개 미만 |

> 클라이언트 (`requestAITheme` in `lib/color-utils.ts`)는 어떤 에러도 잡아내 `themePresets` 폴백으로 전환하고 사용자에게 토스트로 알립니다.

**내부 동작 (`app/api/ai-theme/route.ts`)**
1. `GEMINI_API_KEY` env 검증
2. prompt 트림 + 200자 절단
3. 디자이너 페르소나 프롬프트 + `responseMimeType: 'application/json'` + `responseSchema`로 Gemini 호출
4. 모델: `gemini-2.5-flash`, `temperature: 0.9`
5. hex 정규식 (`/^#[0-9A-Fa-f]{6}$/`) 으로 재검증, 앞 5개 반환

---

## 컬러 시스템

`app/globals.css`에서 OKLCH 기반 디자인 토큰을 정의합니다.

**Primary 액센트** (Toss Blue)
```css
--primary: oklch(0.62 0.18 257);   /* ≈ #3182F6 */
--primary-foreground: oklch(0.98 0 0);
```

**Light Mode**
- Background: `oklch(0.98 0.005 260)` (warm-tinted off-white)
- Glass: `rgba(255, 255, 255, 0.7)` + `blur(16px)`

**Dark Mode**
- Background: `oklch(0.13 0.02 260)` (Night Blue, ≈ #0F172A 계열)
- Glass: `rgba(15, 23, 42, 0.6)` + `blur(16px)`

**글래스모피즘 유틸**
```css
.glass         /* blur 16px */
.glass-subtle  /* blur 8px */
.glass-strong  /* blur 24px */
```

라이트/다크 양쪽 모두 동일한 primary로 통일되어 있어 테마 토글 시 브랜드 색이 흔들리지 않습니다.

---

## LocalStorage 스키마

`hooks/use-storage.ts` 가 관리하는 키:

```
hueflow-palettes   →  SavedPalette[]
hueflow-gradients  →  SavedGradient[]
```

```ts
type SavedPalette = {
  id: string
  name: string
  colors: string[]            // hex
  type: 'harmony' | 'ai'
  createdAt: number
}

type SavedGradient = {
  id: string
  name: string
  stops: { color: string; position: number }[]
  angle: number
  createdAt: number
}
```

---

## 알려진 주의사항

- **`next.config.mjs#typescript.ignoreBuildErrors`** 가 `true`로 켜져 있습니다. v0 자동 생성 기본값이며, 운영 환경에선 끄는 것을 권장합니다. (현재 `npx tsc --noEmit`은 에러 0개)
- **`@types/styled-components`** (v5 타입)이 devDependencies에 있는데, styled-components 6은 타입을 내장합니다. 제거해도 무방합니다.
- **`pnpm run lint`** 는 ESLint 설정 파일이 없어 실패합니다. 필요 시 `next lint` 또는 `eslint.config.mjs` 추가.
- **styled-components 하이드레이션** — `compiler.styledComponents: true` (next.config.mjs)와 `StyledComponentsRegistry`가 함께 작동해야 SSR/CSR 클래스명이 일치합니다. dev 서버 재시작이 필요한 설정 변경에 유의.

---

## 라이선스

이 리포지토리에 명시적 라이선스 파일이 없습니다. 외부에 공개·재배포 시 라이선스 결정이 필요합니다.

---

## 크레딧

- 초기 스캐폴딩: [v0.app](https://v0.app)
- 프로젝트명: HueFlow (휴플로우)
- UI 프리미티브: [shadcn/ui](https://ui.shadcn.com) + [Radix UI](https://radix-ui.com)
- AI: [Google Gemini](https://ai.google.dev)
