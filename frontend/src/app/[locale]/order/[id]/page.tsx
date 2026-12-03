import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getOrder } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { egp } from "@/lib/format";

export default async function OrderPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) redirect(`/${locale}/login?next=/${locale}/order/${id}`);
  const order = await getOrder(id, session.accessToken).catch(() => null);
  if (!order) notFound();
  const t = await getTranslations("success");
  const o = await getTranslations("orders");
  const c = await getTranslations("checkout");
  return (
    <div className="mx-auto max-w-3xl px-5 pb-8 pt-14 md:pt-24">
      <p className="eyebrow fade-in">{t("number")} <span dir="ltr">#{order.number}</span> / {o(order.status as "PENDING")}</p>
      <h1 className="display mt-4 text-6xl md:text-8xl">{t("title")}</h1>
      <p className="mt-6 text-muted-foreground">{t("body")}</p>
      <ul className="mt-12 divide-y divide-border border-y border-border">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between py-4 text-sm"><span>{i.productName} <span className="text-muted-foreground">({i.color} / {i.size}) x{i.quantity}</span></span><span className="tabular-nums" dir="ltr">{egp(i.unitPrice * i.quantity)}</span></li>
        ))}
      </ul>
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between"><dt>{c("subtotal")}</dt><dd dir="ltr">{egp(order.subtotal)}</dd></div>
        <div className="flex justify-between"><dt>{c("shipping")}</dt><dd dir="ltr">{egp(order.shippingFee)}</dd></div>
        <div className="flex justify-between text-lg font-medium"><dt>{c("total")}</dt><dd dir="ltr">{egp(order.total)}</dd></div>
      </dl>
      <p className="mt-8 text-sm text-muted-foreground">{order.customerName}, {order.address}, {order.city}, {order.governorate}</p>
      <Link href="/account/orders" className="btn btn-ghost mt-10">{t("view")}</Link>
    </div>
  );
}
