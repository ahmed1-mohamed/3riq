import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/Reveal";

const wa = process.env.NEXT_PUBLIC_WHATSAPP; // digits only, e.g. 2010XXXXXXXX
const mail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  const rows = [
    { l: t("ig"), v: "@3riq.store", href: "https://www.instagram.com/3riq.store" },
    ...(wa ? [{ l: t("wa"), v: `+${wa}`, href: `https://wa.me/${wa}` }] : []),
    ...(mail ? [{ l: t("mail"), v: mail, href: `mailto:${mail}` }] : []),
  ];
  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <h1 className="display fade-in text-6xl md:text-[8rem]">{t("title")}</h1>
      <p className="fade-in mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground" style={{ "--d": "300ms" } as React.CSSProperties}>{t("lead")}</p>
      <div className="mt-16 border-t border-ink">
        {rows.map((r, i) => (
          <Reveal key={r.l} delay={i * 80}>
            <a href={r.href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between border-b border-border py-7 transition-colors hover:text-clay">
              <span className="eyebrow">{r.l}</span>
              <span className="text-xl tnum md:text-3xl" dir="ltr">{r.v}</span>
            </a>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">{t("hours")}</p>
    </div>
  );
}
