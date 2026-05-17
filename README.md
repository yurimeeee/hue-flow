# HueFlow

![메인 화면](public/readme/screenshot-main.png)

컬러 하모니 생성, 그래디언트 빌더, AI 테마 검색을 한 화면에서 쓸 수 있는 컬러 도구입니다.

## 기능

- **Color Harmony** — Hex / RGB / HSL / HSB 입력으로 6가지 조화 알고리즘 기반 팔레트 생성
- **AI Theme** — 자연어로 Gemini에게 팔레트 요청 (예: "제주 바다", "Cyberpunk City")
- **Gradient Lab** — 멀티 color stop + angle 조절, CSS 한 번에 복사
- **Collection** — 마음에 드는 팔레트·그래디언트 저장

## 시작하기

```bash
pnpm install
```

`.env.local` 생성:

```env
GEMINI_API_KEY=your_api_key
```

> [Google AI Studio](https://aistudio.google.com/apikey)에서 무료 발급. 키 없이도 동작하며 AI 실패 시 프리셋으로 폴백됩니다.

```bash
pnpm dev
```

## 기술 스택

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Framer Motion · Gemini 2.5 Flash
