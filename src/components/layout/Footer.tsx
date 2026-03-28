export function Footer() {
  return (
    <footer className="border-t border-border/70 mt-auto py-6">
      <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
        <span className="tracking-wide">NightCast — Stargazing forecast intelligence</span>
        <div className="flex gap-4">
          <span>Weather by Open-Meteo</span>
          <span className="text-border">·</span>
          <span>Images by NASA</span>
        </div>
      </div>
    </footer>
  );
}
