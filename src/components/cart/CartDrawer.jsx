import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import useSite from "@/hooks/useSite";
import { formatPrice } from "@/lib/format";
import CartRow from "./CartRow";

export default function CartDrawer() {
  const { t } = useLanguage();
  const site = useSite();
  const { open, setOpen, items, count, subtotal, hasUnavailable } = useCart();
  const cur = t("common.currency");
  const fee = Number(site.delivery_fee || 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 border-border bg-background p-0 sm:max-w-md">
        <div className="border-b border-border px-6 py-5">
          <SheetTitle className="text-xl font-semibold tracking-tight">{t("cart.title")} <span className="font-normal text-muted-foreground">({count})</span></SheetTitle>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <ShoppingBag className="h-9 w-9 text-muted-foreground" />
            <p className="mt-5 text-lg font-semibold tracking-tight">{t("cart.empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("cart.emptyText")}</p>
            <Link to="/products" onClick={() => setOpen(false)} className="mt-8 rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:opacity-90">{t("cart.continue")}</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6">{items.map((i) => <CartRow key={i.key} item={i} compact />)}</ul>
            <div className="space-y-3 border-t border-border bg-muted/40 px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {hasUnavailable && <p className="text-xs font-medium text-destructive">{t("cart.unavailableNote")}</p>}
              <div className="flex items-baseline justify-between"><span className="text-sm text-muted-foreground">{t("cart.subtotal")}</span><span className="text-lg font-semibold tabular-nums">{formatPrice(subtotal, cur)}</span></div>
              <p className="text-xs text-muted-foreground">{t("cart.delivery")}: {fee ? formatPrice(fee, cur) : t("cart.deliveryAgreed")}</p>
              <Link to={hasUnavailable ? "/cart" : "/checkout"} onClick={() => setOpen(false)} className="group flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90">
                {hasUnavailable ? t("cart.viewCart") : t("cart.checkout")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/cart" onClick={() => setOpen(false)} className="block text-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">{t("cart.viewCart")}</Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
