# NightCast — Implementation Plan

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (custom design tokens)
- **Database/Auth:** Supabase (email+password auth, saved locations)
- **APIs:** Open-Meteo, NASA Open API, Nominatim/OSM
- **Astronomy:** Client-side pure JS (Jean Meeus + simplified VSOP87)
- **Deployment:** Vercel

## Project Setup
- **Package manager:** npm
- **Init command:** `npx create-next-app@latest nightcast --typescript --tailwind --app --src-dir --import-alias "@/*"`
- **Additional deps:** `@supabase/supabase-js @supabase/ssr`
- **Google Fonts:** Space Grotesk + Inter via `next/font/google`

### Environment Variables (`.env.local`)
```
NASA_API_KEY=your_nasa_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Tailwind Config (`tailwind.config.ts`)
```ts
theme: {
  extend: {
    colors: {
      primary: '#3B82F6',
      bg: '#0A0E1A',
      surface: '#141B2D',
      border: '#1E2A42',
      'text-primary': '#E8ECF4',
      'text-secondary': '#7B8BA8',
      accent: '#F5A623',
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
    },
    fontFamily: {
      heading: ['Space Grotesk', 'sans-serif'],
      body: ['Inter', 'sans-serif'],
    },
    borderRadius: {
      sm: '6px', md: '10px', lg: '16px', full: '9999px',
    },
    transitionDuration: {
      fast: '120ms', normal: '200ms', slow: '350ms',
    },
  },
}
```

## File Structure
```
src/
├── app/
│   ├── layout.tsx                  # Root layout — dark bg, fonts, Supabase provider
│   ├── page.tsx                    # Landing + tonight's dashboard (inline, no redirect)
│   ├── forecast/
│   │   └── page.tsx                # 7-day forecast (Pro gated)
│   ├── settings/
│   │   └── page.tsx                # Saved locations, units (auth required)
│   ├── auth/
│   │   ├── login/page.tsx          # Email+password login
│   │   └── signup/page.tsx         # New account
│   └── api/
│       ├── geocode/route.ts        # Nominatim proxy (User-Agent + throttle)
│       └── apod/route.ts           # NASA APOD proxy (key hidden, 24h cache)
├── components/
│   ├── layout/
│   │   ├── Header.tsx              # Logo, location display, auth nav
│   │   └── Footer.tsx              # Minimal — links only
│   ├── location/
│   │   ├── LocationSearch.tsx      # Search input + geolocation button
│   │   └── LocationSuggestions.tsx # Dropdown list from Nominatim
│   ├── dashboard/
│   │   ├── StarRating.tsx          # 1–5 filled/empty star display + label
│   │   ├── ScoreBreakdown.tsx      # Cloud/transparency/stability sub-scores (3 bars)
│   │   ├── HourlyTimeline.tsx      # Bar chart: cloud cover % per hour, sunset/sunrise markers
│   │   ├── MoonCard.tsx            # Phase name, icon (SVG), rise/set times, illumination %
│   │   ├── WhatToSeeList.tsx       # Sorted list of planets + Messier objects
│   │   ├── CelestialObjectCard.tsx # Individual planet/object: name, mag, rise/set, direction
│   │   ├── ApodCard.tsx            # NASA APOD image + title + explanation (truncated)
│   │   └── WeatherBanner.tsx       # Amber warning if Open-Meteo fails
│   ├── forecast/
│   │   ├── ForecastWeekView.tsx    # 7 night cards in a row/column
│   │   ├── NightCard.tsx           # One night: date, star rating, moon icon, highlight phrase
│   │   └── NightDetailDrawer.tsx   # Expanded hourly view (same components as dashboard)
│   └── ui/
│       ├── Button.tsx              # Variants: primary, ghost, outline
│       ├── Card.tsx                # Surface bg, border, radius-lg wrapper
│       ├── Badge.tsx               # Small label (e.g., "Pro", "Tonight")
│       ├── Spinner.tsx             # Loading spinner
│       └── ErrorMessage.tsx        # Inline error with icon
├── lib/
│   ├── astronomy.ts               # All client-side calculations (exported pure functions)
│   ├── scoring.ts                 # Compute cloud/transparency/stability/star scores
│   ├── api/
│   │   ├── openmeteo.ts           # fetchWeather(lat, lon) → WeatherData; localStorage cache
│   │   ├── nominatim.ts           # geocode(query) → Location[]; localStorage cache
│   │   └── apod.ts                # fetchApod() → ApodData; calls /api/apod route
│   ├── supabase/
│   │   ├── client.ts              # Browser Supabase client
│   │   ├── server.ts              # Server Supabase client (cookies)
│   │   └── middleware.ts          # Session refresh
│   └── utils.ts                   # formatTime, formatDate, degToCompass, etc.
├── types/
│   └── index.ts                   # All shared TypeScript interfaces
└── middleware.ts                  # Route protection for /forecast, /settings
```

## Pages & Routes

### 1. `/` — Landing + Tonight's Dashboard (priority 1)
- **Before location:** Hero section. Headline "Is tonight a good night to stargaze?" + `LocationSearch` component prominently centered.
- **After location entry:** Dashboard animates in below (no route change). Shows: `StarRating`, `ScoreBreakdown`, `HourlyTimeline`, `MoonCard`, `WhatToSeeList`, `ApodCard`.
- **Pro upsell:** Below the 5-object list, show blurred placeholder cards: "Unlock 7-day forecast — $5/mo". CTA links to `/auth/signup`.
- No auth required. Location stored in `localStorage`.

### 2. `/forecast` — 7-Day Forecast (priority 2, Pro gated)
- Middleware redirects unauthenticated users to `/auth/login`.
- Non-Pro authenticated users see blurred week view with upgrade modal.
- Pro users: `ForecastWeekView` with 7 `NightCard` components. Clicking a card opens `NightDetailDrawer` (same dashboard components).
- Single Open-Meteo call for 7 days (`forecast_days=7`), all 7 nights computed client-side.

### 3. `/auth/login` and `/auth/signup` (priority 3)
- Minimal email + password forms. Supabase `signInWithPassword` / `signUp`.
- On success, redirect to previous page or `/`.
- After signup, user is on Free tier (no Pro).

### 4. `/settings` — Settings (priority 4, auth required)
- Saved home location (1 for free, unlimited for Pro).
- Unit preference: metric/imperial (localStorage).
- Account info.

## API Integration Plan

### Open-Meteo
- **Endpoint:** `GET https://api.open-meteo.com/v1/forecast`
- **Params:** `latitude`, `longitude`, `hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m,wind_speed_10m,wind_gusts_10m,temperature_2m,precipitation_probability,visibility`, `daily=sunrise,sunset`, `timezone=auto`, `forecast_days=7`
- **Auth:** None
- **Rate limit:** Unlimited (fair use)
- **Caching:** `localStorage` key `nc_weather_{lat}_{lon}`, expire after 30 min. Pro: 5 min. Check timestamp on read.
- **Error handling:** If `!res.ok` or fetch throws, return `null`. Dashboard renders astro data only; `WeatherBanner` shows amber warning. Star rating shows "N/A".
- **Called from:** `lib/api/openmeteo.ts`, invoked client-side in `page.tsx` after location resolved.

### NASA APOD
- **Endpoint:** `GET https://api.nasa.gov/planetary/apod?api_key=KEY`
- **Auth:** `NASA_API_KEY` env var, never exposed to client
- **Rate limit:** 1,000/hr with registered key
- **Proxy:** `/api/apod/route.ts` — server-side fetch, `Cache-Control: max-age=86400, s-maxage=86400` (Vercel CDN caches 24h). Next.js `revalidate = 86400` on the route.
- **Error handling:** If proxy fails, `ApodCard` shows "Astronomy image unavailable today" placeholder.

### Nominatim (OSM Geocoding)
- **Endpoint:** `GET https://nominatim.openstreetmap.org/search?q=QUERY&format=json&limit=5`
- **Auth:** None. **Required header:** `User-Agent: NightCast/1.0 (contact@example.com)`
- **Rate limit:** 1 req/sec
- **Proxy:** `/api/geocode/route.ts` — server adds User-Agent, enforces rate limit via simple timestamp check in memory (acceptable for single-instance Vercel). Returns array of `{name, lat, lon, display_name}`.
- **Caching:** `localStorage` key `nc_geo_{query_lowercase}`, permanent.
- **Error handling:** If proxy fails, `LocationSearch` shows inline error: "Location search unavailable. Enter coordinates (e.g., 40.71, -74.01)." Manual `lat,lon` input bypasses geocoding.

### Client-Side Astronomy (`lib/astronomy.ts`)
Pure TypeScript functions, no external deps:
- `getMoonPhase(date: Date): MoonData` — phase name, illumination %, age in days (Jean Meeus Ch.49)
- `getMoonRiseSet(date: Date, lat: number, lon: number): { rise: Date|null, set: Date|null }`
- `getPlanetPosition(planet: Planet, date: Date, lat: number, lon: number): PlanetData` — altitude, azimuth, magnitude, rise/set times. Planets: Mercury, Venus, Mars, Jupiter, Saturn.
- `isVisible(altitude: number): boolean` — altitude > 0
- `getBortleEstimate(lat: number, lon: number): number` — rough 1–9 from hardcoded population grid

**Top 10 Messier objects (hardcoded data, RA/Dec):**
M42 (Orion Nebula), M45 (Pleiades), M31 (Andromeda), M44 (Beehive), M13 (Hercules Cluster), M57 (Ring Nebula), M27 (Dumbbell), M51 (Whirlpool), M81 (Bode's Galaxy), M1 (Crab Nebula). Convert RA/Dec → Alt/Az using observer lat/lon + LST.

### Scoring (`lib/scoring.ts`)
```ts
// Input: Open-Meteo hourly data sliced to sunset→sunrise hours
cloudScore(hours):       // 0–100: weighted avg cloud cover (high clouds × 1.5 penalty)
transparencyScore(hours): // 0–100: derived from avg humidity + wind speed
stabilityScore(hours):    // 0–100: derived from wind gusts + temp range
starRating(cloud, trans, stab): // 1–5: weighted (cloud 50%, trans 30%, stab 20%)
```

## Data Flow
1. User enters location → `LocationSearch` calls `/api/geocode?q=...` → resolves to `{lat, lon, name}`
2. Coords saved to `localStorage` as `nc_last_location`
3. `fetchWeather(lat, lon)` called client-side → checks localStorage cache → fetches Open-Meteo if stale
4. Astronomical functions computed client-side with lat/lon + current date
5. Scoring functions compute scores from weather hours
6. Dashboard renders with all data
7. Supabase auth: JWT stored in cookies via `@supabase/ssr`. Pro status = `user.user_metadata.tier === 'pro'` or `profiles` table row.

### Supabase Schema
```sql
-- profiles table (auto-created on signup via trigger)
create table profiles (
  id uuid references auth.users primary key,
  tier text default 'free',  -- 'free' | 'pro'
  created_at timestamptz default now()
);

-- saved_locations table (Pro only in practice, but schema supports both)
create table saved_locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  lat float not null,
  lon float not null,
  is_home boolean default false,
  created_at timestamptz default now()
);
```

## TypeScript Interfaces (`types/index.ts`)
```ts
interface Location { name: string; displayName: string; lat: number; lon: number; }
interface WeatherData { hourly: HourlySlot[]; sunrise: string; sunset: string; fetchedAt: number; }
interface HourlySlot { time: string; cloudCover: number; cloudLow: number; cloudMid: number; cloudHigh: number; humidity: number; windSpeed: number; windGusts: number; temp: number; precipProb: number; }
interface MoonData { phase: string; illumination: number; ageDays: number; rise: Date|null; set: Date|null; }
interface PlanetData { name: string; altitude: number; azimuth: number; magnitude: number; rise: Date|null; set: Date|null; isVisible: boolean; }
interface MessierObject { id: string; name: string; type: string; magnitude: number; ra: number; dec: number; }
interface NightScores { cloud: number; transparency: number; stability: number; stars: number; }
interface ApodData { title: string; explanation: string; url: string; mediaType: string; date: string; }
```

## Build Order

1. `npx create-next-app@latest nightcast --typescript --tailwind --app --src-dir`
2. Install deps: `npm install @supabase/supabase-js @supabase/ssr`
3. Configure `tailwind.config.ts` with all design tokens above
4. Create `src/types/index.ts` with all interfaces
5. Create `src/lib/astronomy.ts` — implement pure astronomical functions
6. Create `src/lib/scoring.ts` — cloud/transparency/stability/star scoring
7. Create `src/lib/utils.ts` — formatTime, formatDate, degToCompass, clamp
8. Create `src/app/api/geocode/route.ts` — Nominatim proxy
9. Create `src/app/api/apod/route.ts` — NASA APOD proxy with 24h revalidation
10. Create `src/lib/api/openmeteo.ts` — fetchWeather with localStorage cache
11. Create `src/lib/api/nominatim.ts` — geocode with localStorage cache
12. Create `src/lib/api/apod.ts` — client-side fetch to /api/apod
13. Create `src/lib/supabase/client.ts`, `server.ts`
14. Create `src/middleware.ts` — protect /forecast and /settings
15. Create `src/app/layout.tsx` — dark bg, fonts, global styles
16. Create `src/components/ui/` — Button, Card, Badge, Spinner, ErrorMessage
17. Create `src/components/layout/Header.tsx` and `Footer.tsx`
18. Create `src/components/location/LocationSearch.tsx` and `LocationSuggestions.tsx`
19. Create `src/components/dashboard/StarRating.tsx`
20. Create `src/components/dashboard/ScoreBreakdown.tsx`
21. Create `src/components/dashboard/HourlyTimeline.tsx` (SVG bar chart, no library needed)
22. Create `src/components/dashboard/MoonCard.tsx` (SVG moon phase icons)
23. Create `src/components/dashboard/CelestialObjectCard.tsx`
24. Create `src/components/dashboard/WhatToSeeList.tsx`
25. Create `src/components/dashboard/ApodCard.tsx`
26. Create `src/components/dashboard/WeatherBanner.tsx`
27. Create `src/app/page.tsx` — landing + inline dashboard reveal
28. Create `src/app/auth/login/page.tsx` and `signup/page.tsx`
29. Create `src/components/forecast/NightCard.tsx`, `ForecastWeekView.tsx`, `NightDetailDrawer.tsx`
30. Create `src/app/forecast/page.tsx` — Pro gated 7-day view
31. Create `src/app/settings/page.tsx` — saved location management
32. Run `npm run build` — fix all TypeScript errors

## Known Risks

1. **Nominatim rate limit:** 1 req/sec is enforced server-side. In-memory counter resets per Vercel function cold start (not a problem for typical usage). If traffic spikes, Nominatim may 429 — cached results still work.
2. **Jean Meeus accuracy:** Simplified implementation will be accurate to ±5 minutes for rise/set times. For v1, this is acceptable.
3. **VSOP87 simplified:** Planet azimuth/altitude calculations using simplified coefficients may be off by ±0.5° for outer planets. Acceptable for amateur use.
4. **Supabase Pro tier:** No Stripe integration in v1. Set `tier = 'pro'` manually in Supabase dashboard for testers. The spec mentions $5/mo but payment processing is deferred.
5. **NASA API DEMO_KEY:** If `NASA_API_KEY` env var is missing, APOD route falls back to `DEMO_KEY` (30 req/hr, shared rate limit). Must set real key before launch.
6. **SVG-only charts:** HourlyTimeline is a hand-rolled SVG bar chart. No charting library to avoid bundle size. May need careful responsive handling.

## Plugin Usage Notes
- **Builder:** Use `/feature-dev` for `lib/astronomy.ts` (complex pure functions) and `app/page.tsx` (multi-state dashboard logic)
- **Builder:** Use `/frontend-design` skill for `components/dashboard/` and `components/forecast/` — aesthetic direction is **dark-first, observatory control room, data-rich minimal**. Use the exact color tokens above.
- **QA:** Run `silent-failure-hunter` on `lib/api/openmeteo.ts`, `lib/api/nominatim.ts`, `app/api/geocode/route.ts`, `app/api/apod/route.ts`
- **QA:** Run `code-reviewer` on `lib/astronomy.ts` and `lib/scoring.ts`
- **Designer:** Dark-first. Primary accent is blue (`#3B82F6`) for interactive elements, amber (`#F5A623`) for star ratings and highlights. Surface cards use `#141B2D` on `#0A0E1A` background. No white text — use `#E8ECF4`. Typography: Space Grotesk headings, Inter body.
