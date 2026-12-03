import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Sans_Arabic, Instrument_Serif, Noto_Kufi_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import Script from "next/script";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { routing } from "@/i18n/routing";
import { Providers } from "@/providers/Providers";
import "../globals.css";

const display = Archivo({ subsets: ["latin"], variable: "--font-display", axes: ["wdth"], weight: "variable" });
const body = Archivo({ subsets: ["latin"], variable: "--font-body", weight: "variable" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif" });
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["500", "600", "700", "800"], variable: "--font-kufi" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["300", "400", "500", "600", "700"], variable: "--font-arabic" });

const themeInit = `try{var t=localStorage.getItem("3riq-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export const metadata: Metadata = {
  title: { default: "3Riq. Quality. Defined.", template: "%s | 3Riq" },
  description: "3Riq. Premium Egyptian hoodies and sweatpants. The New Standard.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  manifest: "/manifest.json",
};
export const viewport: Viewport = { themeColor: "#f3efe7", width: "device-width", initialScale: 1 };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${display.variable} ${body.variable} ${arabic.variable} ${serif.variable} ${kufi.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Script id="theme-init" strategy="beforeInteractive">{themeInit}</Script>
        <NextIntlClientProvider>
          <Providers>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
