import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/Reveal";
import { TaurusMark } from "@/components/Logo";

export default async function Story({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("story");
  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <TaurusMark className="fade-in h-10 w-10 text-clay" />
      <h1 className="display mt-8 text-[clamp(4.5rem,16vw,14rem)]">{t("title")}</h1>
      <p className="fade-in mt-10 max-w-2xl text-xl leading-relaxed" style={{ "--d": "500ms" } as React.CSSProperties}>{t("lead")}</p>
      <div className="mt-24 grid border-t border-ink md:grid-cols-3">
        {[1, 2, 3].map((n) => (
          <Reveal key={n} delay={n * 100} className="border-b border-border py-10 md:border-b-0 md:pe-10">
            <h2 className="display text-3xl">{t(`b${n}t` as "b1t")}</h2>
            <p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">{t(`b${n}d` as "b1d")}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
