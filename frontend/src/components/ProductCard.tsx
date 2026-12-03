import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { egp } from "@/lib/format";
import type { Product } from "@/lib/types";
import { colorHex, ProductArt } from "./GarmentArt";

export async function ProductCard({ p }: { p: Product }) {
  const t = await getTranslations("shop");
  const colors = [...new Set(p.variants.map((v) => v.color))];
  const soldOut = p.variants.every((v) => v.stock === 0);
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <ProductArt product={p} className="h-full w-full p-[3%] transition-transform duration-[900ms] ease-[var(--ease)] group-hover:scale-[1.045]" />
        {soldOut && <span className="absolute start-3 top-3 bg-ink px-2 py-1 text-[11px] uppercase tracking-wider text-bone">{t("soldOut")}</span>}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[0.95rem] font-medium">{p.name}</h3>
          <div className="mt-2 flex gap-1.5" aria-label={colors.join(", ")}>
            {colors.map((c) => (<span key={c} title={c} className="h-3 w-3 rounded-full border border-ink/20" style={{ background: colorHex(c) }} />))}
          </div>
        </div>
        <p className="whitespace-nowrap text-[0.95rem] tabular-nums" dir="ltr">{egp(p.price)}</p>
      </div>
    </Link>
  );
}
