import { useEffect, useRef } from "react";
import { useProducts } from "@/hooks/useSiteData";
import { useCart } from "@/lib/CartContext";
import { useLanguage } from "@/lib/LanguageContext";
import { toast } from "@/components/ui/use-toast";

// Keeps saved carts honest: prices follow the catalogue, removed products are flagged.
export default function CartSync() {
  const { data: products } = useProducts();
  const { items, sync } = useCart();
  const { t } = useLanguage();
  const told = useRef(false);

  useEffect(() => {
    if (!products?.length || !items.length) return;
    const byId = Object.fromEntries(products.map((p) => [p.id, p]));
    const priceChanged = items.some((i) => byId[i.product_id] && byId[i.product_id].price !== i.price);
    sync(products);
    if (priceChanged && !told.current) { told.current = true; toast({ title: t("cart.priceUpdated") }); }
  }, [products, items.length]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
