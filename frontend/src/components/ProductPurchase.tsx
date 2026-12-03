"use client";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { egp, SIZE_ORDER } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";
import { colorHex, ProductArt } from "./GarmentArt";

export function ProductPurchase({ product, description, notes }: { product: Product; description: string; notes: string[] }) {
  const t = useTranslations("product");
  const { add } = useCart();
  const router = useRouter();
  const colors = useMemo(() => [...new Set(product.variants.map((v) => v.color))], [product]);
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState<string | null>(null);
  const [shot, setShot] = useState(0);
  const photos = product.images.filter((i) => i.startsWith("/") || i.startsWith("http"));
  const sizes = useMemo(
    () => product.variants.filter((v) => v.color === color).sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)),
    [product, color],
  );
  const variant = sizes.find((v) => v.size === size);

  function addToCart(go: boolean) {
    if (!variant) return toast(t("pickSize"));
    add({ variantId: variant.id, slug: product.slug, name: product.name, price: product.price, size: variant.size, color: variant.color, stock: variant.stock });
    toast(t("added"));
    if (go) router.push("/cart");
  }

  return (
    <div className="mt-6 grid gap-10 md:grid-cols-12 md:gap-16">
      <div className="md:col-span-7">
        <div className="fade-in sticky top-24 aspect-[4/5] bg-tile">
          <div key={color} className="fade-in h-full w-full">
            <ProductArt product={product} color={color} index={shot} className={photos.length ? "h-full w-full" : "h-full w-full p-[9%]"} />
          </div>
          {photos.length > 1 && (
            <div className="absolute inset-x-3 bottom-3 flex gap-2">
              {photos.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <button key={src} onClick={() => setShot(i)} aria-label={`${t("photoAlt")} ${i + 1}`} aria-pressed={i === shot}
                  className={`h-14 w-12 overflow-hidden border transition-opacity ${i === shot ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="md:col-span-5 md:pt-6">
        <p className="eyebrow">{product.category}</p>
        <h1 className="display mt-4 text-5xl md:text-7xl">{product.name}</h1>
        <p className="mt-6 text-2xl tabular-nums" dir="ltr">{egp(product.price)}</p>
        <p className="mt-6 max-w-md leading-relaxed text-muted-foreground">{description}</p>

        <div className="mt-10">
          <div className="flex items-baseline justify-between"><span className="eyebrow">{t("color")}</span><span className="text-sm">{color}</span></div>
          <div className="mt-3 flex gap-3">
            {colors.map((c) => (
              <button key={c} onClick={() => { setColor(c); setSize(null); }} aria-label={c} aria-pressed={c === color}
                className={`h-9 w-9 rounded-full border transition-all duration-300 ${c === color ? "border-ink ring-1 ring-ink ring-offset-4 ring-offset-background" : "border-ink/20"}`}
                style={{ background: colorHex(c) }} />
            ))}
          </div>
        </div>

        <div className="mt-8">
          <span className="eyebrow">{t("size")}</span>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {sizes.map((v) => (
              <button key={v.id} disabled={v.stock === 0} onClick={() => setSize(v.size)} aria-pressed={v.size === size}
                className={`h-12 border text-sm transition-colors duration-300 disabled:text-muted-foreground/50 disabled:line-through ${v.size === size ? "border-ink bg-ink text-bone" : "border-border hover:border-ink"}`}>
                {v.size}
              </button>
            ))}
          </div>
          {variant && variant.stock <= 5 && <p className="mt-3 text-sm text-clay">{t("left", { n: variant.stock })}</p>}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <button className="btn w-full" onClick={() => addToCart(false)} disabled={sizes.every((v) => v.stock === 0)}>{sizes.every((v) => v.stock === 0) ? t("soldOut") : t("add")}</button>
        </div>
        <ul className="mt-10 space-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
          {notes.map((n) => (<li key={n} className="flex gap-3"><span className="mt-2 h-px w-4 shrink-0 bg-ink" />{n}</li>))}
        </ul>
      </div>
    </div>
  );
}
