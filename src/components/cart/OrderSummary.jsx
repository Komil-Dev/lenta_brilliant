import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import useSite from "@/hooks/useSite";
import { formatPrice } from "@/lib/format";

export default function OrderSummary({ children, showItems = false }) {
  const { t, loc } = useLanguage();
  const { items, subtotal, count } = useCart();
  const site = useSite();
  const fee = Number(site.delivery_fee || 0);
  const cur = t("common.currency");
  const live = items.filter((i) => !i.unavailable);

  return (
    <div className="rounded-[2rem] bg-muted/40 p-6 ring-1 ring-border md:p-8">
      <h2 className="text-xl font-semibold tracking-tight">{showItems ? t("checkout.summary") : t("cart.summary")}</h2>
      {showItems && (
        <ul className="mt-5 space-y-3 border-b border-border pb-5">
          {live.map((i) => (
            <li key={i.key} className="flex justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                {i.color && <span className="h-3 w-3 shrink-0 rounded-full border border-border" style={{ backgroundColor: i.color }} />}
                <span className="truncate">{loc(i, "name")} × {i.quantity}</span>
              </span>
              <span className="shrink-0 tabular-nums">{formatPrice(i.price * i.quantity, cur)}</span>
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("cart.subtotal")} ({count} {t("cart.items")})</dt><dd className="tabular-nums">{formatPrice(subtotal, cur)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted-foreground">{t("cart.delivery")}</dt><dd>{fee ? formatPrice(fee, cur) : t("cart.deliveryAgreed")}</dd></div>
        <div className="flex justify-between gap-3 border-t border-border pt-4 text-lg font-semibold tracking-tight"><dt>{t("cart.total")}</dt><dd className="tabular-nums">{formatPrice(subtotal + fee, cur)}</dd></div>
      </dl>
      {!fee && <p className="mt-3 text-xs text-muted-foreground">{t("cart.note")}</p>}
      {children}
    </div>
  );
}
