export function TaurusMark({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden>
      <path d="M2.5 4C2.5 13.5 8.5 18 16 18s13.5-4.5 13.5-14C27 10.2 22 13.6 16 13.6S5 10.2 2.5 4Z" />
      <circle cx="16" cy="25" r="5" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`} dir="ltr">
      <TaurusMark className="h-[26px] w-[26px]" />
      <span className="leading-none" style={{ fontFamily: "var(--font-display)", fontStretch: "125%", fontWeight: 800, fontSize: "1.3rem", letterSpacing: "-0.045em" }}>3Riq</span>
    </span>
  );
}
