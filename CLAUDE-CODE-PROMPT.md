# Build Constraints — NightCast

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (auth + observation log storage for Pro users)

## Design System

```
Colors:
  primary:       #3B82F6
  bg:            #0A0E1A
  surface:       #141B2D
  border:        #1E2A42
  text-primary:  #E8ECF4
  text-secondary:#7B8BA8
  accent:        #F5A623
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  Space Grotesk
  body-font:     Inter
  h1: 28px, weight 700
  h2: 22px, weight 600
  h3: 18px, weight 600
  body: 15px, line-height 1.6

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: dark
```

## API Integrations

| API | Base URL | Auth |
|-----|----------|------|
| Open-Meteo | `https://api.open-meteo.com/v1` | None |
| NASA Open APIs | `https://api.nasa.gov` | API Key (env: `NASA_API_KEY`) |
| Nominatim (OSM) | `https://nominatim.openstreetmap.org` | None (custom User-Agent required) |

### Open-Meteo Parameters Used
- Hourly: `cloud_cover`, `cloud_cover_low`, `cloud_cover_mid`, `cloud_cover_high`, `relative_humidity_2m`, `wind_speed_10m`, `wind_gusts_10m`, `temperature_2m`, `precipitation_probability`, `visibility`
- Daily: `sunrise`, `sunset`
- Request params: `latitude`, `longitude`, `hourly=...`, `daily=sunrise,sunset`, `timezone=auto`, `forecast_days=7`

### NASA Endpoints Used
- APOD: `GET /planetary/apod?api_key=KEY`
- NEO Feed (v2 only): `GET /neo/rest/v1/feed?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD&api_key=KEY`

### Nominatim Usage
- Forward geocode: `GET /search?q=QUERY&format=json&limit=5`
- Must include `User-Agent: NightCast/1.0` header
- Proxy through Next.js API route to enforce 1 req/sec server-side throttle

### Client-Side Astronomy (No API)
- Moon phase + rise/set: Jean Meeus algorithm
- Planet positions (alt/az, rise/set): Simplified VSOP87 for Mercury through Saturn
- Implement in a `lib/astronomy.ts` module. Pure functions, no external dependencies.

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- Dark mode only — no light mode toggle needed for v1
- All astronomical calculations run client-side in the browser (no API dependency)
- Cache Open-Meteo responses in localStorage for 30 minutes per location
- Cache Nominatim results in localStorage permanently per location string
- Cache NASA APOD server-side for 24 hours (fetch once at midnight UTC)
- Never expose NASA_API_KEY to the client — proxy through API routes
- After every fetch() call, check `res.ok` before calling `res.json()`
- Isolate localStorage.setItem() in its own inner try/catch block
- Never leave catch blocks empty — log, re-throw, or explain why swallowing is safe

## v1 Scope Boundary

Build exactly this:
- Tonight's conditions dashboard (star rating 1–5, hourly cloud timeline, moon card with phase/rise/set)
- Location search via Nominatim with browser geolocation fallback
- Client-side moon phase, sunrise/sunset, and planet position calculations
- "What to See Tonight" list: 5 planets (Mercury–Saturn) + 10 brightest Messier objects with visibility windows
- NASA APOD daily image on dashboard
- 7-day stargazing forecast (Pro tier, gated)
- User auth (email + password via Supabase)
- 1 saved location (free) / unlimited saved locations (Pro)
- Dark mode only
- Mobile responsive
- Free tier + Pro tier ($5/mo)

Do NOT build:
- Observation logging / journal
- Push notifications
- Multi-location comparison
- Asteroid alerts
- Interactive sky map
- Light pollution overlay
- PDF exports
- Calendar integration
