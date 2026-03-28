import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'NightCast — 7-Day Stargazing Forecast',
  description: 'Plan your best stargazing night this week with a 7-day forecast featuring hourly cloud cover, moon phase, and visible objects.',
};

export default function ForecastLayout({ children }: { children: React.ReactNode }) {
  return children;
}
