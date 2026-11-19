import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/WishlistContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function WishlistLink() {
  const { count } = useWishlist();
  const { t } = useLanguage();
  return (
    <Link to="/wishlist" aria-label={`${t("nav.wishlist")} (${count})`} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border transition hover:border-foreground">
      <Heart className={`h-4 w-4 ${count ? "fill-current text-destructive" : ""}`} />
      {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[10px] font-bold text-background">{count}</span>}
    </Link>
  );
}
