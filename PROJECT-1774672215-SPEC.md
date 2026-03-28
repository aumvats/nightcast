# NightCast — Product Specification

> Stargazing forecast intelligence. Enter your location — instantly see if tonight is worth setting up your telescope, what's visible, and when to look.

---

## 1. Product Overview

NightCast is a stargazing session planner that answers the #1 question every amateur astronomer asks: "Is tonight a good night to observe?" Enter a location and get an instant quality score (1–5 stars) built from real-time cloud cover forecasts, humidity, wind, moon phase, and light pollution estimates — plus a curated list of what's visible tonight (planets, deep sky objects, upcoming celestial events). The alternative is checking 3–4 separate apps (weather, moon calendar, planetarium, ISS tracker) and mentally combining the results. NightCast does it in one glance, with a 7-day stargazing forecast so you can plan your best night this week.

---

## 2. Target Personas

### Persona 1: The Backyard Astronomer

- **Role:** Amateur astronomer with a 6–10" Dobsonian telescope, typically a working professional (engineer, teacher, retiree) who observes 2–4 nights/month
- **Core pain:** Spends 15 minutes checking weather, moon phase, and planet positions across 3 apps before deciding whether to haul the telescope outside — then discovers clouds rolled in at 10pm
- **Price sensitivity:** Already spends $500–$3,000 on equipment. Currently pays $0 for planning (uses free fragmented tools). Would pay $5–$12/mo for something that saves setup-night frustration
- **First "aha" moment:** Sees tonight's score is ★★★★★ with "Moon sets at 9:12 PM, clear until 3am, Jupiter at opposition" — realizes this one screen replaces their entire pre-session routine

### Persona 2: The Astrophotographer

- **Role:** Hobbyist astrophotographer with a tracking mount and DSLR/dedicated astro camera, active on Reddit r/astrophotography or Cloudy Nights forums
- **Core pain:** Needs HOURS of clear, moonless sky to capture deep sky objects. Currently checks Clear Outside (UK-focused), a moon calendar, and a planetarium app to find viable imaging windows — often drives 1+ hours to a dark site only to get clouded out
- **Price sensitivity:** Spends $2,000–$10,000 on equipment, $40–$100/year on software (PixInsight, PHD2). Would pay $9–$15/mo for reliable session planning
- **First "aha" moment:** Opens the 7-day forecast, spots Thursday has a ★★★★★ rating with "Moonless window: 10pm–4am, transparency: excellent" — books the night off work immediately

### Persona 3: The Parent/Educator Stargazer

- **Role:** Parent wanting to show kids the night sky, or a science teacher planning an outdoor astronomy lesson
- **Core pain:** Has no idea what's visible tonight or whether conditions are good enough to bother going outside. Doesn't own astronomy software and finds planetarium apps overwhelming
- **Price sensitivity:** Spends $0–$50 on a beginner telescope or binoculars. Free tier is likely sufficient. Might upgrade to Pro for class field trip planning ($5–$9/mo from school budget)
- **First "aha" moment:** Types their town name, sees "Jupiter is the bright dot in the SW sky tonight — visible with naked eye until 11:45pm" and takes the kids outside to look

---

## 3. API Integrations

### API 1: Open-Meteo (Weather Conditions)

- **Base URL:** `https://api.open-meteo.com/v1`
- **Auth:** None — no API key, no signup, no account needed
- **Rate Limit:** Unlimited (fair use policy)
- **Data provided:** Hourly cloud cover percentage (total, low, mid, high), humidity, wind speed/gusts, temperature, precipitation probability, visibility, sunrise/sunset times — for any coordinate on Earth, up to 16 days out
- **How NightCast uses it:** This is the backbone of the sky quality score. For each night, NightCast fetches hourly weather from sunset to sunrise and computes:
  - **Cloud score** (0–100): weighted average of hourly cloud cover during dark hours, with high-altitude clouds penalized more (they block faint objects worse)
  - **Transparency score** (0–100): derived from humidity + wind. Low humidity + light wind = excellent transparency
  - **Stability score** (0–100): derived from wind speed + temperature differential. Low wind + stable temps = better "seeing" (less atmospheric turbulence)
  - These three sub-scores combine into the final star rating
- **Failure mode:** If Open-Meteo is down, NightCast displays "Weather data unavailable" but still shows all astronomical data (moon phase, planet positions, visible objects) since those are calculated client-side. A yellow banner reads "Cloud/wind conditions unknown — check your local forecast." Cached weather data (up to 1 hour old) is served if available.

### API 2: NASA Open APIs (Celestial Events & Inspiration)

- **Base URL:** `https://api.nasa.gov`
- **Auth:** API Key (free, email signup only, no credit card — key is `DEMO_KEY` for testing with 30 req/hr, or register for 1,000 req/hr)
- **Rate Limit:** 1,000 requests/hour with registered key
- **Data provided:**
  - **APOD (Astronomy Picture of the Day):** Daily curated astronomy image with title and explanation
  - **NEO (Near Earth Objects):** Asteroids passing near Earth this week with distance, size, velocity, and close-approach date
- **How NightCast uses it:**
  - APOD is fetched once per day and cached globally (1 API call/day total, not per user). Displayed on the dashboard as daily inspiration and contextual learning
  - NEO feed is fetched once per day and cached. Notable close approaches (within 0.05 AU) are flagged as "Asteroid Alert" events in the nightly what-to-see list — though most are not naked-eye visible, astrophotographers with large telescopes may catch them
- **Failure mode:** If NASA API is down, APOD section shows "Image unavailable today" with a placeholder. Asteroid alerts are omitted. All other functionality (weather scoring, planet positions, moon phase) is unaffected since those don't depend on NASA.

### API 3: Nominatim / OpenStreetMap (Geocoding)

- **Base URL:** `https://nominatim.openstreetmap.org`
- **Auth:** None — no key required. Must include a custom User-Agent header per Nominatim usage policy
- **Rate Limit:** 1 request per second (absolute limit)
- **Data provided:** Forward geocoding — converts city name or address into latitude/longitude coordinates
- **How NightCast uses it:** When a user types a location (e.g., "Cherry Springs, PA" or "51.5074, -0.1278"), Nominatim resolves it to precise coordinates. These coordinates feed into Open-Meteo (weather) and client-side astronomical calculations (planet positions depend on observer latitude/longitude). Results are cached in localStorage per location string, so repeat visits to the same location never re-query Nominatim.
- **Failure mode:** If Nominatim is down, the search box shows "Location search unavailable — enter coordinates directly (e.g., 40.7128, -74.0060)." Manual coordinate entry bypasses Nominatim entirely. Previously cached locations continue to work.

### Client-Side Calculations (No API)

NightCast performs significant astronomical computation entirely in the browser using deterministic algorithms:
- **Moon phase, rise, and set times:** Jean Meeus algorithm (accurate to ~1 minute)
- **Planet positions (azimuth, altitude, rise/set):** Simplified VSOP87 ephemeris for Mercury through Saturn
- **Constellation visibility:** Based on observer latitude, date, and time
- **Bortle scale estimate:** Rough light pollution estimate from population density data embedded at build time (derived from census data)

This means the core astronomical value of NightCast works even with zero API connectivity.

---

## 4. Core User Flows

### Onboarding Flow (3 steps to value)

1. **User lands on homepage → clicks "Check Tonight's Sky"** — no signup, no location setup, just one button
2. **Browser requests geolocation (or user types a city name)** — system geocodes via Nominatim, fetches weather from Open-Meteo, computes astronomy client-side
3. **Tonight's dashboard renders in <2 seconds** — star rating, hourly cloud timeline, moon info, top 5 visible objects. User immediately sees whether tonight is worth observing

### Flow 1: Tonight's Conditions Check

1. User enters or auto-detects location
2. System fetches hourly weather forecast (sunset to sunrise) from Open-Meteo
3. System calculates moon phase, moonrise/set, planet positions, and constellation visibility client-side
4. Dashboard renders: overall star rating (1–5), hourly conditions timeline, moon card, "What to See" list sorted by brightness/visibility
5. User taps a planet or object → detail card shows: rise/set times, best viewing window, direction to look, brightness (magnitude)

### Flow 2: 7-Day Stargazing Forecast

1. Authenticated user opens /forecast
2. System fetches 7-day hourly weather from Open-Meteo (single API call returns all 7 days)
3. System computes nightly astronomy data for each night (moon phase changes, planet positions shift)
4. Renders a week view: each night card shows star rating, moon phase icon, key highlight (e.g., "Moonless after 11pm", "Jupiter at opposition")
5. User clicks a night → expands to full hourly detail view identical to tonight's dashboard
6. User identifies Thursday as the best night → taps "Set Reminder" → browser push notification scheduled

---

## 5. Design System

The design matches the audience: astronomers work in the dark. The UI must be dark by default, with warm amber accents evoking starlight. The feel is "observatory control room meets modern dashboard" — precise, calm, data-rich but not cluttered.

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

---

## 6. Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing / Tonight | No | Homepage with "Check Tonight's Sky" CTA. After location entry, renders tonight's full dashboard inline (no page transition) |
| `/forecast` | 7-Day Forecast | Yes | Week-ahead stargazing forecast with nightly scores, expandable to hourly detail |
| `/log` | Observation Log | Yes | Personal observation journal — log sessions, notes, conditions auto-populated from cached weather |
| `/settings` | Settings | Yes | Saved locations (home, dark sites), notification preferences, unit preferences (metric/imperial) |

---

## 7. Pricing

### Free Tier — $0/month

- Tonight's conditions for 1 location (unlimited checks)
- Star rating + hourly cloud timeline + moon info
- Top 5 visible objects list
- NASA APOD daily image
- **Who it's for:** Casual stargazers, parents, anyone checking if tonight is clear
- **Upgrade trigger:** Seeing the 7-day forecast preview (blurred cards for nights 2–7) with "Unlock the full week — $5/mo"

### Pro Tier — $5/month

- Full 7-day stargazing forecast with hourly detail per night
- Unlimited saved locations (home, dark sites, travel destinations)
- Observation logging with auto-populated conditions
- Browser push notification alerts when conditions hit ★★★★+ at any saved location
- Near-Earth asteroid approach alerts
- Extended visible objects list (30+ objects including Messier catalog highlights)
- **Who it's for:** Dedicated amateur astronomers and astrophotographers who plan sessions in advance

### Observatory Tier — $12/month

- Everything in Pro
- Historical conditions lookup (was last Tuesday clear at my dark site?)
- Exportable session reports (PDF) for astronomy club meetings
- Multi-location comparison view (compare 3 dark sites side by side for tonight)
- Priority weather data refresh (5-minute intervals vs 30-minute for free/Pro)
- **Who it's for:** Serious astrophotographers, astronomy club leaders, educators planning field trips

---

## 8. Key User Flows (Detailed)

### Flow 1: First Visit — "Is Tonight Good?"

1. User lands on `/` — sees hero: "Is tonight a good night to stargaze?" with a location search bar
2. User clicks search bar → browser prompts for geolocation (or user types "Denver, CO")
3. System geocodes location via Nominatim (or uses browser coords) → caches result in localStorage
4. System fetches tonight's hourly forecast from Open-Meteo (sunset to sunrise, ~12 hours of data)
5. System computes moon phase, moonrise/set, planet positions, Bortle estimate client-side
6. Dashboard animates in: large star rating (e.g., ★★★★☆), hourly cloud cover timeline (bar chart), moon card with phase icon and rise/set times, "What to See Tonight" list
7. **Error state — Nominatim fails:** Search bar shows inline error "Location search unavailable. Try entering coordinates (e.g., 40.71, -74.01)." Manual coordinate entry triggers the same flow from step 4.
8. **Error state — Open-Meteo fails:** Dashboard renders astronomical data only (moon, planets, objects). Weather section shows "Weather data temporarily unavailable" with amber banner. Star rating displays "N/A" since it depends on cloud data.

### Flow 2: Planning the Best Night This Week

1. User navigates to `/forecast` (prompted to sign up if not authenticated)
2. System fetches 7-day hourly forecast from Open-Meteo (single request)
3. System computes per-night astronomy (moon phase advances ~12° per night, planet positions shift)
4. Week view renders: 7 cards, each showing date, star rating, moon phase icon, sunset/sunrise times, one highlight phrase (e.g., "Moonless 10pm–4am")
5. User sees Thursday is ★★★★★ → taps card to expand
6. Expanded view: full hourly breakdown identical to tonight's dashboard, but for Thursday
7. User taps "Remind Me" → browser requests push notification permission → confirmation toast
8. Thursday 6pm: push notification fires: "Clear skies tonight in Denver ★★★★★ — sunset at 7:42pm, best window 9:30pm–3:00am"
9. **Error state — user denies notification permission:** "Remind Me" button changes to "Add to Calendar" with downloadable .ics file as fallback

### Flow 3: Logging an Observation Session

1. After observing, user opens `/log` → taps "New Session"
2. Form auto-populates: date (tonight), location (last used), conditions (from cached Open-Meteo data — cloud %, wind, temp, moon phase)
3. User fills in: objects observed (autocomplete from Messier/NGC catalog), notes (free text), session duration, equipment used (dropdown)
4. User saves → session appears in chronological log with conditions badge (★★★★☆)
5. Over time, log builds into a personal observation history with stats: total sessions, favorite objects, hours under the stars
6. **Error state — no cached weather for the session date:** Conditions fields show "Manual entry" mode. User can type conditions or leave blank.

---

## 9. Technical Constraints

### Performance Targets

- **Initial dashboard render:** < 2 seconds from location entry to full dashboard (weather fetch + client-side astro calculation)
- **Client-side astronomy computation:** < 100ms for all calculations (moon + 6 planets + 20 deep sky objects)
- **Open-Meteo API response:** < 500ms typical (their SLA). If > 2 seconds, show astronomical data immediately and lazy-load weather when ready
- **7-day forecast page load:** < 3 seconds including all 7 nights computed

### Data Handling

- **Client-side:** All astronomical calculations (moon, planets, constellations, Bortle estimate). Location caching in localStorage. Observation log stored in Supabase (authenticated users)
- **Server-side (Next.js API routes):** Proxy for Nominatim (to add User-Agent header and respect rate limits server-side), NASA API key storage (never exposed to client), Open-Meteo calls can be client-side (no auth needed) or proxied for caching

### Rate Limit Strategy

- **Open-Meteo:** No hard limit, but implement 30-minute client-side cache per location. Pro tier refreshes every 5 minutes. This reduces redundant calls and respects fair use
- **NASA:** Global server-side cache. APOD fetched once at midnight UTC, cached for 24 hours. NEO feed fetched once daily. Zero per-user API calls to NASA
- **Nominatim:** Server-side proxy with 1 req/sec throttle. Client-side localStorage cache per location string (permanent until cleared). A user checking the same location never hits Nominatim twice

### Persistence

- **localStorage:** Cached locations (coords + name), last weather fetch per location, user preferences (units, default location)
- **Supabase:** User accounts (email + password), saved locations (Pro tier), observation log entries, notification preferences

### API Cost Per User (Per Active Rule)

- **Free user (1 check/day):** ~1 Open-Meteo call/day (cached 30min), 0 NASA (global cache), 0–1 Nominatim (cached after first). Annual API cost: $0
- **Pro user (3 checks/day, 3 locations):** ~3 Open-Meteo calls/day (one per location, cached), 0 NASA, 0 Nominatim (cached). Annual API cost: $0
- **At 10,000 monthly active users:** ~10,000 Open-Meteo calls/day (well within fair use for a non-commercial-scale app), 2 NASA calls/day total, ~200 unique Nominatim calls/day (within 86,400/day capacity). All free tiers have massive headroom

---

## 10. v1 vs v2 Scope

### v1 — Build This

- Tonight's conditions dashboard (star rating, hourly cloud timeline, moon card)
- Location search via Nominatim with browser geolocation fallback
- Client-side moon phase, sunrise/sunset, and planet position calculations
- "What to See Tonight" list: 5 planets (Mercury–Saturn) + 10 brightest Messier objects with visibility windows
- NASA APOD daily image on dashboard
- 7-day stargazing forecast (Pro tier, gated)
- User auth (email + password via Supabase)
- 1 saved location (free) / unlimited saved locations (Pro)
- Dark mode only (matches the audience)
- Mobile responsive
- Free tier + Pro tier ($5/mo)

### v2 — Deferred

- Observation logging (personal journal with auto-populated conditions)
- Observatory tier ($12/mo) with historical lookups and PDF exports
- Browser push notification alerts for good conditions
- Multi-location comparison view (side-by-side dark site scoring)
- Near-Earth asteroid alerts from NASA NEO feed
- Interactive sky map (visual representation of what's where in the sky)
- Light pollution overlay using Bortle scale estimates
- Astronomy club features (shared observation logs, group planning)
- .ics calendar export for planned sessions
- Expanded object catalog (full Messier catalog, bright NGC objects)

### Scope Boundary

**v1 ships when:** A user can enter a location, see tonight's stargazing quality score with hourly conditions and visible objects, and view a 7-day forecast. Auth and Pro tier gating are functional. `npm run build` passes clean.

**v2 begins when:** First 50 Pro subscribers confirm the core value proposition (people actually plan sessions using the 7-day forecast).
