# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # Dev server at localhost:3000 (--webpack, NOT Turbopack)
npm run build            # Production build
npm run lint             # ESLint (flat config, eslint.config.mjs)
npx tsc --noEmit         # Type check — not part of build, run separately
npm test                 # Vitest, single run
npm run test:watch       # Vitest, watch mode
npx vitest run src/lib/rate-limit.test.ts     # Single test file
npx vitest run -t "rejects short message"     # Single test by name
ANALYZE=true npm run build                    # Bundle analyzer report
```

CI (`.github/workflows/ci.yml`, Node 22) gates on lint → `tsc --noEmit` → test → build, in that order. Run all four locally before pushing.

## Architecture

Single-page portfolio: **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS v4**.

**Page structure** (`src/app/page.tsx`): one root page composing `Header`, `Hero`, `About`, `Experience`, `Skills`, `Projects`, `Contact`. Sections are anchored by `id` for smooth-scroll nav (`html { scroll-behavior: smooth }` in `globals.css`).

**Section components** live in `src/components/sections/`. Each is a self-contained `"use client"` component; content is hardcoded, not fetched. To change portfolio content, edit the section file directly. Two sections have extracted data modules — `experience-data.ts` and `projects/data.ts` — edit those rather than the JSX.

**Projects module** (`src/components/sections/projects/`) is the one section split into parts: `data.ts` (the `Project[]` array and its type), `ProjectCard.tsx`, `useCarousel.ts` (horizontal snap carousel — scroll state, keyboard focus tracking, IntersectionObserver visibility), `utils.ts` (scroll-position math, shared easing/rounding constants), and `hooks.ts`, a barrel that re-exports the other two plus `@/hooks/useTouchDevice`. Import from `./hooks` inside this folder.

**UI components** in `src/components/ui/` are shadcn/ui primitives (Radix + CVA). `Button` is extended beyond shadcn defaults with sizes `xs`, `xl`, `icon-xs`, `icon-sm`, `icon-lg`.

**Theming**: dark by default via `next-themes`. CSS variables in `globals.css` under Tailwind v4's `@theme inline`. Palette is monochromatic — `--primary` is near-white in dark, near-black in light (chroma `0`, no hue). `--primary-rgb` is maintained **manually** alongside `--primary` for `rgba()`/gradient contexts (e.g. the fixed radial-gradient backdrop in `page.tsx`); changing one without the other silently desyncs the gradient. Theme-aware code uses `dark:` variants or `resolvedTheme` from `useTheme()`.

**Animations**: prefer the shared `MotionReveal` wrapper (`src/components/ui/motion-reveal.tsx`) for scroll-entrance animation — it encapsulates the `whileInView` + `viewport={{ once: true }}` pattern and the `useReducedMotion()` fallback (renders straight to the final state when reduced motion is on). Raw `motion.*` with `whileInView` still appears in older sections; new work should use `MotionReveal`. Any bespoke looping animation must check `useReducedMotion()` itself, as `Hero` does.

**Header** (`src/components/layout/Header.tsx`): fixed; switches to frosted glass (`backdrop-blur-md bg-background/80`) past 20px scroll. Nav links are anchors to section IDs.

**Background animation** (`src/components/visuals/BackgroundCanvas.tsx`): Three.js star field via `@react-three/fiber`, rendered inside `Hero`. Client-only, guarded by a `mounted` state to avoid SSR hydration mismatch.

## Contact pipeline

`POST /api/contact` (`src/app/api/contact/route.ts`) is the only server logic. It chains four `src/lib` modules, in order:

1. `rate-limit.ts` — in-memory `Map`, 5 requests / 15 min per client IP from `x-forwarded-for` (first entry) or `x-real-ip`. **Per-instance and non-persistent**: it resets on cold start and does not coordinate across serverless instances, so the effective limit on a serverless host is 5 × the number of live instances. Accepted deliberately — the form gets no real traffic; move the counter to Redis (e.g. Upstash) before relying on it.
2. `contact-schema.ts` — Zod schema; failures return `422` with `error.flatten().fieldErrors`, which `Contact.tsx` maps back onto per-field form errors.
3. Honeypot — a `website` field. If filled, the route returns `{ success: true }` without sending. Client code must skip `website` when rendering field errors (see the `if (field === 'website') return` guards in `Contact.tsx`).
4. `telegram.ts` — `formatContactMessage` builds the legacy-Markdown payload and escapes `_ * ` [ ]` in every user-supplied value. Sending with `parse_mode: 'Markdown'` means unescaped input can break or inject formatting — route all user text through `escapeTelegramMarkdown`.

Requires `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in `.env.local` (and as repo secrets for CI). User feedback surfaces through Sonner toasts.

## Testing

Vitest + jsdom + Testing Library. `globals: true` is set, but tests import `describe`/`it`/`expect` from `vitest` explicitly — `tsconfig.json` declares no global test types, so an implicit-globals test compiles under Vitest and then fails `tsc --noEmit` in CI. Setup lives in `src/test/setup.tsx` (it is `.tsx` because it JSX-mocks `next/image`) and polyfills `matchMedia` and `IntersectionObserver`, neither of which jsdom implements. The `@` alias is mirrored in `vitest.config.ts`.

Tests are colocated next to source. Coverage: the contact pipeline (`src/lib/*.test.ts`), plus regression tests for the keyboard, a11y, and config bugs fixed in the sections below.

**jsdom blind spots** worth knowing before writing a test: it sets the `inert` attribute but does not implement its focus semantics, and it runs no layout or WebGL. Assert the markup that drives the browser behaviour rather than simulating the behaviour itself — `BackgroundCanvas.test.tsx` asserts against the component source for exactly this reason.

## First-load budget

Three.js plus its react-three wrappers are ~227 KB gzipped and ~1.8 MB parsed — by far the heaviest thing in the app, for a decorative background. Two rules keep it out of the critical path, and both are load-bearing:

1. `Hero.tsx` imports `BackgroundCanvas` through `next/dynamic` with `ssr: false`. A plain `import` puts Three.js back into the first-load chunk.
2. The element is wrapped in `{allowHeavyVisuals && <BackgroundCanvas />}` using `useHeavyVisuals()`. **The gate must stay in `Hero`, not inside `BackgroundCanvas`** — a dynamic chunk is fetched when the element renders, so gating inside the component would download Three.js and then throw it away. `useHeavyVisuals` refuses WebGL on coarse-pointer devices, under `prefers-reduced-motion`, and when `navigator.connection.saveData` is set.

`Hero.perf.test.ts` guards both. Current first-load JS is ~317 KB gzipped; framer-motion (~123 KB gz) is the largest remaining piece and would need `LazyMotion` + `m.*` to shrink.

Images go through `next/image` everywhere, including the company logos in `ExperienceTabs.tsx` — the optimizer takes those PNGs from 11 KB to under 1 KB. A raw `<img>` is correct only for SVGs (see `ProjectCardImage`), which `next/image` does not serve reliably from `/public`.

## Fixed regressions worth not reintroducing

- **`ProjectCard`**: the full-card cover link must stay mounted while the card is expanded. Gating it on `!expanded` unmounted it under the user's own focus, dropping focus to `<body>`. Inner anchors must not carry `tabIndex={-1}`; the "open" arrow in the desktop overlay is a decorative `<span>`, since the whole card is already the link.
- **`Header`**: the mobile overlay is hidden with `inert`, not just `opacity-0`. Opacity alone left its links in the tab order. The scroll listener is `{ passive: true }` and rAF-throttled.
- **`BackgroundCanvas`**: every `<Points>` layer needs its own position buffer and its own `ref`. Two layers previously shared one buffer and only one of them rotated. The canvas unmounts via `IntersectionObserver` once the hero scrolls away, so the render loop stops.
- **`Contact`**: field errors clear on change (`clearError`), not only on the next submit.

## Other conventions

- **Path alias**: `@/` → `src/` (`tsconfig.json`, duplicated in `vitest.config.ts` — keep both in sync).
- **Fonts**: Geist Sans / Geist Mono via `next/font/google` in `layout.tsx`, exposed as `--font-geist-sans` / `--font-geist-mono`.
- **SEO**: `layout.tsx` metadata, plus `sitemap.ts`, `robots.ts`, and `opengraph-image.tsx` (runtime-generated OG image via `next/og`). All four read the origin and the shared copy from `src/lib/site-config.ts` — never hardcode the domain again; override per environment with `NEXT_PUBLIC_SITE_URL`.
- **`next.config.ts`**: sets security headers (`X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`) for all routes, and pairs `dangerouslyAllowSVG` with `images.contentSecurityPolicy` so a crafted SVG in `/public` cannot run script. The page CSP keeps `'unsafe-inline'` for scripts because the app is statically prerendered and has no request-time nonce; tightening that means moving to middleware-issued nonces and giving up static prerendering. `'unsafe-eval'` is added in dev only. `src/test/next-config.test.ts` guards all of this.
- **Error boundaries**: `src/app/error.tsx` (client boundary, logs `error.digest`) and `src/app/not-found.tsx`.
- **Dev server runs on Webpack**, not Turbopack (`next dev --webpack`) — Turbopack-specific advice does not apply here.

## Repo-local Claude config

`.claude/` defines project agents and commands worth reaching for instead of doing the work by hand: `/add-project` (append to `projects/data.ts` following existing entry structure), `/git-push` (conventional-commit + push flow), and the `portfolio-content-manager`, `react-ui-reviewer`, `ui-fix-applier`, and `seo-meta-reviewer` agents. The UI agents keep persistent notes in `.claude/agent-memory/`.
