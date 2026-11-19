import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { useSettings } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import { api } from "@/lib/api";
import FieldInput from "@/components/admin/FieldInput";

const FIELDS = [
  { key: "site_name", label: "Sayt nomi" }, { key: "phone", label: "Telefon" },
  { key: "email", label: "Email" }, { key: "delivery_fee", label: "Yetkazish narxi (0 = kelishiladi)", type: "number" },
  { key: "instagram_url", label: "Instagram URL" }, { key: "telegram_url", label: "Telegram URL" },
  { key: "hero_title", label: "Hero sarlavha (UZ)" }, { key: "hero_title_ru", label: "Hero заголовок (RU)" },
  { key: "hero_title_en", label: "Hero title (EN)" }, { key: "hero_subtitle", label: "Hero matn (UZ)", type: "textarea" },
  { key: "hero_subtitle_ru", label: "Hero текст (RU)", type: "textarea" }, { key: "hero_subtitle_en", label: "Hero subtitle (EN)", type: "textarea" },
  { key: "hero_image", label: "Hero rasm", type: "image" },
  { key: "home_video", label: "Bosh sahifa video (YouTube yoki .mp4 havolasi)" },
  { key: "footer_text", label: "Footer matn (UZ)", type: "textarea" }, { key: "footer_text_ru", label: "Footer текст (RU)", type: "textarea" },
  { key: "footer_text_en", label: "Footer text (EN)", type: "textarea" }
];

export default function AdminSettings() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { data } = useSettings();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setForm(data); }, [data]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { id, created_date, updated_date, created_by_id, created_by, ...rest } = form;
    await api.updateSettings(data?.id, rest);
    await qc.invalidateQueries({ queryKey: ["settings"] });
    setSaving(false);
    toast({ title: t("admin.saved") });
  };

  return (
    <form onSubmit={save} className="max-w-3xl">
      <h1 className="mb-8 text-2xl font-semibold md:text-3xl">{t("admin.settings")}</h1>
      <div className="grid gap-5 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2 md:p-8">
        {FIELDS.map((f) => (
          <div key={f.key} className={["textarea", "image"].includes(f.type) ? "sm:col-span-2" : ""}>
            <p className="mb-2 text-sm font-medium">{f.label}</p>
            <FieldInput field={f} value={form[f.key]} onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))} />
          </div>
        ))}
      </div>
      <button disabled={saving} className="mt-6 flex h-12 items-center gap-2 rounded-xl bg-foreground px-8 text-sm font-semibold text-background disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} {saving ? t("admin.saving") : t("admin.save")}
      </button>
    </form>
  );
}