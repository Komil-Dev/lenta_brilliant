import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

export default function AdminMessages() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery({ queryKey: ["admin", "ContactMessage"], queryFn: api.listMessages });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin", "ContactMessage"] });

  const markRead = async (m) => { await api.entity("ContactMessage").update(m.id, { is_read: true }); refresh(); };
  const remove = async (m) => {
    if (!window.confirm(t("admin.confirmDelete"))) return;
    await api.entity("ContactMessage").delete(m.id);
    refresh();
  };

  return (
    <div>
      <h1 className="mb-8 text-2xl font-semibold md:text-3xl">{t("admin.messages")} <span className="text-base font-normal text-muted-foreground">({data.length})</span></h1>
      {isLoading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : data.length === 0 ? <p className="text-sm text-muted-foreground">{t("admin.empty")}</p> : (
        <ul className="space-y-3">
          {data.map((m) => (
            <li key={m.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{m.name} {!m.is_read && <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold">{t("admin.unread")}</span>}</p>
                  <a href={`tel:${m.phone}`} className="text-sm text-muted-foreground">{m.phone}</a>
                </div>
                <div className="flex gap-1">
                  {!m.is_read && <button onClick={() => markRead(m)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs hover:bg-muted"><Check className="h-3.5 w-3.5" />{t("admin.markRead")}</button>}
                  <button onClick={() => remove(m)} className="rounded-lg p-2 text-muted-foreground hover:text-destructive" aria-label={t("admin.delete")}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{[m.product, m.color, m.quantity ? `× ${m.quantity}` : ""].filter(Boolean).join(" · ")} · {new Date(m.created_date).toLocaleString()}</p>
              {m.message && <p className="mt-2 text-sm">{m.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}