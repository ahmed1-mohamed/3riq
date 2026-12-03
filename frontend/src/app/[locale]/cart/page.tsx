"use client";
import { useTranslations } from "next-intl";
import { colorHex, GarmentArt, kindOf } from "@/components/GarmentArt";
import { Link } from "@/i18n/navigation";
import { egp } from "@/lib/format";
import { useCart } from "@/providers/CartProvider";

export default function CartPage() {
  const t = useTranslations("cart");
  const { lines, subtotal, setQty, remove, ready } = useCart();
  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <h1 className="display text-6xl md:text-[7rem]">{t("title")}</h1>
      {ready && lines.length === 0 ? (
        <div className="py-24">
          <p className="text-muted-foreground">{t("empty")}</p>
          <Link href="/shop" className="btn mt-8">{t("continue")}</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 md:grid-cols-12">
          <ul className="divide-y divide-border border-y border-border md:col-span-8">
            {lines.map((l) => (
              <li key={l.variantId} className="flex gap-5 py-6">
                <Link href={`/product/${l.slug}`} className="block h-32 w-28 shrink-0 bg-muted">
                  <GarmentArt kind={kindOf({ slug: l.slug, category: "" })} color={l.color} className="h-full w-full p-2" />
                </Link>
                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="font-medium">{l.name}</p>
                      <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="h-2.5 w-2.5 rounded-full border border-ink/20" style={{ background: colorHex(l.color) }} />{l.color} / {l.size}
                      </p>
                    </div>
                    <p className="tabular-nums" dir="ltr">{egp(l.price * l.quantity)}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border border-border" dir="ltr">
                      <button className="h-10 w-10 text-lg" aria-label="-" onClick={() => setQty(l.variantId, l.quantity - 1)}>-</button>
                      <span className="w-8 text-center text-sm tabular-nums">{l.quantity}</span>
                      <button className="h-10 w-10 text-lg disabled:opacity-30" aria-label="+" disabled={l.quantity >= l.stock} onClick={() => setQty(l.variantId, l.quantity + 1)}>+</button>
                    </div>
                    <button className="u-link text-sm text-muted-foreground" onClick={() => remove(l.variantId)}>{t("remove")}</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <aside className="md:col-span-4">
            <div className="sticky top-28 bg-card p-6">
              <div className="flex justify-between text-lg"><span>{t("subtotal")}</span><span className="tabular-nums" dir="ltr">{egp(subtotal)}</span></div>
              <p className="mt-2 text-sm text-muted-foreground">{t("shippingNote")}</p>
              <Link href="/checkout" className="btn mt-6 w-full">{t("checkout")}</Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
