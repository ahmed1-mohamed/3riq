"use client";
import { useTranslations } from "next-intl";

export function ThemeToggle() {
  const t = useTranslations("nav");
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("3riq-theme", dark ? "dark" : "light"); } catch { /* private mode */ }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#12110e" : "#f3efe7");
  };
  return (
    <button onClick={toggle} className="icon-btn" aria-label={t("theme")} title={t("theme")}>
      <svg viewBox="0 0 24 24" className="theme-ico h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17Z" fill="currentColor" />
      </svg>
    </button>
  );
}
