import { NextRequest, NextResponse } from 'next/server';

let lastRequestTime = 0;

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q');
  if (!q) {
    return NextResponse.json({ error: 'Missing query parameter' }, { status: 400 });
  }

  // Enforce 1 req/sec rate limit
  const now = Date.now();
  if (now - lastRequestTime < 1000) {
    return NextResponse.json({ error: 'Rate limited — try again in a moment' }, { status: 429 });
  }
  lastRequestTime = now;

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=5`,
      {
        headers: {
          'User-Agent': 'NightCast/1.0 (stargazing-forecast-app)',
        },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ error: 'Geocoding service unavailable' }, { status: 502 });
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Geocoding request failed' }, { status: 502 });
  }
}
