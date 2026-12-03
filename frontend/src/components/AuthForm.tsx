"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { api } from "@/lib/api";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [busy, setBusy] = useState(false);
  const target = next && next.startsWith(`/${locale}/`) ? next : `/${locale}`;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    setBusy(true);
    try {
      if (mode === "register") {
        await api("/auth/register", { method: "POST", body: JSON.stringify({ email, password, name: f.get("name"), phone: (f.get("phone") as string) || undefined }) });
      }
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) throw new Error(t("bad"));
      window.location.href = target;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
      setBusy(false);
    }
  }

  const reg = mode === "register";
  return (
    <div className="mx-auto max-w-md px-5 pb-8 pt-14 md:pt-24">
      <h1 className="display text-6xl">{reg ? t("registerTitle") : t("loginTitle")}</h1>
      <form onSubmit={submit} className="mt-10 space-y-4">
        {reg && <input name="name" required minLength={2} placeholder={t("name")} className="field" autoComplete="name" />}
        <input name="email" type="email" required placeholder={t("email")} className="field" dir="ltr" autoComplete="email" />
        <input name="password" type="password" required minLength={reg ? 8 : 1} placeholder={t("password")} className="field" dir="ltr" autoComplete={reg ? "new-password" : "current-password"} />
        {reg && <input name="phone" pattern="01[0125][0-9]{8}" placeholder={t("phone")} className="field" dir="ltr" autoComplete="tel" />}
        <button className="btn w-full" disabled={busy}>{reg ? t("submitRegister") : t("submitLogin")}</button>
      </form>
      <p className="mt-8 text-sm text-muted-foreground">
        {reg ? t("haveAccount") : t("noAccount")}{" "}
        <Link href={reg ? "/login" : "/register"} className="u-link text-ink">{reg ? t("submitLogin") : t("submitRegister")}</Link>
      </p>
    </div>
  );
}
