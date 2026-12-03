"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { egp } from "@/lib/format";
import type { Order, ShippingRate } from "@/lib/types";
import { useCart } from "@/providers/CartProvider";

export function CheckoutForm({ rates, defaultName }: { rates: ShippingRate[]; defaultName: string }) {
  const t = useTranslations("checkout");
  const c = useTranslations("cart");
  const { data: session } = useSession();
  const { lines, subtotal, clear, ready } = useCart();
  const router = useRouter();
  const [gov, setGov] = useState("");
  const [busy, setBusy] = useState(false);
  const fee = rates.find((r) => r.governorate === gov)?.price;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session?.accessToken) return toast(t("needLogin"));
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const order = await api<Order>("/orders", {
        method: "POST",
        token: session.accessToken,
        body: JSON.stringify({
          customerName: f.get("name"), phone: f.get("phone"), governorate: gov, city: f.get("city"),
          address: f.get("address"), notes: (f.get("notes") as string) || undefined, paymentMethod: "COD",
          items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
        }),
      });
      clear();
      router.push(`/order/${order.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
      setBusy(false);
    }
  }

  if (ready && lines.length === 0) {
    return (<div className="mx-auto max-w-7xl px-5 py-32 md:px-10"><p className="text-muted-foreground">{c("empty")}</p><Link href="/shop" className="btn mt-8">{c("continue")}</Link></div>);
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <h1 className="display text-6xl md:text-[7rem]">{t("title")}</h1>
      <form onSubmit={submit} className="mt-12 grid gap-12 md:grid-cols-12">
        <div className="space-y-5 md:col-span-7">
          <p className="eyebrow">{t("contact")}</p>
          <input name="name" required minLength={2} defaultValue={defaultName} placeholder={t("name")} className="field" autoComplete="name" />
          <input name="phone" required pattern="01[0125][0-9]{8}" inputMode="tel" placeholder={t("phone")} className="field" dir="ltr" autoComplete="tel" />
          <select value={gov} onChange={(e) => setGov(e.target.value)} required className="field">
            <option value="">{t("choose")}</option>
            {rates.map((r) => (<option key={r.id} value={r.governorate}>{r.governorate}</option>))}
          </select>
          <input name="city" required minLength={2} placeholder={t("city")} className="field" />
          <input name="address" required minLength={5} placeholder={t("address")} className="field" autoComplete="street-address" />
          <textarea name="notes" rows={3} placeholder={t("notes")} className="field" />
          <div className="pt-4">
            <p className="eyebrow">{t("payment")}</p>
            <div className="mt-3 border border-ink p-5">
              <p className="font-medium">{t("cod")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("codNote")}</p>
            </div>
          </div>
        </div>
        <aside className="md:col-span-5">
          <div className="sticky top-28 bg-card p-6">
            <p className="eyebrow">{t("summary")}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {lines.map((l) => (
                <li key={l.variantId} className="flex justify-between gap-4">
                  <span>{l.name} <span className="text-muted-foreground">({l.color} / {l.size}) x{l.quantity}</span></span>
                  <span className="tabular-nums" dir="ltr">{egp(l.price * l.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
              <div className="flex justify-between"><dt>{t("subtotal")}</dt><dd className="tabular-nums" dir="ltr">{egp(subtotal)}</dd></div>
              <div className="flex justify-between"><dt>{t("shipping")}</dt><dd className="tabular-nums" dir="ltr">{fee === undefined ? <span className="text-muted-foreground">{t("pickGov")}</span> : egp(fee)}</dd></div>
              <div className="flex justify-between border-t border-border pt-4 text-lg font-medium"><dt>{t("total")}</dt><dd className="tabular-nums" dir="ltr">{egp(subtotal + (fee ?? 0))}</dd></div>
            </dl>
            <button type="submit" className="btn mt-6 w-full" disabled={busy || !gov}>{busy ? t("placing") : t("place")}</button>
          </div>
        </aside>
      </form>
    </div>
  );
}
