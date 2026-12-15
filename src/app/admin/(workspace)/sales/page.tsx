"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import s from "../../admin.module.css";
import { bannerImageSpec, checkDimensions } from "@/lib/image-spec";

type Sale = {
  id: string;
  title: string;
  description: string | null;
  discountPercent: number;
  bannerImage: string | null;
  active: boolean;
  startsAt: string;
  endsAt: string | null;
  productIds: string[];
};
type ProductRow = {
  id: string;
  name: string;
  pricePaisa: number;
  category: { name: string };
  sale?: { id: string } | null;
};
const today = () => new Date().toISOString().slice(0, 10);
const dayOf = (iso: string) =>
  new Date(new Date(iso).getTime() + 5 * 3600_000).toISOString().slice(0, 10);
const empty = {
  title: "",
  description: "",
  discountPercent: "50",
  bannerImage: "",
  active: true,
  startsAt: today(),
  endsAt: "",
  productIds: [] as string[],
};

export default function Sales() {
  const [sales, setSales] = useState<Sale[]>([]),
    [products, setProducts] = useState<ProductRow[]>([]),
    [form, setForm] = useState(empty),
    [editing, setEditing] = useState<string>(),
    [showForm, setShowForm] = useState(false),
    [busy, setBusy] = useState(false),
    [uploading, setUploading] = useState(false),
    [uploadError, setUploadError] = useState(""),
    [message, setMessage] = useState(""),
    [error, setError] = useState(false);
  const load = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([
        fetch("/api/admin/sales"),
        fetch("/api/admin/products"),
      ]);
      if (a.status === 401 || b.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      setSales((await a.json()).sales ?? []);
      setProducts((await b.json()).products ?? []);
    } catch {
      setMessage("Unable to load sales. Refresh to try again.");
      setError(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  function reset() {
    setForm({ ...empty, startsAt: today() });
    setEditing(undefined);
    setShowForm(false);
    setUploadError("");
  }
  function edit(sale: Sale) {
    setEditing(sale.id);
    setForm({
      title: sale.title,
      description: sale.description ?? "",
      discountPercent: String(sale.discountPercent),
      bannerImage: sale.bannerImage ?? "",
      active: sale.active,
      startsAt: dayOf(sale.startsAt),
      endsAt: sale.endsAt ? dayOf(sale.endsAt) : "",
      productIds: sale.productIds,
    });
    setShowForm(true);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function uploadBanner(file: File) {
    setUploadError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return setUploadError("Choose a JPG, PNG or WebP image.");
    if (file.size > 5 * 1024 * 1024)
      return setUploadError("Images must be 5 MB or smaller.");
    const size = await new Promise<{ w: number; h: number } | null>((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({ w: img.naturalWidth, h: img.naturalHeight });
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        resolve(null);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
    if (!size) return setUploadError("This image could not be read.");
    const sizeError = checkDimensions(size.w, size.h, bannerImageSpec);
    if (sizeError) return setUploadError(sizeError);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("kind", "banner");
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to upload image.");
      set("bannerImage", data.path);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (uploading) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing,
          title: form.title,
          description: form.description,
          discountPercent: Number(form.discountPercent),
          bannerImage: form.bannerImage,
          active: form.active,
          startsAt: new Date(`${form.startsAt}T00:00:00+05:00`).toISOString(),
          endsAt: form.endsAt
            ? new Date(`${form.endsAt}T23:59:59+05:00`).toISOString()
            : null,
          productIds: form.productIds,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      reset();
      setMessage("Sale saved. It is live in the store if it is active and within its dates.");
      setError(false);
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to save sale.");
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  async function remove(sale: Sale) {
    if (!window.confirm(`Delete "${sale.title}"? Products return to full price.`)) return;
    const response = await fetch(`/api/admin/sales?id=${encodeURIComponent(sale.id)}`, {
      method: "DELETE",
    });
    const data = await response.json();
    setMessage(response.ok ? "Sale deleted." : (data.error ?? "Unable to delete sale."));
    setError(!response.ok);
    await load();
  }
  const pct = Number(form.discountPercent) || 0;
  const status = (sale: Sale) => {
    const now = new Date();
    if (!sale.active) return "Paused";
    if (new Date(sale.startsAt) > now) return "Scheduled";
    if (sale.endsAt && new Date(sale.endsAt) <= now) return "Ended";
    return "Live";
  };
  return (
    <>
      <div className={s.titleRow}>
        <div>
          <div className={s.eyebrow}>Promotions</div>
          <h1>Sales</h1>
          <p className={s.muted}>
            Create a flat-percentage sale, add a banner and choose the products.
          </p>
        </div>
        <button
          className={s.button}
          onClick={() => {
            reset();
            setShowForm(true);
          }}
        >
          <Plus size={16} />
          New sale
        </button>
      </div>
      {message && (
        <p role="status" className={s.message} data-error={error}>
          {message}
        </p>
      )}
      {showForm && (
        <form className={s.panel} onSubmit={submit}>
          <div className={s.titleRow}>
            <h2>{editing ? "Edit sale" : "New sale"}</h2>
            <button type="button" className={s.secondary} onClick={reset} aria-label="Close sale form">
              <X size={16} />
            </button>
          </div>
          <div className={s.grid}>
            <label className={s.field}>
              Sale title
              <input required maxLength={80} placeholder="e.g. Eid Sale" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </label>
            <label className={s.field}>
              Discount (% off)
              <input required type="number" min="1" max="90" step="1" value={form.discountPercent} onChange={(e) => set("discountPercent", e.target.value)} />
            </label>
            <label className={s.field}>
              Starts on
              <input required type="date" value={form.startsAt} onChange={(e) => set("startsAt", e.target.value)} />
            </label>
            <label className={s.field}>
              Ends on (optional)
              <input type="date" min={form.startsAt} value={form.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
            </label>
            <label className={`${s.field} ${s.wide}`}>
              Short description (optional)
              <input maxLength={240} value={form.description} onChange={(e) => set("description", e.target.value)} />
            </label>
            <div className={s.wide} style={{ border: "1px dashed #d9d7ce", borderRadius: 12, padding: 20, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
              {form.bannerImage && (
                <img src={form.bannerImage} alt="Sale banner preview" style={{ width: 240, aspectRatio: "8/3", objectFit: "cover", borderRadius: 10 }} />
              )}
              <div style={{ flex: 1, minWidth: 200 }}>
                <label className={s.field}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Upload size={16} /> {uploading ? "Uploading…" : "Upload sale banner"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading || busy}
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      if (file) void uploadBanner(file);
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
                <p className={s.note}>
                  Wide image, at least {bannerImageSpec.minWidth} × {bannerImageSpec.minHeight} px
                  (recommended {bannerImageSpec.recommended}). JPG, PNG or WebP, up to 5 MB.
                </p>
                {uploadError && (
                  <p role="alert" style={{ color: "#ae392c", fontSize: 12, marginTop: 10 }}>
                    {uploadError}
                  </p>
                )}
                {form.bannerImage && (
                  <button type="button" className={s.secondary} onClick={() => set("bannerImage", "")}>
                    Remove banner
                  </button>
                )}
              </div>
            </div>
            <div className={s.wide}>
              <b style={{ fontSize: 13 }}>Products in this sale ({form.productIds.length})</b>
              <div style={{ maxHeight: 320, overflow: "auto", marginTop: 10, border: "1px solid #e4e2d9", borderRadius: 10 }}>
                {products.length === 0 && <p className={s.note} style={{ padding: 14 }}>Add products first.</p>}
                {products.map((p) => {
                  const checked = form.productIds.includes(p.id);
                  const elsewhere = p.sale && p.sale.id !== editing;
                  const now = p.pricePaisa / 100;
                  return (
                    <label key={p.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 14px", borderBottom: "1px solid #eeede6", fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          set("productIds", e.target.checked ? [...form.productIds, p.id] : form.productIds.filter((id) => id !== p.id))
                        }
                      />
                      <span style={{ flex: 1 }}>
                        {p.name} <small className={s.muted}>· {p.category.name}</small>
                        {elsewhere && checked && <small className={s.muted}> · moves from its current sale</small>}
                      </span>
                      <span>
                        {checked && pct > 0 ? (
                          <>
                            <del style={{ opacity: 0.5 }}>Rs. {now.toLocaleString("en-PK")}</del>{" "}
                            <b>Rs. {Math.round(now * (100 - pct) / 100).toLocaleString("en-PK")}</b>
                          </>
                        ) : (
                          <>Rs. {now.toLocaleString("en-PK")}</>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
          <div className={s.checks}>
            <label>
              <input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
              Sale is active
            </label>
          </div>
          <div className={s.actions}>
            <button className={s.button} disabled={busy || uploading}>
              {busy ? "Saving…" : editing ? "Save sale" : "Create sale"}
            </button>
            <button type="button" className={s.secondary} onClick={reset}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <section className={s.panel}>
        {sales.length === 0 ? (
          <p className={s.muted}>No sales yet. Create one to show a Sale section in the store menu.</p>
        ) : (
          sales.map((sale) => (
            <div key={sale.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 0", borderBottom: "1px solid #eeede6", flexWrap: "wrap" }}>
              {sale.bannerImage && (
                <img src={sale.bannerImage} alt="" style={{ width: 96, aspectRatio: "8/3", objectFit: "cover", borderRadius: 8 }} />
              )}
              <div style={{ flex: 1, minWidth: 180 }}>
                <b>{sale.title}</b>
                <p className={s.muted} style={{ fontSize: 12 }}>
                  {sale.discountPercent}% off · {sale.productIds.length} products · {status(sale)}
                </p>
              </div>
              <button className={s.secondary} onClick={() => edit(sale)} aria-label={`Edit ${sale.title}`}>
                <Pencil size={15} />
              </button>
              <button className={s.secondary} onClick={() => void remove(sale)} aria-label={`Delete ${sale.title}`}>
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </section>
    </>
  );
}
