import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import { getProducts } from "@/lib/api";
import type { Paged, Product } from "@/lib/types";

export default async function Shop({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ category?: string; sort?: string }> }) {
  const { locale } = await params;
  const { category, sort } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("shop");
  const qs = new URLSearchParams({ pageSize: "48" });
  if (category) qs.set("category", category);
  if (sort) qs.set("sort", sort);
  let data: Paged<Product> | null = null;
  try { data = await getProducts(qs.toString()); } catch { /* offline */ }

  const cats = [{ k: "", l: t("all") }, { k: "hoodies", l: t("hoodies") }, { k: "sweatpants", l: t("sweatpants") }];
  const sorts = [{ k: "", l: t("newest") }, { k: "price_asc", l: t("priceAsc") }, { k: "price_desc", l: t("priceDesc") }];
  const href = (c: string, s: string) => {
    const q = new URLSearchParams();
    if (c) q.set("category", c);
    if (s) q.set("sort", s);
    const str = q.toString();
    return `/shop${str ? `?${str}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <h1 className="display fade-in text-6xl md:text-[8rem]">{t("title")}</h1>
      <div className="mt-10 flex flex-col gap-5 border-y border-border py-4 md:flex-row md:items-center md:justify-between">
        <nav className="flex gap-6 overflow-x-auto text-sm">
          {cats.map((c) => (
            <Link key={c.k} href={href(c.k, sort ?? "")} className={`whitespace-nowrap pb-0.5 ${(category ?? "") === c.k ? "border-b border-ink font-medium" : "u-link text-muted-foreground"}`}>{c.l}</Link>
          ))}
        </nav>
        <nav className="flex items-center gap-5 overflow-x-auto text-sm text-muted-foreground">
          <span className="eyebrow">{t("sort")}</span>
          {sorts.map((s) => (
            <Link key={s.k} href={href(category ?? "", s.k)} className={`whitespace-nowrap ${(sort ?? "") === s.k ? "text-ink" : "u-link"}`}>{s.l}</Link>
          ))}
        </nav>
      </div>
      {data && data.items.length > 0 ? (
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
          {data.items.map((p, i) => (<Reveal key={p.id} delay={(i % 4) * 80}><ProductCard p={p} /></Reveal>))}
        </div>
      ) : (
        <p className="py-32 text-center text-muted-foreground">{t("empty")}</p>
      )}
    </div>
  );
}
