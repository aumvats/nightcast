# Design Notes — NightCast

## Design System Applied

- Color tokens: ✅ all 10 colors match spec exactly (#3B82F6, #0A0E1A, #141B2D, #1E2A42, #E8ECF4, #7B8BA8, #F5A623, #10B981, #EF4444, #F59E0B)
- Typography: ✅ Space Grotesk headings, Inter body, sizes corrected to spec (h1: 28px/700, h2: 22px/600, h3: 18px/600, body: 15px/1.6)
- Spacing: ✅ 4px base unit respected, consistent padding/gaps using Tailwind's 4px scale
- Border radii: ✅ sm=6px, md=10px, lg=16px, full=9999px — components standardized to 10px (md)
- Animations: ✅ fast=120ms, normal=200ms, slow=350ms with ease-out easing

## Changes Made

1. **src/app/globals.css** — Added animation keyframes (fade-in, slide-up, scale-in, bar-fill, star-pop, shimmer), stagger delay utilities, focus-visible ring, skeleton shimmer class, body font-size 15px/1.6 line-height per spec
2. **src/components/ui/Button.tsx** — Updated to rounded-[10px], added active:scale-[0.97] press feedback, focus-visible ring, shadow on primary variant with hover lift
3. **src/components/ui/Card.tsx** — Updated to rounded-[10px], increased padding to p-5
4. **src/components/ui/Badge.tsx** — Refined opacity levels, uppercase 11px tracking for premium feel
5. **src/components/ui/Spinner.tsx** — Changed spinner accent color from primary to amber (matches theme), adjusted border widths per size
6. **src/components/ui/ErrorMessage.tsx** — Updated border radius to 10px, added slide-up entrance animation
7. **src/components/layout/Header.tsx** — Added active route highlighting via usePathname, nav links with rounded hover backgrounds, logo hover scale, tighter tracking
8. **src/components/layout/Footer.tsx** — Made responsive (stacks on mobile), added dot separator, reduced text size
9. **src/components/location/LocationSearch.tsx** — Input rounded to 10px, focus ring + glow, location button hover accent color with bg tint
10. **src/components/location/LocationSuggestions.tsx** — Rounded dropdown, shadow-xl, scale-in entrance animation
11. **src/components/dashboard/StarRating.tsx** — Added star-pop animation with staggered delays, amber drop-shadow glow on filled stars
12. **src/components/dashboard/ScoreBreakdown.tsx** — Added bar-fill animation with staggered delays, thinner bars (h-1.5), tabular-nums on values
13. **src/components/dashboard/HourlyTimeline.tsx** — Improved tooltip (rounded, shadow, better structure), bar hover feedback, tabular-nums on labels
14. **src/components/dashboard/MoonCard.tsx** — Added radial gradient glow behind moon SVG, drop-shadow, better spacing
15. **src/components/dashboard/CelestialObjectCard.tsx** — Added group hover with icon scale-110, refined border opacity transitions, tabular-nums
16. **src/components/dashboard/WhatToSeeList.tsx** — Accent-colored visible count, tighter spacing
17. **src/components/dashboard/ApodCard.tsx** — Replaced animate-pulse skeleton with shimmer gradient, fade-in on content load, taller image
18. **src/components/dashboard/WeatherBanner.tsx** — Slide-up entrance, refined opacity, top-aligned icon
19. **src/app/page.tsx** — Hero typography to 28px/36px per spec, staggered slide-up for all dashboard sections, pro upsell card with amber accent border and amber CTA button, max-w narrowed to 5xl
20. **src/app/forecast/page.tsx** — Typography to 28px, entrance animations on header/search/results
21. **src/components/forecast/NightCard.tsx** — Hover lift effect (-translate-y-0.5 + shadow), refined selected state
22. **src/components/forecast/NightDetailDrawer.tsx** — Slide-up entrance, 22px heading, close button with hover background
23. **src/app/auth/login/page.tsx** — Input styling unified (rounded-[10px], focus ring+glow), label font-medium, links with transition
24. **src/app/auth/signup/page.tsx** — Same input styling, success state with checkmark icon in green circle
25. **src/app/settings/page.tsx** — 28px page heading, section dividers in account card, upgrade CTA with amber accent border

## Responsive Status

| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ (hero stacks, max-w-md search, grid collapses) |
| `/forecast` | ✅ | ✅ (grid-cols-2 on small, cards stack) |
| `/auth/login` | ✅ | ✅ (max-w-sm, full-width form) |
| `/auth/signup` | ✅ | ✅ (max-w-sm, full-width form) |
| `/settings` | ✅ | ✅ (max-w-2xl, cards stack) |

## Microinteractions Added

- **Page load**: fade-in + slide-up entrance animations on all page content
- **Dashboard sections**: staggered reveals (60ms intervals) so cards enter sequentially
- **Star rating**: star-pop animation with per-star stagger (80ms each), amber glow on active stars
- **Score bars**: bar-fill animation with stagger (120ms between bars), scales from 0 width
- **Skeleton loading**: shimmer gradient animation replacing static pulse
- **Location suggestions**: scale-in dropdown entrance
- **Buttons**: active:scale-[0.97] press feedback, shadow lift on hover
- **NightCard**: -translate-y-0.5 lift + shadow on hover
- **Celestial objects**: icon scale-110 on row hover
- **Logo**: scale-110 on hover
- **Nav links**: rounded background tint on hover
- **All interactive elements**: focus-visible ring (2px primary)

## Build Status

- After design pass: ✅ PASS
