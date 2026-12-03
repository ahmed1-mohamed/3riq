"use client";
import { useEffect, useRef } from "react";

/** Heading text revealed word by word through a mask. Works in both languages. */
export function Words({ text, className = "", as: Tag = "h2" }: { text: string; className?: string; as?: "h1" | "h2" | "h3" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("w-in"); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Comp = Tag as React.ElementType;
  return (
    <Comp ref={ref} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden>
          <span className="w-mask"><span style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>{w}</span></span>{" "}
        </span>
      ))}
    </Comp>
  );
}
