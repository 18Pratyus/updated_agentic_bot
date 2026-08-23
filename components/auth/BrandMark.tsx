// GitaNova wordmark + glyph. The "G" is a single stroked path so the gradient
// reads cleanly at any size and the whole lockup stays under 1 KB.

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
        <defs>
          <linearGradient id="gn-logo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--brand-emerald)" />
            <stop offset="55%" stopColor="var(--brand-cyan)" />
            <stop offset="100%" stopColor="var(--brand-violet)" />
          </linearGradient>
        </defs>
        <path
          d="M26.9 10.9A12 12 0 1 0 26.9 21.1L26.9 16.4 18.6 16.4"
          fill="none"
          stroke="url(#gn-logo)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-lg font-semibold tracking-tight text-foreground">GitaNova</span>
    </span>
  );
}
