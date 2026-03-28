export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div
        className="h-10 w-10 animate-spin rounded-full border-[2.5px] border-border/60 border-t-accent"
        role="status"
        aria-label="Loading"
      />
      <p className="text-sm text-muted">Loading...</p>
    </div>
  );
}
