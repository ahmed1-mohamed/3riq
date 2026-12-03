"use client";
import { useTranslations } from "next-intl";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("error");
  return (
    <div className="mx-auto max-w-3xl px-5 py-32 md:px-10">
      <h1 className="display text-5xl">{t("title")}</h1>
      <button onClick={reset} className="btn mt-10">{t("retry")}</button>
    </div>
  );
}
