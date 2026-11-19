import React from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { useProducts } from "@/hooks/useSiteData";
import { formatPrice } from "@/lib/format";
import { removeWithUndo } from "@/lib/cartActions";
import QuantityStepper from "@/components/product/QuantityStepper";

export default function CartRow({ item, compact = false }) {
  const { t, loc } = useLanguage();
  const cart = useCart();
  const { data: products = [] } = useProducts();
  const product = products.find((p) => p.id === item.product_id);
  const colors = product?.colors || [];
  const name = loc(item, "name");
  const dim = item.unavailable ? "opacity-50" : "";
  const link = `/products/${item.product_id}`;

  return (
    <li className={`flex gap-4 border-b border-border ${compact ? "py-4" : "py-6 md:gap-6"}`}>
      <Link to={link} onClick={() => cart.setOpen(false)} className={`shrink-0 overflow-hidden rounded-2xl bg-muted ${dim} ${compact ? "h-24 w-20" : "h-32 w-28 md:h-36 md:w-32"}`}>
        <Image src={item.image} alt={name} className="h-full w-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={link} onClick={() => cart.setOpen(false)} className={`block truncate font-semibold tracking-tight hover:underline ${dim}`}>{name}</Link>
            {item.unavailable && <p className="mt-1 text-xs font-medium text-destructive">{t("cart.unavailable")}</p>}
            {item.color && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <span>{t("cart.color")}</span>
                {!compact && !item.unavailable && colors.length > 1 ? (
                  <div className="flex gap-1.5" role="group" aria-label={t("cart.changeColor")}>
                    {colors.map((c) => (
                      <button key={c} type="button" onClick={() => cart.changeColor(item.key, product, c)} aria-label={c} aria-pressed={c.toLowerCase() === item.color.toLowerCase()}
                        className={`h-5 w-5 rounded-full border-2 transition ${c.toLowerCase() === item.color.toLowerCase() ? "scale-110 border-foreground" : "border-background ring-1 ring-border hover:ring-foreground/40"}`} style={{ backgroundColor: c }} />
                    ))}
                  </div>
                ) : <span className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: item.color }} />}
              </div>
            )}
          </div>
          <button onClick={() => removeWithUndo(cart, item, t, name)} aria-label={t("cart.remove")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
          {item.unavailable ? <span /> : <QuantityStepper size="sm" value={item.quantity} onChange={(q) => cart.setQuantity(item.key, q)} />}
          <p className={`text-sm font-semibold tabular-nums ${dim}`}>{formatPrice(item.price * item.quantity, t("common.currency"))}</p>
        </div>
      </div>
    </li>
  );
}
