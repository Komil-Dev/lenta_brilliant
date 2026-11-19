import React, { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { formatPrice, productImage } from "@/lib/format";
import WishlistButton from "./WishlistButton";

function ProductCard({ product, categoryName }) {
  const { t, loc } = useLanguage();
  const { add, setOpen } = useCart();
  const [color, setColor] = useState(product.colors?.[0] || "");
  const image = productImage(product, color);
  const link = `/products/${product.id}`;

  const quickAdd = () => {
    add(product, color, image);
    toast({ title: t("common.added"), description: loc(product, "name") });
    setOpen(true);
  };

  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative">
        <Link to={link} className="relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-muted" aria-label={loc(product, "name")}>
          <Image key={image} src={image} alt={loc(product, "name")} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]" />
        </Link>
        <WishlistButton product={product} className="absolute right-3 top-3" />
        <button onClick={quickAdd} className="absolute inset-x-3 bottom-3 hidden h-11 translate-y-3 items-center justify-center gap-2 rounded-full bg-background/90 text-sm font-semibold opacity-0 shadow-sm backdrop-blur transition duration-300 focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 md:flex">
          <ShoppingBag className="h-4 w-4" /> {t("common.addToCart")}
        </button>
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">{categoryName}</p>
            <h3 className="mt-1 line-clamp-1 text-[15px] font-semibold tracking-tight"><Link to={link} className="hover:underline">{loc(product, "name")}</Link></h3>
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums">{formatPrice(product.price, "").trim()}</p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          {product.colors?.length > 0 ? (
            <div className="flex items-center gap-1.5" aria-label={t("modal.color")}>
              {product.colors.slice(0, 5).map((c) => (
                <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color.toLowerCase() === c.toLowerCase()} className={`h-5 w-5 rounded-full border-2 transition ${color.toLowerCase() === c.toLowerCase() ? "scale-110 border-foreground" : "border-background ring-1 ring-border"}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          ) : <span />}
          <button onClick={quickAdd} aria-label={t("common.addToCart")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition hover:opacity-90 md:hidden">
            <ShoppingBag className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default memo(ProductCard);
