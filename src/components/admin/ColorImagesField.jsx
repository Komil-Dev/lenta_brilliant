import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import ImageField from "./ImageField";

// Edits rows of { color, image } — each colour can have its own product image.
export default function ColorImagesField({ value = [], onChange }) {
  const { t } = useLanguage();
  const update = (i, patch) => onChange(value.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-3">
      {value.map((row, i) => (
        <div key={i} className="flex items-start gap-3 rounded-xl border border-border p-3">
          <div className="flex flex-col items-center gap-1.5">
            <input type="color" value={row.color || "#111111"} onChange={(e) => update(i, { color: e.target.value })} className="h-10 w-10 cursor-pointer rounded-lg border border-border bg-transparent" />
            <input value={row.color} onChange={(e) => update(i, { color: e.target.value })} className="w-20 rounded-md border border-input bg-background px-1.5 py-1 text-center text-[11px]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="mb-1.5 text-xs text-muted-foreground">{t("admin.colorImage")}</p>
            <ImageField compact value={row.image} onChange={(image) => update(i, { image })} />
          </div>
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="p-2 text-muted-foreground hover:text-destructive" aria-label={t("admin.delete")}>
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...value, { color: "#111111", image: "" }])} className="inline-flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-2.5 text-sm hover:border-foreground">
        <Plus className="h-4 w-4" /> {t("admin.addColor")}
      </button>
    </div>
  );
}