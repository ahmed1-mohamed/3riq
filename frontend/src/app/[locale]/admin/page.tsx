import { getServerSession } from "next-auth";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { api } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { egp } from "@/lib/format";
import type { AdminOrder, AdminStats, Paged, WaMessage } from "@/lib/types";

export default async function Dashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const token = (await getServerSession(authOptions))!.accessToken;
  const t = await getTranslations("admin");
  const o = await getTranslations("orders");
  const [stats, orders, wa] = await Promise.all([
    api<AdminStats>("/admin/stats", { token }),
    api<Paged<AdminOrder>>("/admin/orders?pageSize=6", { token }),
    api<WaMessage[]>("/admin/notifications", { token }),
  ]);
  const kpis = [
    { l: t("today"), v: String(stats.ordersToday) },
    { l: t("pending"), v: String(stats.orders.PENDING ?? 0) },
    { l: t("revenue"), v: egp(stats.deliveredRevenue) },
    { l: t("active"), v: String(stats.activeProducts) },
  ];
  return (
    <div className="space-y-16">
      <dl className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="bg-background p-5 md:p-7">
            <dt className="eyebrow">{k.l}</dt>
            <dd className="display mt-4 text-3xl tnum md:text-5xl" dir="ltr">{k.v}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-14 md:grid-cols-2">
        <section>
          <h2 className="eyebrow">{t("lowStock")}</h2>
          {stats.lowStock.length === 0 ? <p className="mt-4 text-muted-foreground">{t("lowNone")}</p> : (
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {stats.lowStock.map((v) => (
                <li key={v.variantId}>
                  <Link href="/admin/products" className="flex items-center justify-between py-3 text-sm hover:text-clay">
                    <span>{v.product} <span className="text-muted-foreground" dir="ltr">({v.color} / {v.size})</span></span>
                    <span className={`tnum ${v.stock === 0 ? "text-clay" : ""}`} dir="ltr">{v.stock} {t("left")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <div className="flex items-baseline justify-between"><h2 className="eyebrow">{t("recent")}</h2><Link href="/admin/orders" className="u-link text-sm">{t("viewAll")}</Link></div>
          {orders.items.length === 0 ? <p className="mt-4 text-muted-foreground">{t("noOrders")}</p> : (
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {orders.items.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                  <span><span className="tnum" dir="ltr">#{r.number}</span> {r.customerName}</span>
                  <span className="flex items-center gap-3"><span className="tnum" dir="ltr">{egp(r.total)}</span><span className="pill pill-ok">{o(r.status as "PENDING")}</span></span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section>
        <h2 className="eyebrow">{t("wa")}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{t("waNote")}</p>
        {wa.length === 0 ? <p className="mt-4 text-muted-foreground">{t("waNone")}</p> : (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {wa.slice(0, 8).map((m) => (
              <li key={m.id} className="grid gap-2 py-3 text-sm md:grid-cols-12">
                <span className="tnum md:col-span-2" dir="ltr">#{m.order.number} · {m.event}</span>
                <span className="md:col-span-7">{m.body}</span>
                <span className="md:col-span-3 md:text-end"><span className={`pill ${m.status === "FAILED" ? "pill-bad" : m.status === "SENT" ? "pill-ok" : ""}`}>{t(`waStatus.${m.status}` as "waStatus.SENT")}</span> <span className="text-xs text-muted-foreground" dir="ltr">{m.to}</span></span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
