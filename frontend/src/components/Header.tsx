"use client";
import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/providers/CartProvider";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[21px] w-[21px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
      <path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
    </svg>
  );
}

export function Header() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const { count } = useCart();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const [bump, setBump] = useState(false);
  const last = useRef(0);
  const prevCount = useRef(count);

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 8);
      setAway(y > 240 && y > last.current + 4);
      if (y < last.current - 4 || y <= 240) setAway(false);
      last.current = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (count > prevCount.current) { setBump(true); const id = setTimeout(() => setBump(false), 520); prevCount.current = count; return () => clearTimeout(id); }
    prevCount.current = count;
  }, [count]);

  const other = locale === "ar" ? "en" : "ar";
  const links = [
    { href: "/shop", label: t("shop") },
    { href: "/shop?category=hoodies", label: t("hoodies") },
    { href: "/shop?category=sweatpants", label: t("sweatpants") },
    { href: "/shop?sort=newest", label: t("new") },
    { href: "/story", label: t("story") },
    { href: "/contact", label: t("contact") },
  ] as const;
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className={`hdr sticky top-0 z-40 ${away && !open ? "away" : ""} ${solid || open ? "border-b border-border backdrop-blur-md" : "border-b border-transparent"}`} style={solid || open ? { background: "var(--header)" } : undefined}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-10">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label="3Riq"><Logo /></Link>
          <nav className="hidden items-center gap-7 lg:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="u-link text-sm">{l.label}</Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1 md:gap-5">
          <Link href={pathname} locale={other} className="icon-btn" aria-label={t("language")} title={t("lang")}><GlobeIcon /></Link>
          <ThemeToggle />
          {session ? (
            <div className="hidden items-center gap-5 lg:flex">
              {isAdmin && <Link href="/admin" className="u-link text-sm text-clay">{t("admin")}</Link>}
              <Link href="/account/orders" className="u-link text-sm">{t("account")}</Link>
              <button onClick={() => signOut({ callbackUrl: `/${locale}` })} className="u-link text-sm text-muted-foreground">{t("logout")}</button>
            </div>
          ) : (
            <Link href="/login" className="u-link hidden text-sm lg:block">{t("login")}</Link>
          )}
          <Link href="/cart" className="icon-btn relative" aria-label={t("cart")}>
            <BagIcon />
            {count > 0 && (
              <span className={`absolute -end-0.5 top-1 flex ${bump ? "bump" : ""} h-[17px] min-w-[17px] items-center justify-center bg-ink px-1 text-[10px] font-semibold text-bone`}>{count}</span>
            )}
          </Link>
          <button className="flex h-11 w-11 items-center justify-center lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={t("menu")} aria-expanded={open}>
            <span className="relative block h-3 w-6">
              <span className={`absolute inset-x-0 top-0 h-px bg-ink transition-transform duration-500 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-px bg-ink transition-transform duration-500 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      <div className={`grid overflow-hidden transition-[grid-template-rows] duration-500 lg:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <nav className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-1 px-5 pb-8 pt-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="display border-b border-border py-3.5 text-3xl">{l.label}</Link>
            ))}
            {session ? (
              <>
                {isAdmin && <Link href="/admin" className="py-4 text-lg text-clay">{t("admin")}</Link>}
                <Link href="/account/orders" className="py-4 text-lg">{t("account")}</Link>
                <button onClick={() => signOut({ callbackUrl: `/${locale}` })} className="py-2 text-start text-muted-foreground">{t("logout")}</button>
              </>
            ) : (
              <Link href="/login" className="py-4 text-lg">{t("login")}</Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
