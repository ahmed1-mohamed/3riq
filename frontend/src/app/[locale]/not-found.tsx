import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  const t = useTranslations("notFound");
  return (
    <div className="mx-auto max-w-3xl px-5 py-32 md:px-10">
      <p className="display text-[8rem] leading-none" dir="ltr">404</p>
      <p className="mt-6 text-xl">{t("title")}</p>
      <Link href="/" className="btn mt-10">{t("back")}</Link>
    </div>
  );
}
