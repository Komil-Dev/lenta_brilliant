import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import EntityFormDialog from "./EntityFormDialog";

// Generic create/edit/delete list for an entity, driven by a field config.
export default function AdminCrudPage({ entity, publicKey, title, fields, sort = "sort_order", getTitle, getSubtitle, getImage, toForm = (r) => r, fromForm = (f) => f, defaults = {} }) {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["admin", entity], queryFn: () => api.entity(entity).list(sort, 500) });
  const [editing, setEditing] = useState(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin", entity] });
    qc.invalidateQueries({ queryKey: [publicKey] });
  };

  const save = async (form) => {
    const { id, created_date, updated_date, created_by_id, created_by, ...rest } = form;
    const payload = fromForm(rest);
    if (id) await api.entity(entity).update(id, payload);
    else await api.entity(entity).create(payload);
    toast({ title: t("admin.saved") });
    setEditing(null);
    refresh();
  };

  const remove = async (row) => {
    if (!window.confirm(t("admin.confirmDelete"))) return;
    await api.entity(entity).delete(row.id);
    refresh();
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tighter md:text-4xl">{title} <span className="text-base font-normal text-muted-foreground">({data.length})</span></h1>
        <button onClick={() => setEditing(defaults)} className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90"><Plus className="h-4 w-4" />{t("admin.add")}</button>
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : data.length === 0 ? <p className="text-sm text-muted-foreground">{t("admin.empty")}</p> : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {data.map((row) => (
            <li key={row.id} className="flex items-center gap-4 p-4 transition-colors hover:bg-muted/40">
              {getImage && <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">{getImage(row) && <Image src={getImage(row)} alt="" className="h-full w-full object-cover" />}</div>}
              <div className="min-w-0 flex-1"><p className="truncate font-medium">{getTitle(row)}</p><p className="truncate text-xs text-muted-foreground">{getSubtitle?.(row)}</p></div>
              <button onClick={() => setEditing(toForm(row))} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={t("admin.edit")}><Pencil className="h-4 w-4" /></button>
              <button onClick={() => remove(row)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-destructive" aria-label={t("admin.delete")}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      <EntityFormDialog open={!!editing} record={editing} fields={fields} title={editing?.id ? t("admin.edit") : t("admin.add")} onClose={() => setEditing(null)} onSave={save} />
    </div>
  );
}