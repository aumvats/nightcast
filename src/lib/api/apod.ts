import type { ApodData } from '@/types';

export async function fetchApod(): Promise<ApodData | null> {
  try {
    const res = await fetch('/api/apod');
    if (!res.ok) return null;
    const json = await res.json();
    return {
      title: json.title,
      explanation: json.explanation,
      url: json.url,
      mediaType: json.media_type || 'image',
      date: json.date,
    };
  } catch {
    return null;
  }
}
