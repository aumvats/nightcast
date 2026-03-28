import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.NASA_API_KEY || 'DEMO_KEY';

  try {
    const res = await fetch(`https://api.nasa.gov/planetary/apod?api_key=${apiKey}`, {
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'NASA APOD unavailable' },
        { status: 502 }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch APOD' },
      { status: 502 }
    );
  }
}
