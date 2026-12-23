"use client";
import { Fragment, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUp, Save, Trash2 } from "lucide-react";
import { checkDimensions, heroImageSpec } from "@/lib/image-spec";
import s from "../../admin.module.css";
const initial = {
  storeName: "",
  tagline: "",
  whatsappNumber: "",
  easypaisaTitle: "",
  easypaisaNumber: "",
  jazzcashTitle: "",
  jazzcashNumber: "",
  deliveryFee: "250",
  freeDelivery: "5000",
  lowStockThreshold: "5",
  facebookUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
  tiktokUrl: "",
  youtubeUrl: "",
  announcementText: "",
  heroSubtitle: "",
  contactEmail: "",
  businessHours: "",
  storeAddress: "",
  deliveryCity: "Karachi",
  deliveryNote: "",
};
const initialToggles = { showAnnouncement: true, codEnabled: true };
type Field = {
  key: keyof typeof initial;
  label: string;
  hint?: string;
  type?: string;
};
const groups: { title: string; description: string; fields: Field[] }[] = [
  {
    title: "Store details",
    description: "The name and tagline shown across the store and in the browser tab.",
    fields: [
      { key: "storeName", label: "Store name" },
      {
        key: "tagline",
        label: "Tagline (home page main heading)",
        hint: "Shown as the big heading on the home page, in the footer and in the browser tab.",
      },
      {
        key: "whatsappNumber",
        label: "WhatsApp number",
        hint: "Use international format, e.g. 923162609779.",
      },
      { key: "contactEmail", label: "Contact email (optional)", type: "email" },
      { key: "businessHours", label: "Business hours (optional)" },
      { key: "storeAddress", label: "Store address (optional)" },
    ],
  },
  {
    title: "Home page text",
    description: "The main heading and announcement bar customers see first.",
    fields: [
      {
      key: "heroSubtitle",
      label: "Home page sub-heading",
      hint: "The main heading is the tagline in Store details.",
    },
      { key: "announcementText", label: "Announcement bar text (optional)" },
    ],
  },
  {
    title: "Delivery & inventory",
    description: "All amounts below are in Pakistani rupees (PKR).",
    fields: [
      { key: "deliveryCity", label: "Delivery city", hint: "Orders are accepted only from this city." },
      { key: "deliveryNote", label: "Delivery note", hint: "Shown at checkout and on the help page." },
      {
        key: "deliveryFee",
        label: "Standard delivery fee (PKR)",
        type: "number",
      },
      {
        key: "freeDelivery",
        label: "Free delivery on orders from (PKR)",
        type: "number",
      },
      {
        key: "lowStockThreshold",
        label: "Default low-stock threshold",
        type: "number",
      },
    ],
  },
  {
    title: "Payment accounts",
    description:
      "Customers see these details when choosing a manual bank-wallet transfer. Leave both JazzCash fields empty to disable it.",
    fields: [
      { key: "easypaisaTitle", label: "Easypaisa account title" },
      { key: "easypaisaNumber", label: "Easypaisa account number" },
      { key: "jazzcashTitle", label: "JazzCash account title (optional)" },
      { key: "jazzcashNumber", label: "JazzCash account number (optional)" },
    ],
  },
  {
    title: "Social links",
    description: "Optional HTTPS links shown in the footer.",
    fields: [
      { key: "instagramUrl", label: "Instagram", type: "url" },
      { key: "facebookUrl", label: "Facebook", type: "url" },
      { key: "tiktokUrl", label: "TikTok", type: "url" },
      { key: "youtubeUrl", label: "YouTube", type: "url" },
      { key: "linkedinUrl", label: "LinkedIn", type: "url" },
    ],
  },
];
export default function Settings() {
  const [form, setForm] = useState(initial),
    [toggles, setToggles] = useState(initialToggles),
    [message, setMessage] = useState(""),
    [error, setError] = useState(false),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [heroImage, setHeroImage] = useState(""),
    [uploading, setUploading] = useState(false),
    [uploadError, setUploadError] = useState("");
  const router = useRouter();
  async function uploadHero(file: File) {
    setUploadError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
      return setUploadError("Choose a JPG, PNG or WebP image.");
    if (file.size > 5 * 1024 * 1024)
      return setUploadError("Images must be 5 MB or smaller.");
    const size = await new Promise<{ w: number; h: number } | null>(
      (resolve) => {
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
      },
    );
    if (!size) return setUploadError("This image could not be read.");
    const sizeError = checkDimensions(size.w, size.h, heroImageSpec);
    if (sizeError) return setUploadError(sizeError);
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("kind", "hero");
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Unable to upload image.");
      setHeroImage(data.path);
      setMessage("Hero image uploaded. Select Save store settings to publish it.");
      setError(false);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }
  useEffect(() => {
    fetch("/api/admin/settings")
      .then(async (response) => {
        if (response.status === 401) {
          window.location.href = "/admin/login";
          return;
        }
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        const settings = data.settings;
        setForm({
          ...initial,
          ...Object.fromEntries(
            Object.keys(initial).map((key) => [
              key,
              settings[key] ?? initial[key as keyof typeof initial],
            ]),
          ),
          deliveryFee: String(settings.deliveryFeePaisa / 100),
          freeDelivery: String(settings.freeDeliveryPaisa / 100),
          lowStockThreshold: String(settings.lowStockThreshold),
        });
        setHeroImage(settings.heroImage ?? "");
        setToggles({
          showAnnouncement: Boolean(settings.showAnnouncement),
          codEnabled: Boolean(settings.codEnabled),
        });
      })
      .catch(() => {
        setMessage("Unable to load settings. Refresh before editing.");
        setError(true);
      })
      .finally(() => setLoading(false));
  }, []);
  async function save(event: FormEvent) {
    event.preventDefault();
    if (uploading) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...toggles,
          heroImage,
          deliveryFeePaisa: Math.round(Number(form.deliveryFee) * 100),
          freeDeliveryPaisa: Math.round(Number(form.freeDelivery) * 100),
          lowStockThreshold: Number(form.lowStockThreshold),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("Settings saved. Your changes are live in the store.");
      setError(false);
      // Re-render server components so the storefront data held by the root
      // layout picks up the new settings without a hard reload.
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to save settings.");
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className={s.titleRow}>
        <div>
          <div className={s.eyebrow}>Settings</div>
          <h1>Store settings</h1>
          <p className={s.muted}>
            Changes are saved to the live store immediately.
          </p>
        </div>
      </div>
      {message && (
        <p role="status" className={s.message} data-error={error}>
          {message}
        </p>
      )}
      {loading ? (
        <div className={s.loading}>Loading store settings…</div>
      ) : (
        <form onSubmit={save}>
          {groups.map((group) => (
            <Fragment key={group.title}>
            <section className={s.panel}>
              <h2>{group.title}</h2>
              <p className={s.muted} style={{ fontSize: 12, marginBottom: 24 }}>
                {group.description}
              </p>
              <div className={s.grid}>
                {group.fields.map((field) => (
                  <label key={field.key} className={s.field}>
                    {field.label}
                    <input
                      type={field.type ?? "text"}
                      min="0"
                      step={field.key === "lowStockThreshold" ? "1" : "0.01"}
                      required={
                        !field.label.includes("optional") &&
                        field.type !== "url"
                      }
                      value={form[field.key]}
                      onChange={(e) =>
                        setForm((current) => ({
                          ...current,
                          [field.key]: e.target.value,
                        }))
                      }
                    />
                    {field.hint && (
                      <small className={s.note} style={{ margin: 0 }}>
                        {field.hint}
                      </small>
                    )}
                  </label>
                ))}
              </div>
            </section>
            {group.title === "Home page text" && (
              <section className={s.panel}>
                <h2>Home page hero image</h2>
                <p className={s.muted} style={{ fontSize: 12, marginBottom: 24 }}>
                  The large picture beside the main heading. Without one, the
                  first product photo is shown.
                </p>
                <div style={{ display: "flex", gap: 24, flexWrap: "wrap", alignItems: "flex-start" }}>
                  {heroImage ? (
                    <img
                      src={heroImage}
                      alt="Hero image preview"
                      style={{ width: 280, aspectRatio: "4/3", objectFit: "cover", borderRadius: 10 }}
                    />
                  ) : (
                    <div
                      className={s.muted}
                      style={{ width: 280, aspectRatio: "4/3", borderRadius: 10, border: "1px dashed currentColor", display: "grid", placeItems: "center", fontSize: 12 }}
                    >
                      No hero image yet
                    </div>
                  )}
                  <div style={{ display: "grid", gap: 10, maxWidth: 360 }}>
                    <label className={s.secondary} style={{ cursor: uploading ? "wait" : "pointer", display: "inline-flex", gap: 8, alignItems: "center", width: "fit-content" }}>
                      <ImageUp size={16} />
                      {uploading ? "Uploading…" : heroImage ? "Replace hero image" : "Upload hero image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        hidden
                        disabled={uploading || busy}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (file) void uploadHero(file);
                        }}
                      />
                    </label>
                    <small className={s.note} style={{ margin: 0 }}>
                      At least {heroImageSpec.minWidth} × {heroImageSpec.minHeight} px,{" "}
                      {heroImageSpec.ratioText} (recommended {heroImageSpec.recommended}).
                      JPG, PNG or WebP, up to 5 MB. Keep the subject centred; the
                      image is cropped on phones.
                    </small>
                    {uploadError && (
                      <small role="alert" className={s.message} data-error="true" style={{ margin: 0 }}>
                        {uploadError}
                      </small>
                    )}
                    {heroImage && (
                      <button
                        type="button"
                        className={s.secondary}
                        style={{ display: "inline-flex", gap: 8, alignItems: "center", width: "fit-content" }}
                        onClick={() => setHeroImage("")}
                      >
                        <Trash2 size={15} /> Remove hero image
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}
            </Fragment>
          ))}
          <section className={s.panel}>
            <h2>Options</h2>
            <div className={s.checks}>
              <label>
                <input
                  type="checkbox"
                  checked={toggles.showAnnouncement}
                  onChange={(e) =>
                    setToggles((c) => ({ ...c, showAnnouncement: e.target.checked }))
                  }
                />
                Show announcement bar
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={toggles.codEnabled}
                  onChange={(e) =>
                    setToggles((c) => ({ ...c, codEnabled: e.target.checked }))
                  }
                />
                Allow cash on delivery
              </label>
            </div>
          </section>
          <button className={s.button} disabled={busy || uploading}>
            <Save size={15} />
            {busy ? "Saving…" : "Save store settings"}
          </button>
          <p className={s.note}>
            Product-specific low-stock alerts can be adjusted in the product
            editor.
          </p>
        </form>
      )}
    </>
  );
}
