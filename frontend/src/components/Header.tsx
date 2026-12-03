"use client";
import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useCart } from "@/providers/CartProvider";
import { Logo } from "./Logo";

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

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  const other = locale === "ar" ? "en" : "ar";
  const links = [
    { href: "/shop", label: t("shop") },
    { href: "/story", label: t("story") },
  ] as const;

  return (
    <header className={`sticky top-0 z-40 transition-colors duration-500 ${solid || open ? "bg-background/92 backdrop-blur-md border-b border-border" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-20 md:px-10">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label="3Riq"><Logo /></Link>
          <nav className="hidden items-center gap-8 md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="u-link text-sm">{l.label}</Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-1 md:gap-5">
          <Link href={pathname} locale={other} className="hidden px-2 text-sm md:block u-link">{t("lang")}</Link>
          {session ? (
            <div className="hidden items-center gap-5 md:flex">
              <Link href="/account/orders" className="u-link text-sm">{t("account")}</Link>
              <button onClick={() => signOut({ callbackUrl: `/${locale}` })} className="u-link text-sm text-muted-foreground">{t("logout")}</button>
            </div>
          ) : (
            <Link href="/login" className="u-link hidden text-sm md:block">{t("login")}</Link>
          )}
          <Link href="/cart" className="relative flex h-11 w-11 items-center justify-center" aria-label={t("cart")}>
            <BagIcon />
            {count > 0 && (
              <span className="absolute -end-0.5 top-1 flex h-[17px] min-w-[17px] items-center justify-center bg-ink px-1 text-[10px] font-semibold text-bone">{count}</span>
            )}
          </Link>
          <button className="flex h-11 w-11 items-center justify-center md:hidden" onClick={() => setOpen((o) => !o)} aria-label={t("menu")} aria-expanded={open}>
            <span className="relative block h-3 w-6">
              <span className={`absolute inset-x-0 top-0 h-px bg-ink transition-transform duration-500 ${open ? "translate-y-[6px] rotate-45" : ""}`} />
              <span className={`absolute inset-x-0 bottom-0 h-px bg-ink transition-transform duration-500 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
            </span>
          </button>
        </div>
      </div>
      <div className={`grid overflow-hidden transition-[grid-template-rows] duration-500 md:hidden ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <nav className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-1 px-5 pb-8 pt-4">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="display border-b border-border py-4 text-4xl">{l.label}</Link>
            ))}
            {session ? (
              <>
                <Link href="/account/orders" className="py-4 text-lg">{t("account")}</Link>
                <button onClick={() => signOut({ callbackUrl: `/${locale}` })} className="py-2 text-start text-muted-foreground">{t("logout")}</button>
              </>
            ) : (
              <Link href="/login" className="py-4 text-lg">{t("login")}</Link>
            )}
            <Link href={pathname} locale={other} className="py-2 text-muted-foreground">{t("lang")}</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
