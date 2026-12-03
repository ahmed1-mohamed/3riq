import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";

export async function Footer() {
  const t = await getTranslations("footer");
  const n = await getTranslations("nav");
  return (
    <footer className="site-footer mt-32 bg-ink text-bone">
      <div className="mx-auto max-w-7xl px-5 py-16 md:px-10 md:py-24">
        <p className="display latin text-[clamp(3rem,11vw,9rem)] opacity-95" dir="ltr">Quality.<br />Defined.</p>
        <div className="mt-16 flex flex-col gap-10 border-t border-bone/15 pt-8 md:flex-row md:items-end md:justify-between">
          <Logo />
          <nav className="flex gap-8 text-sm text-bone/70">
            <Link href="/shop" className="u-link">{n("shop")}</Link>
            <Link href="/story" className="u-link">{n("story")}</Link>
            <Link href="/contact" className="u-link">{n("contact")}</Link>
            <a href="https://www.instagram.com/3riq.store" target="_blank" rel="noopener noreferrer" className="u-link">{t("ig")}</a>
          </nav>
          <p className="text-xs text-bone/50">© {new Date().getFullYear()} 3Riq. {t("rights")}</p>
        </div>
      </div>
    </footer>
  );
}
