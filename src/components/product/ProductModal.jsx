import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { toast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/LanguageContext";
import { useCart } from "@/lib/CartContext";
import { formatPrice, productImage, hasColorImage } from "@/lib/format";
import { youtubeId } from "@/lib/video";
import ColorSwatches from "./ColorSwatches";
import QuantityStepper from "./QuantityStepper";

export default function ProductModal({ product, categoryName, onClose }) {
  const { t, loc } = useLanguage();
  const { add } = useCart();
  const [color, setColor] = useState("");
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setColor(product?.colors?.[0] || "");
    setQty(1);
  }, [product]);

  const image = productImage(product, color);

  const handleAdd = () => {
    add(product, color, image, qty);
    toast({ title: t("common.added"), description: `${loc(product, "name")} × ${qty}` });
    onClose();
  };

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] w-[94vw] max-w-4xl gap-0 overflow-y-auto rounded-3xl border-border bg-background p-0 sm:rounded-3xl [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-background/85 [&>button]:p-2">
        {product && (
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[4/5] overflow-hidden bg-muted md:aspect-auto md:min-h-[560px]">
              <AnimatePresence mode="wait">
                <motion.div key={image} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
                  <Image src={image} alt={loc(product, "name")} className="h-full w-full object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="flex flex-col p-6 md:p-10">
              <p className="eyebrow">{categoryName}</p>
              <DialogTitle className="mt-3 text-2xl font-semibold md:text-3xl">{loc(product, "name")}</DialogTitle>
              <p className="mt-3 text-xl font-semibold text-gold">{formatPrice(product.price, t("common.currency"))}</p>
              <DialogDescription className="mt-4 text-sm leading-relaxed text-muted-foreground">{loc(product, "description")}</DialogDescription>
              {product.video && (
                <div className="mt-5 overflow-hidden rounded-2xl border border-border">
                  {youtubeId(product.video) ? (
                    <div className="aspect-video w-full">
                      <iframe
                        className="h-full w-full"
                        src={`https://www.youtube.com/embed/${youtubeId(product.video)}`}
                        title={loc(product, "name")}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <video className="aspect-video w-full" src={product.video} controls playsInline preload="metadata" />
                  )}
                </div>
              )}
              {product.colors?.length > 0 && (
                <div className="mt-8">
                  <p className="mb-3 flex items-center gap-2 text-sm font-medium">
                    {t("modal.color")}
                    <span className="text-xs font-normal text-muted-foreground">· {t("modal.selected")}: {color}</span>
                  </p>
                  <ColorSwatches colors={product.colors} value={color} onChange={setColor} />
                  {color && !hasColorImage(product, color) && <p className="mt-2 text-xs text-muted-foreground">{t("modal.colorRef")}</p>}
                </div>
              )}
              <div className="mt-8">
                <p className="mb-3 text-sm font-medium">{t("modal.quantity")}</p>
                <QuantityStepper value={qty} onChange={setQty} />
              </div>
              <button onClick={handleAdd} className="mt-8 h-12 w-full rounded-full bg-foreground text-sm font-semibold text-background transition hover:bg-gold hover:text-gold-foreground md:mt-auto">
                {t("common.addToCart")} · {formatPrice(product.price * qty, t("common.currency"))}
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}