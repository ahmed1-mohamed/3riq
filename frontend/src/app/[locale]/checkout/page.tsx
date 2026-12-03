import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { setRequestLocale } from "next-intl/server";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getRates } from "@/lib/api";
import { authOptions } from "@/lib/auth";
import type { ShippingRate } from "@/lib/types";

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (!session) redirect(`/${locale}/login?next=/${locale}/checkout`);
  let rates: ShippingRate[] = [];
  try { rates = await getRates(); } catch { /* offline */ }
  return <CheckoutForm rates={rates} defaultName={session.user.name ?? ""} />;
}
