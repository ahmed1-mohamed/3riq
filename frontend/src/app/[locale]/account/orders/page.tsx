import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getMyOrders } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import { egp } from "@/lib/format";

export default async function MyOrders({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) redirect(`/${locale}/login?next=/${locale}/account/orders`);
  const t = await getTranslations("orders");
  const data = await getMyOrders(session.accessToken).catch(() => null);
  return (
    <div className="mx-auto max-w-4xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <h1 className="display text-6xl md:text-[6rem]">{t("title")}</h1>
      {!data || data.items.length === 0 ? (
        <p className="mt-12 text-muted-foreground">{t("none")}</p>
      ) : (
        <ul className="mt-12 divide-y divide-border border-y border-border">
          {data.items.map((o) => (
            <li key={o.id}>
              <Link href={`/order/${o.id}`} className="flex items-center justify-between gap-4 py-6 transition-colors hover:bg-card md:px-4">
                <div>
                  <p className="font-medium" dir="ltr">#{o.number}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{o.items.map((i) => `${i.productName} x${i.quantity}`).join(", ")}</p>
                </div>
                <div className="text-end">
                  <p className="tabular-nums" dir="ltr">{egp(o.total)}</p>
                  <p className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{t(o.status as "PENDING")}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
