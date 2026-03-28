# QA Report — NightCast

## Build Status
- Before QA: ✅ PASS
- After QA: ✅ PASS

---

## Bugs Found & Fixed

1. **[src/middleware.ts:8]** — `/forecast` was missing from `PROTECTED_ROUTES` despite being in the middleware matcher. Unauthenticated users could access `/forecast` freely, bypassing auth. → Added `/forecast` to `PROTECTED_ROUTES`.

2. **[src/middleware.ts:54]** — Middleware matcher used `/forecast/:path*` and `/settings/:path*`, which may not cover the bare paths in all Next.js versions. → Explicitly added `/forecast` and `/settings` to the matcher array.

3. **[src/lib/astronomy.ts:93,104]** — `findRiseSetTime` used local-timezone `Date` constructors (`new Date(year, month, day, ...)`) to compute LST and the result timestamp. `localSiderealTime` internally uses `getUTCHours()`, creating a mismatch for users outside UTC. Rise/set times were wrong by up to several hours for non-UTC users. → Replaced with `Date.UTC(...)` constructors throughout.

4. **[src/app/page.tsx:57]** — `computeNightScores` was called unconditionally even when `nightHours` was empty (no overlap between API data and the sunset→sunrise window). This produced a misleading 1-star score derived from zero weather data. → Added `nightHours.length > 0` guard, matching the existing guard in `forecast/page.tsx`.

5. **[src/app/page.tsx:35]** — `loadDashboard` had no try/finally. An unexpected throw would leave `isLoading` stuck at `true`, rendering an infinite spinner with no recovery path. → Wrapped body in try/finally to always call `setIsLoading(false)`.

6. **[src/app/forecast/page.tsx:20]** — Same try/finally issue in `loadForecast`. Also had an early `setIsLoading(false)` on the weather-unavailable path that would have been bypassed if an exception occurred before it. → Wrapped body in try/finally, removed the early `setIsLoading(false)`.

---

## Bugs Found & NOT Fixed

The following are observability/logging deficiencies identified by the silent-failure-hunter agent. They do not affect functional behavior (error states are handled and displayed correctly) but would make production debugging difficult.

1. **[src/lib/api/openmeteo.ts:50,76]** — All catch blocks use unbound `catch {}` with no logging. HTTP errors (status, body) and exceptions from response mapping are silently returned as `null`. A schema change in the Open-Meteo API would cause a `TypeError` that is swallowed invisibly.

2. **[src/lib/api/nominatim.ts:33,45]** — `geocode()` returns empty `[]` on both "no results" and failure states. The caller cannot distinguish a real empty result from a network error or server 502.

3. **[src/lib/api/apod.ts:6,15]** — Client-side APOD fetcher silently returns `null` on all failures, including DEMO_KEY rate-limit (a documented risk). The NASA error body is never read or logged.

4. **[src/app/api/geocode/route.ts:34]** — Server-side catch block has no logging. Exception details (DNS failure, timeout, etc.) never reach server logs.

5. **[src/app/api/apod/route.ts:26]** — Server-side catch block has no logging. NASA error body is discarded on non-ok responses.

6. **[src/lib/supabase/server.ts:11]** — Mock `getUser` returns `{ data: { user: null }, error: null }` when Supabase is unconfigured, which is indistinguishable from a real unauthenticated request. No server-side warning is logged when the mock path is taken.

**Why not fixed:** These are logging/observability gaps, not functional bugs. The error states propagate correctly to the UI, graceful degradation works as specified, and fixing these would require adding infrastructure (logging abstraction) beyond the QA bug-fix scope.

---

## Route Status

| Route | Renders | Loading State | Error State | Empty State |
|-------|---------|---------------|-------------|-------------|
| `/` | ✅ | ✅ (Spinner) | ✅ (WeatherBanner, null scores) | ✅ (hero with location search) |
| `/forecast` | ✅ | ✅ (Spinner) | ✅ (WeatherBanner) | ✅ ("Enter a location" prompt) |
| `/auth/login` | ✅ | ✅ (button disabled) | ✅ (ErrorMessage) | N/A |
| `/auth/signup` | ✅ | ✅ (button disabled) | ✅ (ErrorMessage) | N/A |
| `/settings` | ✅ | N/A | N/A | N/A |
| `/api/apod` | ✅ | N/A | ✅ (502 + JSON error) | N/A |
| `/api/geocode` | ✅ | N/A | ✅ (400/429/502 + JSON error) | N/A |

---

## API Status

| API | Reachable | Error Handling | Keys from ENV |
|-----|-----------|----------------|---------------|
| Open-Meteo | ✅ | ✅ (returns null, UI degrades gracefully) | N/A (no key required) |
| NASA APOD | ✅ | ✅ (returns null, card shows placeholder) | ✅ `NASA_API_KEY` (falls back to `DEMO_KEY` per spec) |
| Nominatim/OSM | ✅ | ✅ (returns [], UI shows coordinate fallback hint) | N/A (no key required) |
| Supabase | ⚠️ unconfigured | ✅ (mock client, auth forms show "not configured" error) | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |

---

## Security

- [x] No hardcoded secrets found (NASA key falls back to `DEMO_KEY` per spec intent, not a secret)
- [x] `.env*` is in `.gitignore`
- [x] Server keys not exposed to client (`NASA_API_KEY` has no `NEXT_PUBLIC_` prefix)
- [x] No unsafe HTML injection patterns found in any component
- [x] Nominatim User-Agent set server-side (correct per Nominatim policy)
- [x] APOD content rendered as text props, not injected HTML

---

## Type Design Review

Reviewed by type-design-analyzer agent. All types are plain `interface` declarations with no runtime enforcement.

| Type | Encapsulation | Invariant Expression | Usefulness | Notes |
|------|---------------|---------------------|------------|-------|
| Location | 3/10 | 3/10 | 6/10 | Lat/lon bounds not expressed |
| WeatherData | 4/10 | 3/10 | 6/10 | `fetchedAt` semantics unclear |
| HourlySlot | 3/10 | 2/10 | 7/10 | 6 percentage fields typed as bare `number` |
| MoonData | 4/10 | 4/10 | 6/10 | `phase` is free string; illumination range ambiguous |
| PlanetData | 3/10 | 4/10 | 6/10 | `isVisible` can contradict `altitude` |
| CelestialObject | 4/10 | 5/10 | 7/10 | Discriminated `type` union is well-designed |
| NightScores | 4/10 | 2/10 | 7/10 | Score scale invisible from type |
| ApodData | 4/10 | 3/10 | 6/10 | `mediaType` should be `'image' \| 'video'` |
| NightForecast | 4/10 | 4/10 | 7/10 | sunset/sunrise ordering not enforced |

No types score below 5/10 on Usefulness; all types are functionally adequate for v1. Type design improvements deferred to v2 (branded types, literal unions for `phase` and `mediaType`).

---

## Deployment Blockers

- [ ] `.env.local` **MISSING** — the file does not exist in the project root. The app will build successfully but will be broken at runtime: Supabase auth will not work, NASA API will fall back to the shared `DEMO_KEY` (30 req/hr limit).

  **Required variables (from `.env.example`):**
  ```
  NASA_API_KEY=your_nasa_api_key_here
  NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
  ```

- [x] No `localhost` URLs in production code paths
- [x] No placeholder fallbacks that corrupt production behavior (Supabase `|| ''` falls back to mock with visible error; NASA `|| 'DEMO_KEY'` is intentional per spec)
- [x] All `process.env.*` references documented in `.env.example`
- [x] No silent API stubs that do nothing (Supabase mock surfaces errors to auth form callers)

---

## Verdict

**FAIL** — `.env.local` is absent. The build passes and all features are functionally correct, but the app will not work in production without the three required environment variables. Supabase auth (signup, login, route protection) and the NASA APOD real key cannot function.

**Action required before deployment:** Create `.env.local` with real values for all three variables listed above. Once provisioned, verdict upgrades to **PASS**.

---

## Fixes Applied Summary

| File | Change |
|------|--------|
| `src/middleware.ts` | Added `/forecast` to `PROTECTED_ROUTES`; added bare paths to matcher |
| `src/lib/astronomy.ts` | Fixed local/UTC mismatch in `findRiseSetTime` |
| `src/app/page.tsx` | Added `nightHours.length > 0` guard; wrapped `loadDashboard` in try/finally |
| `src/app/forecast/page.tsx` | Wrapped `loadForecast` in try/finally |
