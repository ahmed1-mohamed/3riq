import { getTranslations, setRequestLocale } from "next-intl/server";
import { GarmentArt } from "@/components/GarmentArt";
import { ProductCard } from "@/components/ProductCard";
import { Parallax } from "@/components/Parallax";
import { Reveal } from "@/components/Reveal";
import { Words } from "@/components/Words";
import { Link } from "@/i18n/navigation";
import { getProducts } from "@/lib/api";
import type { Product } from "@/lib/types";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("home");
  let products: Product[] = [];
  try { products = (await getProducts("pageSize=4")).items; } catch { /* API offline: page still renders */ }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-16 pt-8 md:grid-cols-12 md:px-10 md:pb-28 md:pt-14">
          <div className="md:col-span-7 md:pt-10">
            <p className="eyebrow fade-in" style={{ "--d": "100ms" } as React.CSSProperties}>{t("eyebrow")}</p>
            <h1 className="display latin mt-6 text-[clamp(3.6rem,17vw,6.5rem)] md:text-[clamp(5rem,8.6vw,9.5rem)]" dir="ltr">
              <span className="line-mask"><span style={{ "--d": "150ms" } as React.CSSProperties}>Quality.</span></span>
              <span className="line-mask"><span className="serif" style={{ "--d": "290ms", fontSize: "1.04em", lineHeight: 1 } as React.CSSProperties}>Defined.</span></span>
            </h1>
            <p className="fade-in mt-8 max-w-md text-[1.05rem] leading-relaxed text-muted-foreground" style={{ "--d": "700ms" } as React.CSSProperties}>
              {t("caption")}
            </p>
            <div className="fade-in mt-10 flex flex-wrap gap-3" style={{ "--d": "850ms" } as React.CSSProperties}>
              <Link href="/shop" className="btn">{t("cta")}</Link>
              <Link href="/story" className="btn btn-ghost">{t("cta2")}</Link>
            </div>
          </div>
          <div className="relative md:col-span-5">
            <Parallax speed={-0.05}><div className="wipe relative aspect-[4/5] bg-tile" style={{ "--d": "250ms" } as React.CSSProperties}>
              <GarmentArt kind="oversized" color="Black" className="absolute inset-0 h-full w-full p-[8%]" />
              <span className="absolute bottom-4 start-4 text-[11px] uppercase tracking-[0.18em] text-muted-foreground" dir="ltr">Oversized Hoodie / 01</span>
            </div></Parallax>
            <div className="fade-in absolute -bottom-6 end-4 hidden aspect-square w-32 bg-card shadow-[0_20px_40px_-24px_rgba(20,19,15,.5)] md:block" style={{ "--d": "700ms" } as React.CSSProperties}>
              <GarmentArt kind="pants" color="Sand" className="h-full w-full p-3" />
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="overflow-hidden border-y border-border py-5" aria-hidden dir="ltr">
        <div className="marquee">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="display flex items-center gap-10 pe-10 text-2xl md:text-3xl" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em", textTransform: "uppercase", fontWeight: 700 }}>
              {t("marquee")} <span className="h-1.5 w-1.5 rounded-full bg-clay" />
            </span>
          ))}
        </div>
      </div>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-5 pt-24 md:px-10 md:pt-32">
        <Reveal className="flex items-end justify-between">
          <Words text={t("featured")} className="display text-5xl md:text-7xl" />
          <Link href="/shop" className="u-link pb-1 text-sm">{t("all")}</Link>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
          {products.map((p, i) => (<Reveal key={p.id} delay={i * 90}><ProductCard p={p} /></Reveal>))}
        </div>
      </section>

      {/* Pillars */}
      <section className="mx-auto max-w-7xl px-5 pt-28 md:px-10 md:pt-40">
        <Reveal><p className="eyebrow">{t("pillarsTitle")}</p></Reveal>
        <div className="mt-8 grid border-t border-ink md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Reveal key={n} delay={n * 100} className="border-b border-border py-10 md:border-b-0 md:pe-10 md:[&:not(:last-child)]:border-e">
              <span className="text-xs tabular-nums text-muted-foreground" dir="ltr">0{n}</span>
              <h3 className="display mt-6 text-3xl md:text-4xl">{t(`p${n}t` as "p1t")}</h3>
              <p className="mt-4 max-w-xs leading-relaxed text-muted-foreground">{t(`p${n}d` as "p1d")}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto mt-28 max-w-7xl px-5 md:mt-40 md:px-10">
        <Reveal className="bg-ink px-6 py-20 text-bone md:px-16 md:py-32">
          <Words text={t("storyTitle")} className="display max-w-4xl text-[clamp(2.6rem,7vw,6rem)]" />
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-bone/70">{t("storyBody")}</p>
          <Link href="/story" className="btn mt-12 !border-bone !bg-bone !text-ink hover:!bg-transparent hover:!text-bone">{t("cta2")}</Link>
        </Reveal>
      </section>
    </>
  );
}
