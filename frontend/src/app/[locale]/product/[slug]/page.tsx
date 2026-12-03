import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProductPurchase } from "@/components/ProductPurchase";
import { Link } from "@/i18n/navigation";
import { ApiError, getProduct } from "@/lib/api";
import type { Product } from "@/lib/types";

export default async function ProductPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("product");
  let product: Product;
  try { product = await getProduct(slug); } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const desc = locale === "ar" && product.descriptionAr ? product.descriptionAr : product.description;
  return (
    <div className="mx-auto max-w-7xl px-5 pb-8 pt-6 md:px-10 md:pt-10">
      <Link href="/shop" className="u-link text-sm text-muted-foreground">{t("back")}</Link>
      <ProductPurchase product={product} description={desc} notes={[t("shipping"), t("warranty")]} />
    </div>
  );
}
