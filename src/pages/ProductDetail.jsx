import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { useCategories, useProducts } from "@/hooks/useSiteData";
import { formatPrice, hasColorImage, productImage } from "@/lib/format";
import ColorSwatches from "@/components/product/ColorSwatches";
import QuantityStepper from "@/components/product/QuantityStepper";
import WishlistButton from "@/components/product/WishlistButton";
import ProductGrid from "@/components/product/ProductGrid";
import Tilt from "@/components/shared/Tilt";
import SectionHeading from "@/components/shared/SectionHeading";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, loc } = useLanguage();
  const { add, setOpen } = useCart();
  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const product = products.find((p) => p.id === id);
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);
  useEffect(() => { setColor(product?.colors?.[0] || ""); setQty(1); }, [product?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <div className="container-lb py-24"><div className="grid gap-12 md:grid-cols-2"><div className="aspect-[4/5] animate-pulse rounded-[2rem] bg-muted" /><div className="space-y-4"><div className="h-4 w-1/4 animate-pulse rounded bg-muted" /><div className="h-12 w-3/4 animate-pulse rounded bg-muted" /><div className="h-24 animate-pulse rounded bg-muted" /></div></div></div>;
  if (!product) return (
    <div className="container-lb flex flex-col items-center py-28 text-center">
      <h1 className="text-4xl font-semibold tracking-tighter">{t("pdp.notFound")}</h1>
      <p className="mt-3 text-muted-foreground">{t("pdp.notFoundText")}</p>
      <Link to="/products" className="mt-8 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition hover:opacity-90">{t("pdp.back")}</Link>
    </div>
  );

  const image = productImage(product, color);
  const cat = categories.find((c) => c.slug === product.category);
  const related = products.filter((p) => p.id !== product.id && p.category === product.category);
  const more = (related.length >= 4 ? related : [...related, ...products.filter((p) => p.id !== product.id && p.category !== product.category)]).slice(0, 4);
  const addToCart = () => { add(product, color, image, qty); return true; };

  return (
    <>
      <section className="container-lb pb-16 pt-8 md:pb-24 md:pt-12">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"><ArrowLeft className="h-4 w-4" />{t("pdp.back")}</Link>
        <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <Tilt max={5}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-muted shadow-[0_40px_80px_-50px_rgba(0,0,0,0.5)]">
                <motion.div key={image} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                  <Image src={image} alt={loc(product, "name")} className="h-full w-full object-cover" />
                </motion.div>
              </div>
            </Tilt>
            <p className="mt-4 hidden text-center text-xs text-muted-foreground md:block">{t("pdp.hoverHint")}</p>
          </div>
          <div className="flex flex-col md:py-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{cat ? loc(cat, "name") : product.category}</p>
            <h1 className="mt-4 text-4xl font-semibold leading-[1.04] tracking-tighter md:text-6xl">{loc(product, "name")}</h1>
            <p className="mt-5 text-2xl font-semibold tabular-nums">{formatPrice(product.price, t("common.currency"))}</p>
            <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground">{loc(product, "description")}</p>

            {product.colors?.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 text-sm font-medium">{t("modal.color")}</p>
                <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
                {color && !hasColorImage(product, color) && product.colors.length > 1 && <p className="mt-3 text-xs text-muted-foreground">{t("modal.colorRef")}</p>}
              </div>
            )}

            <div className="mt-8 flex items-center gap-3">
              <QuantityStepper value={qty} onChange={setQty} />
              <WishlistButton product={product} className="h-12 w-12 border border-border" />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => { addToCart(); toast({ title: t("common.added"), description: `${loc(product, "name")} × ${qty}` }); setOpen(true); }} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition hover:opacity-90">
                <ShoppingBag className="h-4 w-4" /> {t("common.addToCart")}
              </button>
              <button onClick={() => { addToCart(); navigate("/checkout"); }} className="h-12 flex-1 rounded-full border border-border text-sm font-semibold transition hover:border-foreground">{t("pdp.buyNow")}</button>
            </div>
          </div>
        </div>
      </section>
      {more.length > 0 && (
        <section className="border-t border-border bg-muted/40 py-16 md:py-24">
          <div className="container-lb"><SectionHeading title={t("pdp.related")} /><ProductGrid products={more} /></div>
        </section>
      )}
    </>
  );
}
