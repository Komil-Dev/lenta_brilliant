import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/lib/LanguageContext";
import FieldInput from "./FieldInput";

export default function EntityFormDialog({ open, record, fields, title, onClose, onSave }) {
  const { t } = useLanguage();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setForm(record || {});
  }, [open, record]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] w-[94vw] max-w-2xl overflow-y-auto rounded-3xl border-border bg-background p-6 sm:rounded-3xl md:p-8">
        <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        <form onSubmit={submit} className="mt-4 grid gap-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key} className={f.full || ["textarea", "image", "colorImages"].includes(f.type) ? "sm:col-span-2" : ""}>
              <p className="mb-2 text-sm font-medium">{f.label}</p>
              <FieldInput field={f} value={form[f.key]} onChange={(v) => setForm((s) => ({ ...s, [f.key]: v }))} />
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="h-11 rounded-xl border border-border px-5 text-sm">{t("admin.cancel")}</button>
            <button disabled={saving} className="flex h-11 items-center gap-2 rounded-xl bg-foreground px-6 text-sm font-semibold text-background disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} {saving ? t("admin.saving") : t("admin.save")}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}