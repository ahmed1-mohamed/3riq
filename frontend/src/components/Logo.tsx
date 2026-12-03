export function TaurusMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="16" cy="20" r="6.5" />
      <path d="M4.5 5.5c0 6.5 4.8 9.6 11.5 9.6S27.5 12 27.5 5.5" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} dir="ltr">
      <TaurusMark className="h-6 w-6" />
      <span className="display text-[1.35rem] !leading-none tracking-[-0.04em]" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.04em", textTransform: "none" }}>3Riq</span>
    </span>
  );
}
