import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { authOptions } from "@/lib/auth";

export default async function AdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) redirect(`/${locale}/login?next=/${locale}/admin`);
  if (session.user.role !== "ADMIN") redirect(`/${locale}`);
  const t = await getTranslations("admin");
  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-10 md:pt-16">
      <p className="eyebrow">{t("title")}</p>
      <nav className="mt-4 flex gap-8 border-b border-border pb-4 text-lg">
        <Link href="/admin" className="u-link">{t("dashboard")}</Link>
        <Link href="/admin/orders" className="u-link">{t("orders")}</Link>
        <Link href="/admin/products" className="u-link">{t("products")}</Link>
      </nav>
      <div className="pt-10">{children}</div>
    </div>
  );
}
