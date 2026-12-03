"use client";
import { useEffect, useRef } from "react";

/** Moves its child a few pixels against scroll. Off for reduced motion. */
export function Parallax({ children, speed = 0.06, className = "" }: { children: React.ReactNode; speed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { if (ref.current && window.scrollY < 1400) ref.current.style.transform = `translateY(${window.scrollY * speed}px)`; });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [speed]);
  return <div ref={ref} className={className}>{children}</div>;
}
