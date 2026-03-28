import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center mb-5">
        <svg className="w-7 h-7 text-accent" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
      </div>
      <h1 className="font-heading text-[28px] font-bold text-foreground mb-2 tracking-tight">
        404
      </h1>
      <p className="text-sm text-muted mb-6 max-w-sm">
        This page doesn&apos;t exist. Maybe the stars moved it.
      </p>
      <Link
        href="/"
        className="bg-primary text-white px-5 py-2 rounded-[10px] text-sm font-medium hover:bg-primary/85 transition-all duration-200 active:scale-[0.97]"
      >
        Back to Tonight&apos;s Sky
      </Link>
    </div>
  );
}
