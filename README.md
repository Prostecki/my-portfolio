# Mark Taratynov — Portfolio

Personal portfolio of Mark Taratynov, AI Engineer in Stockholm: agents, evals and retrieval on top of solid engineering (databases, multi-tenancy, performance, cloud).

Live: <https://marktaratynov.dev>

## Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript**
- **Tailwind CSS v4**, shadcn/ui primitives (Radix + CVA), `next-themes` (dark by default)
- **Framer Motion** for scroll and accordion animation, **Three.js** (`@react-three/fiber`) for the hero star field
- **Zod** for contact-form validation, **Sonner** for toasts
- **Vitest** + Testing Library (jsdom)

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the Telegram values below
npm run dev                  # http://localhost:3000 (webpack, not Turbopack)
```

If the dev server misses file changes on macOS (`EMFILE: too many open files`), start it with polling:

```bash
WATCHPACK_POLLING=true npm run dev
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `TELEGRAM_BOT_TOKEN` | Bot that delivers contact-form messages |
| `TELEGRAM_CHAT_ID` | Chat that receives them |
| `NEXT_PUBLIC_SITE_URL` | Optional. Overrides the site origin used by metadata, sitemap and the OG image |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type check (not part of the build) |
| `npm test` / `npm run test:watch` | Vitest, single run / watch |
| `ANALYZE=true npm run build` | Bundle analyzer report |

CI (`.github/workflows/ci.yml`, Node 22) runs lint → type check → tests → build. Run all four before pushing.

## Project layout

```
src/
  app/                    page, layout, API route, sitemap, robots, OG image
  components/
    sections/             Hero, About, Experience, Skills, Projects, Contact
    ui/                   shadcn/ui primitives
    layout/ visuals/      Header, Three.js background
  lib/                    site config, contact pipeline (rate limit, schema, Telegram)
```

## Editing content

Content is hardcoded, not fetched. Edit the data files rather than the JSX:

- **Experience and education:** `src/components/sections/experience-data.ts`
- **Projects:** `src/components/sections/projects/data.ts`
- **Skill badges:** category lists in `Skills.tsx`; every badge needs a documentation URL in `skill-links.ts` (a test fails otherwise)
- **Site title, description, origin:** `src/lib/site-config.ts`

## Contact form

`POST /api/contact` runs, in order: per-IP rate limit (5 requests / 15 min, in-memory), Zod validation, honeypot check, then a Telegram message with Markdown-escaped user input. The rate limiter is per-instance and resets on cold start; move it to a shared store before relying on it at scale.

## Performance

Three.js is ~227 KB gzipped, so it stays off the critical path: `Hero` loads it through `next/dynamic` (`ssr: false`) and only on devices that allow it (no coarse pointer, no reduced motion, no Save-Data). On mobile, first-load JS is about 293 KB over the wire.

More detail for contributors and AI assistants is in [`CLAUDE.md`](./CLAUDE.md).
