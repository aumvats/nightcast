# Builder Agent Notes

## Build Status
- npm run build: ✅ PASS
- Pages built: `/` (landing + dashboard), `/forecast`, `/auth/login`, `/auth/signup`, `/settings`, `/api/apod`, `/api/geocode`
- Core feature working: ✅ (location search → sky quality score → hourly timeline → moon card → what-to-see list)

## Architecture Summary
- **Astronomy calculations**: Pure client-side TypeScript in `lib/astronomy.ts` (Jean Meeus moon phase, simplified VSOP87 planet positions, Messier catalog with RA/Dec → Alt/Az)
- **Scoring engine**: `lib/scoring.ts` computes cloud/transparency/stability scores and 1–5 star rating from Open-Meteo hourly data
- **API proxies**: Nominatim (server-side User-Agent + rate limit) and NASA APOD (key hidden, 24h cache) via Next.js API routes
- **Weather**: Direct client-side fetch to Open-Meteo (no auth needed), cached 30min in localStorage
- **Auth**: Supabase client with graceful fallback when env vars are missing (mock client returns null user)
- **Tailwind v4**: Design tokens defined in CSS `@theme` block in globals.css

## Deferred / Skipped
- **Observation logging** (`/log`) — v2 per spec
- **Push notifications** — v2 per spec
- **Multi-location comparison** — v2 per spec
- **Asteroid alerts (NASA NEO)** — v2 per spec
- **Interactive sky map** — v2 per spec
- **Stripe payment integration** — Pro tier gating is UI-only (no actual payment processing). Set `tier = 'pro'` manually in Supabase for testers.
- **Middleware deprecation warning** — Next.js 16 shows "middleware is deprecated, use proxy". Middleware still works; migration to proxy pattern is a future task.

## Known Issues
- **Middleware deprecation**: Next.js 16 warns about middleware convention. Current middleware works but should be migrated to the "proxy" pattern in a future update.
- **Supabase unconfigured**: Without env vars, auth forms will show "Supabase not configured" error. This is expected for local dev without Supabase setup.
- **Planet accuracy**: Simplified VSOP87 implementation is accurate to ±0.5° for outer planets. Acceptable for amateur use per plan.
- **Moon rise/set**: Simplified calculation may be off by ±5 minutes. Acceptable per plan.
- **APOD fallback**: If `NASA_API_KEY` env var is missing, falls back to `DEMO_KEY` (30 req/hr shared rate limit). Must set real key before launch.

## API Status
- **Open-Meteo**: ✅ working (client-side, no auth required)
- **NASA APOD**: ✅ working (server-side proxy, falls back to DEMO_KEY)
- **Nominatim/OSM**: ✅ working (server-side proxy with rate limiting)
- **Supabase**: ⚠️ requires env vars to be set (graceful fallback when unconfigured)
