import React, { useState } from "react";
import { ChevronDown, Send } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { formatPrice } from "@/lib/format";

export const STATUSES = ["new", "confirmed", "preparing", "completed", "cancelled"];
const TONE = { new: "bg-gold/15 text-gold", confirmed: "bg-blue-500/15 text-blue-500", preparing: "bg-amber-500/15 text-amber-600", completed: "bg-emerald-500/15 text-emerald-600", cancelled: "bg-destructive/15 text-destructive" };

export default function OrderRow({ order, onStatus }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const cur = t("common.currency");
  return (
    <li className="p-4 md:p-5">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <ChevronDown className={`h-4 w-4 shrink-0 transition ${open ? "rotate-180" : ""}`} />
          <div className="min-w-0">
            <p className="truncate font-medium">{order.order_number} · {order.customer_name}</p>
            <p className="text-xs text-muted-foreground">{new Date(order.created_date).toLocaleString()} · {formatPrice(order.total, cur)}</p>
          </div>
        </button>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${TONE[order.status] || TONE.new}`}>{t(`admin.statuses.${order.status || "new"}`)}</span>
        <select value={order.status || "new"} onChange={(e) => onStatus(order, e.target.value)} className="field h-9 w-auto text-xs">
          {STATUSES.map((s) => <option key={s} value={s}>{t(`admin.statuses.${s}`)}</option>)}
        </select>
      </div>
      {open && (
        <div className="mt-4 grid gap-4 rounded-xl bg-muted p-4 text-sm md:grid-cols-2">
          <div className="space-y-1">
            <p><span className="text-muted-foreground">Tel:</span> <a href={`tel:${order.phone}`} className="font-medium">{order.phone}</a></p>
            <p><span className="text-muted-foreground">Telegram:</span> {order.telegram_username || "—"}</p>
            <p><span className="text-muted-foreground">{t("checkout.school")}:</span> {order.school || "—"}</p>
            <p><span className="text-muted-foreground">{t("checkout.notes")}:</span> {order.notes || "—"}</p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Send className="h-3 w-3" /> Telegram: {order.telegram_sent ? "✓" : "—"}</p>
          </div>
          <ul className="space-y-2">
            {(order.items || []).map((i, n) => (
              <li key={n} className="flex items-center gap-3">
                {i.image && <img src={i.image} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                <span className="h-3 w-3 rounded-full border border-border" style={{ backgroundColor: i.color }} />
                <span className="min-w-0 flex-1 truncate">{i.name} × {i.quantity}</span>
                <span>{formatPrice(i.price * i.quantity, cur)}</span>
              </li>
            ))}
            <li className="flex justify-between border-t border-border pt-2 font-semibold"><span>{t("admin.total")}</span><span>{formatPrice(order.total, cur)}</span></li>
          </ul>
        </div>
      )}
    </li>
  );
}