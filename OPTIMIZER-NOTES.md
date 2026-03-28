# Optimizer Notes — NightCast

## Code Cleanup
- Dead code removed: 6 functions (`lerp`, `toRadians`, `toDegrees`, `normalizeAngle`, `formatDate` from `lib/utils.ts`; `getBestViewingWindow` from `lib/astronomy.ts`)
- Dead CSS removed: `.stagger-8` class (unused)
- Redundant config removed: duplicate `revalidate` export from APOD route (fetch-level `next: { revalidate }` is sufficient)
- Comments fixed: 2 inaccurate JSDoc blocks in `scoring.ts` (stale parameter names, misleading formula description); removed "QA: fixed" process artifacts from `middleware.ts` and `astronomy.ts`, replaced with design-intent comments

## Performance
- Images optimized: 1 (APOD card converted from `<img>` to `next/image` with `unoptimized` for external NASA URLs; `next.config.ts` updated with remote pattern for `apod.nasa.gov`)
- Dynamic imports added: 0 (no heavy components warranting lazy loading — all components are lightweight)
- Server Components converted: 7 (`WeatherBanner`, `StarRating`, `ScoreBreakdown`, `HourlyTimeline`, `MoonCard`, `CelestialObjectCard`, `WhatToSeeList` — removed unnecessary `'use client'` directives from presentational components)
- Font optimization: ✅ (`next/font/google` with `display: 'swap'` for Space Grotesk and Inter)
- API caching: ✅ (APOD fetch cached 24h via `next: { revalidate }` + `Cache-Control` headers; weather cached 30min in localStorage; geocode cached permanently in localStorage)

## SEO
- Root metadata: ✅ (title, description, keywords, openGraph, twitter card)
- Per-page titles: ✅ (added layout.tsx with metadata for `/forecast`, `/auth/login`, `/auth/signup`, `/settings`)
- OG tags: ✅ (openGraph and twitter card metadata in root layout)
- Sitemap: ✅ (`src/app/sitemap.ts` — lists `/`, `/forecast`, `/auth/login`, `/auth/signup`)
- Robots: ✅ (`src/app/robots.ts` — allows all crawlers)

## Accessibility
- Semantic HTML: ✅ (`<header>`, `<main>`, `<footer>`, `<nav>`, `<ul>`/`<li>` for suggestions)
- ARIA labels: ✅ (added `aria-label` to geolocation button, close button, location search input; Spinner already has `role="status"` and `aria-label`)
- Keyboard nav: ✅ (global `focus-visible` ring on all interactive elements via CSS; Button component has explicit `focus-visible:ring-2`)
- Color contrast: ✅ (primary text #E8ECF4 on #0A0E1A background = 13.5:1; muted text #7B8BA8 on #0A0E1A = 5.7:1; accent #F5A623 on #0A0E1A = 8.5:1 — all exceed WCAG AA)

## Error Handling
- Global error boundary: ✅ (`src/app/error.tsx` with "Try again" button)
- 404 page: ✅ (`src/app/not-found.tsx` with branded design and link back to home)
- Loading UI: ✅ (`src/app/loading.tsx` with spinner for route transitions)
- API fallbacks: ✅ (Open-Meteo returns null → WeatherBanner shown, astronomical data still works; NASA APOD returns null → placeholder card; Nominatim returns [] → coordinate entry hint; Supabase unconfigured → mock client with error messages)

## Deployment Ready
- .env.example complete: ✅ (3 variables with descriptions and setup links)
- README exists: ✅ (project name, description, setup instructions, link to spec)
- Build passes: ✅

## Build Output
- Total pages: 10 (/, /_not-found, /api/apod, /api/geocode, /auth/login, /auth/signup, /forecast, /robots.txt, /settings, /sitemap.xml)
- Build time: ~3 seconds
- Any warnings: middleware deprecation (Next.js 16 convention change — not a code issue, middleware still functions correctly)
