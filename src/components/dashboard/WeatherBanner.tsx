interface WeatherBannerProps {
  visible: boolean;
}

export function WeatherBanner({ visible }: WeatherBannerProps) {
  if (!visible) return null;

  return (
    <div className="bg-warning/8 border border-warning/25 rounded-[10px] px-4 py-3.5 flex items-start gap-3 animate-slide-up">
      <svg className="h-5 w-5 text-warning shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
      </svg>
      <div>
        <p className="text-sm text-foreground font-medium">Weather data temporarily unavailable</p>
        <p className="text-xs text-muted mt-0.5 leading-relaxed">Cloud and wind conditions unknown — check your local forecast. Astronomical data (moon, planets) is still accurate.</p>
      </div>
    </div>
  );
}
