import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";
import OrderRow, { STATUSES } from "@/components/admin/OrderRow";

export default function AdminOrders() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const { data = [], isLoading } = useQuery({ queryKey: ["admin", "Order"], queryFn: api.listOrders });
  const list = filter === "all" ? data : data.filter((o) => (o.status || "new") === filter);

  const setStatus = async (order, status) => {
    await api.entity("Order").update(order.id, { status });
    qc.invalidateQueries({ queryKey: ["admin", "Order"] });
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold md:text-3xl">{t("admin.orders")} <span className="text-base font-normal text-muted-foreground">({data.length})</span></h1>
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {["all", ...STATUSES].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium ${filter === s ? "bg-foreground text-background" : "border border-border text-muted-foreground"}`}>
            {s === "all" ? t("common.all") : t(`admin.statuses.${s}`)}
          </button>
        ))}
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : list.length === 0 ? <p className="text-sm text-muted-foreground">{t("admin.empty")}</p> : (
        <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
          {list.map((o) => <OrderRow key={o.id} order={o} onStatus={setStatus} />)}
        </ul>
      )}
    </div>
  );
}