# NightCast — Stargazing Forecast Intelligence

Enter your location — instantly see if tonight is worth setting up your telescope, what's visible, and when to look.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```

   Required variables:
   - `NASA_API_KEY` — Free key from [api.nasa.gov](https://api.nasa.gov). Falls back to `DEMO_KEY` (30 req/hr) if unset.
   - `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Your Supabase anon key

3. Run the dev server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Spec

See [PROJECT-1774672215-SPEC.md](./PROJECT-1774672215-SPEC.md) for the full product specification.
