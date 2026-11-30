# Repository Guidelines

orto CMS — Next.js 16 (App Router) + TypeScript + Tailwind v4. Panel CMS dla gabinetu ortodontycznego: sprzedaż miejsc na kursy stacjonarne, checkout Stripe, email przez Resend, dane w Supabase.

## Hard Rules

- **Czytaj `node_modules/next/dist/docs/` przed pisaniem kodu Next.js.** Next.js 16 App Router ma inne API niż wersje 13–14 — Server Actions, caching i middleware różnią się od danych treningowych.
- **Blokuj flow płatności po stronie serwera, gdy `available_seats = 0`.** Blokada tylko w UI nie wystarczy — serwer musi odrzucić żądanie.
- **Email potwierdzający wysyłaj wyłącznie po odebraniu `payment_intent.succeeded` z webhooka Stripe.** Żaden inny handler nie może inicjować emaila do uczestnika.
- **Dane uczestnika (imię, email) trafiają tylko do Supabase.** Nie przekazuj ich do zewnętrznych serwisów poza Resend (wysyłka emaila potwierdzającego).
- **`STRIPE_SECRET_KEY` i `STRIPE_WEBHOOK_SECRET` nigdy z prefiksem `NEXT_PUBLIC_`.** Klucze te trafiają do frontendowego bundle i są widoczne publicznie — używaj ich wyłącznie po stronie serwera.

## Project Structure

- `src/app/` — App Router: strony, layouts, route handlery
- `src/app/api/webhook/route.ts` — Stripe webhook (docelowa lokalizacja)
- `src/app/(cms)/` — panel CMS, chroniony Supabase Auth (planowany)
- `src/app/(public)/` — publiczne strony kursów (planowane)
- `context/foundation/` — PRD, shape-notes, tech-stack (tylko do odczytu)

Alias importów: `@/*` → `./src/*` — używaj zawsze zamiast ścieżek względnych.

## Commands

- `npm run dev` — serwer deweloperski z Turbopack (port 3000)
- `npm run build` — build produkcyjny; uruchom przed PR
- `npm run lint` — ESLint (next/core-web-vitals + TypeScript); uruchom przed commitem
- `npm run start` — serwer produkcyjny (wymaga wcześniejszego `build`)

Brak frameworka testowego — nie dodawaj plików `*.test.ts` bez wcześniejszego uzgodnienia stosu.

## Code Style

TypeScript `strict: true` (zob. `@tsconfig.json`). Lint: `@eslint.config.mjs` (next/core-web-vitals + next/typescript).

Nazewnictwo: komponenty React — `PascalCase.tsx`; helpery/serwisy — `camelCase.ts`; route handlery — `route.ts`. Tailwind v4 konfigurowany przez Turbopack w `@next.config.ts` — bez `tailwind.config.js`.

## Security & Config

Zmienne środowiskowe (utwórz `.env.local.example` przy pierwszej integracji):
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `RESEND_API_KEY`

## Architecture Overview

- **Publiczne strony**: listing + szczegóły kursu — Server Components, dane z Supabase
- **Checkout**: guest checkout bez konta, Stripe Checkout Session
- **Webhook** (`app/api/webhook/route.ts`): po `payment_intent.succeeded` → dekrement `available_seats` → zapis uczestnika → email przez Resend
- **CMS panel**: Supabase Auth przez `@supabase/ssr`, CRUD kursów
- **Deploy**: Vercel (auto-deploy z `main`); CI: GitHub Actions — do skonfigurowania

Pełne wymagania i reguły domeny: `@context/foundation/prd.md`.

## Commits & PRs

Brak historii commitów — konwencja do ustalenia. Zalecany styl: Conventional Commits (`feat:`, `fix:`, `chore:`). CI jeszcze nieskonfigurowane — uruchom `npm run build && npm run lint` ręcznie przed PR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

See Hard Rules above — read `node_modules/next/dist/docs/` before writing any Next.js code.

This block is re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
