"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { SIZE_ORDER } from "@/lib/format";
import type { Product, Variant } from "@/lib/types";
import { useAdmin } from "./useAdmin";

export function ProductEditor({ product, onChange }: { product: Product; onChange: () => void }) {
  const t = useTranslations("admin");
  const { call, upload } = useAdmin();
  const [f, setF] = useState({ name: product.name, price: String(product.price), category: product.category, description: product.description, descriptionAr: product.descriptionAr ?? "", active: product.active });
  const [images, setImages] = useState(product.images);
  const [busy, setBusy] = useState(false);
  const [nv, setNv] = useState({ size: "", color: "", stock: "0" });
  const file = useRef<HTMLInputElement>(null);
  const fail = (e: unknown) => toast((e as Error).message || t("failed"));

  async function save(extra: Record<string, unknown> = {}) {
    try {
      await call(`/admin/products/${product.id}`, { method: "PATCH", body: JSON.stringify({ name: f.name, price: Number(f.price), category: f.category, description: f.description, descriptionAr: f.descriptionAr, active: f.active, images, ...extra }) });
      toast(t("saved")); onChange();
    } catch (e) { fail(e); }
  }
  async function addPhoto(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const urls: string[] = [];
      for (const fl of Array.from(files)) urls.push(await upload(fl));
      const next = [...images, ...urls];
      setImages(next); await save({ images: next });
    } catch (e) { fail(e); } finally { setBusy(false); if (file.current) file.current.value = ""; }
  }
  const setImgs = (next: string[]) => { setImages(next); void save({ images: next }); };
  async function stock(v: Variant, value: number) {
    try { await call(`/admin/variants/${v.id}/stock`, { method: "PATCH", body: JSON.stringify({ stock: Math.max(0, value) }) }); onChange(); } catch (e) { fail(e); }
  }
  async function addVariant() {
    const sku = `${product.slug}-${nv.color}-${nv.size}`.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
    try { await call(`/admin/products/${product.id}/variants`, { method: "POST", body: JSON.stringify({ size: nv.size.trim(), color: nv.color.trim(), sku, stock: Number(nv.stock) || 0 }) }); setNv({ size: "", color: "", stock: "0" }); onChange(); }
    catch (e) { fail(e); }
  }
  const variants = [...product.variants].sort((a, b) => a.color.localeCompare(b.color) || SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));

  return (
    <div className="grid gap-10 border-t border-border bg-card p-5 md:grid-cols-2 md:p-8">
      <div className="space-y-4">
        <label className="block"><span className="eyebrow">{t("name")}</span><input className="field mt-2" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <div className="grid grid-cols-2 gap-4">
          <label className="block"><span className="eyebrow">{t("price")}</span><input className="field mt-2" inputMode="numeric" dir="ltr" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value.replace(/\D/g, "") })} /></label>
          <label className="block"><span className="eyebrow">{t("category")}</span><input className="field mt-2" dir="ltr" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></label>
        </div>
        <label className="block"><span className="eyebrow">{t("descEn")}</span><textarea className="field mt-2" rows={3} dir="ltr" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
        <label className="block"><span className="eyebrow">{t("descAr")}</span><textarea className="field mt-2" rows={3} value={f.descriptionAr} onChange={(e) => setF({ ...f, descriptionAr: e.target.value })} /></label>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} /> {t("visible")}</label>
        <button className="btn btn-sm" onClick={() => save()}>{t("save")}</button>
      </div>

      <div className="space-y-10">
        <div>
          <p className="eyebrow">{t("photos")}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={src} className="w-24">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-[4/5] w-24 bg-tile object-cover" />
                <div className="mt-1 flex flex-col text-[11px] text-muted-foreground">
                  {i > 0 && <button className="u-link text-start" onClick={() => setImgs([src, ...images.filter((x) => x !== src)])}>{t("makeMain")}</button>}
                  <button className="u-link text-start" onClick={() => setImgs(images.filter((x) => x !== src))}>{t("remove")}</button>
                </div>
              </div>
            ))}
            <button className="flex aspect-[4/5] w-24 items-center justify-center border border-dashed border-border text-2xl text-muted-foreground hover:border-ink" onClick={() => file.current?.click()} disabled={busy} aria-label={t("upload")}>{busy ? "…" : "+"}</button>
            <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => addPhoto(e.target.files)} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t("photoHint")}</p>
        </div>

        <div>
          <p className="eyebrow">{t("variants")}</p>
          <table className="mt-3 w-full text-sm">
            <thead><tr className="text-start text-xs text-muted-foreground"><th className="py-2 text-start font-normal">{t("color")}</th><th className="text-start font-normal">{t("size")}</th><th className="text-start font-normal">{t("stock")}</th></tr></thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.id} className="border-t border-border">
                  <td className="py-2">{v.color}</td><td>{v.size}</td>
                  <td>
                    <div className="inline-flex items-center gap-1" dir="ltr">
                      <button className="h-8 w-8 border border-border hover:border-ink" onClick={() => stock(v, v.stock - 1)} aria-label="-">−</button>
                      <input className={`h-8 w-14 border bg-transparent text-center tnum ${v.stock <= 3 ? "border-clay text-clay" : "border-border"}`} defaultValue={v.stock} key={v.stock} inputMode="numeric"
                        onBlur={(e) => { const n = Number(e.target.value); if (Number.isInteger(n) && n !== v.stock) void stock(v, n); }} />
                      <button className="h-8 w-8 border border-border hover:border-ink" onClick={() => stock(v, v.stock + 1)} aria-label="+">+</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 grid grid-cols-[1fr_1fr_5rem_auto] gap-2" dir="ltr">
            <input className="field !h-10" placeholder={t("size")} value={nv.size} onChange={(e) => setNv({ ...nv, size: e.target.value })} />
            <input className="field !h-10" placeholder={t("color")} value={nv.color} onChange={(e) => setNv({ ...nv, color: e.target.value })} />
            <input className="field !h-10" inputMode="numeric" value={nv.stock} onChange={(e) => setNv({ ...nv, stock: e.target.value.replace(/\D/g, "") })} />
            <button className="btn btn-sm" disabled={!nv.size.trim() || !nv.color.trim()} onClick={addVariant}>+</button>
          </div>
        </div>
      </div>
    </div>
  );
}
