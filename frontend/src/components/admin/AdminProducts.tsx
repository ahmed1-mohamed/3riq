"use client";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { egp } from "@/lib/format";
import type { Paged, Product } from "@/lib/types";
import { ProductArt } from "../GarmentArt";
import { ProductEditor } from "./ProductEditor";
import { useAdmin } from "./useAdmin";

function NewProduct({ onDone }: { onDone: () => void }) {
  const t = useTranslations("admin");
  const { call } = useAdmin();
  const [f, setF] = useState({ name: "", slug: "", category: "hoodies", price: "", description: "", descriptionAr: "", sizes: "S, M, L, XL", colors: "Black", stock: "10", prefix: "" });
  const list = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);
  async function create() {
    const prefix = (f.prefix || f.slug).toUpperCase().replace(/[^A-Z0-9]+/g, "-");
    const variants = list(f.colors).flatMap((color) => list(f.sizes).map((size) => ({ size, color, sku: `${prefix}-${color}-${size}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-"), stock: Number(f.stock) || 0 })));
    try {
      await call("/admin/products", { method: "POST", body: JSON.stringify({ name: f.name, slug: f.slug, category: f.category, price: Number(f.price), description: f.description, descriptionAr: f.descriptionAr || undefined, images: [], variants }) });
      toast(t("saved")); onDone();
    } catch (e) { toast((e as Error).message || t("failed")); }
  }
  const inp = (k: keyof typeof f, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block"><span className="eyebrow">{label}</span><input className="field mt-2" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} {...extra} /></label>
  );
  return (
    <div className="grid gap-4 border border-border bg-card p-5 md:grid-cols-2 md:p-8">
      {inp("name", t("name"))}
      {inp("slug", t("slug"), { dir: "ltr" })}
      {inp("category", t("category"), { dir: "ltr" })}
      {inp("price", t("price"), { dir: "ltr", inputMode: "numeric" })}
      {inp("sizes", t("sizesCsv"), { dir: "ltr" })}
      {inp("colors", t("colorsCsv"), { dir: "ltr" })}
      {inp("stock", t("stockEach"), { dir: "ltr", inputMode: "numeric" })}
      {inp("prefix", t("skuPrefix"), { dir: "ltr", placeholder: f.slug })}
      <label className="block"><span className="eyebrow">{t("descEn")}</span><textarea className="field mt-2" rows={3} dir="ltr" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
      <label className="block"><span className="eyebrow">{t("descAr")}</span><textarea className="field mt-2" rows={3} value={f.descriptionAr} onChange={(e) => setF({ ...f, descriptionAr: e.target.value })} /></label>
      <div><button className="btn btn-sm" disabled={!f.name || !f.slug || !f.price || !f.description} onClick={create}>{t("create")}</button></div>
    </div>
  );
}

export function AdminProducts() {
  const t = useTranslations("admin");
  const { call, ready } = useAdmin();
  const [rows, setRows] = useState<Product[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const load = useCallback(async () => {
    try { setRows((await call<Paged<Product>>("/admin/products?pageSize=100")).items); } catch (e) { toast((e as Error).message || t("failed")); }
  }, [call, t]);
  useEffect(() => { if (ready) void load(); }, [ready, load]);

  return (
    <div>
      <button className="btn btn-sm" onClick={() => setAdding((a) => !a)}>{adding ? t("close") : `+ ${t("newProduct")}`}</button>
      {adding && <div className="mt-6"><NewProduct onDone={() => { setAdding(false); void load(); }} /></div>}
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {rows?.map((p) => {
          const total = p.variants.reduce((s, v) => s + v.stock, 0);
          return (
            <li key={p.id}>
              <button className="flex w-full items-center gap-4 py-4 text-start transition-colors hover:bg-card md:px-4" onClick={() => setOpen(open === p.id ? null : p.id)} aria-expanded={open === p.id}>
                <span className="h-20 w-16 shrink-0 bg-tile"><ProductArt product={p} className="h-full w-full p-1" /></span>
                <span className="flex-1">
                  <span className="block font-medium">{p.name}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{p.category} · {p.variants.length} {t("optionsCount")}{!p.active && <span className="pill ms-2">{t("hidden")}</span>}</span>
                </span>
                <span className="text-sm tnum" dir="ltr">{egp(p.price)}</span>
                <span className={`w-20 text-end text-sm tnum ${total <= 3 ? "text-clay" : "text-muted-foreground"}`} dir="ltr">{total} {t("stock")}</span>
              </button>
              {open === p.id && <ProductEditor key={p.id + p.variants.map((v) => v.stock).join()} product={p} onChange={load} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
