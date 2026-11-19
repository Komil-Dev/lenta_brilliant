import React from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/WishlistContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function WishlistButton({ product, className = "" }) {
  const { has, toggle } = useWishlist();
  const { t } = useLanguage();
  const on = has(product.id);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); toggle(product.id); }}
      aria-pressed={on}
      aria-label={on ? t("wishlist.remove") : t("wishlist.add")}
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm backdrop-blur transition hover:scale-105 ${className}`}
    >
      <motion.span key={String(on)} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 14 }}>
        <Heart className={`h-4 w-4 ${on ? "fill-current text-destructive" : ""}`} />
      </motion.span>
    </button>
  );
}
