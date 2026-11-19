import React from "react";
import { motion } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/CartContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function CartButton() {
  const { count, setOpen } = useCart();
  const { t } = useLanguage();
  return (
    <button onClick={() => setOpen(true)} aria-label={`${t("nav.cart")} (${count})`} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border transition hover:border-foreground">
      <ShoppingBag className="h-4 w-4" />
      {count > 0 && (
        <motion.span key={count} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }} className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </button>
  );
}
