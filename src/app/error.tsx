'use client';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="w-14 h-14 rounded-full bg-error/15 flex items-center justify-center mb-5">
        <svg className="w-7 h-7 text-error" viewBox="0 0 20 20" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <h1 className="font-heading text-[22px] font-bold text-foreground mb-2 tracking-tight">
        Something went wrong
      </h1>
      <p className="text-sm text-muted mb-6 max-w-sm">
        An unexpected error occurred. Please try again.
      </p>
      <button
        onClick={reset}
        className="bg-primary text-white px-5 py-2 rounded-[10px] text-sm font-medium hover:bg-primary/85 transition-all duration-200 active:scale-[0.97] cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}
