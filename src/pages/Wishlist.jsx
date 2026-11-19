import React from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useWishlist } from "@/lib/WishlistContext";
import { useProducts } from "@/hooks/useSiteData";
import PageHero from "@/components/shared/PageHero";
import ProductGrid from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";

export default function Wishlist() {
  const { t } = useLanguage();
  const { ids } = useWishlist();
  const { data: products = [], isLoading } = useProducts();
  const list = products.filter((p) => ids.includes(p.id));
  return (
    <>
      <PageHero compact title={t("wishlist.title")} subtitle={t("wishlist.subtitle")} />
      <section className="container-lb pb-20 md:pb-28">
        {isLoading ? <ProductGridSkeleton count={4} /> : list.length ? <ProductGrid products={list} /> : (
          <div className="mx-auto flex max-w-lg flex-col items-center rounded-[2rem] border border-dashed border-border py-20 text-center">
            <Heart className="h-9 w-9 text-muted-foreground" />
            <p className="mt-5 text-xl font-semibold tracking-tight">{t("wishlist.empty")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("wishlist.emptyText")}</p>
            <Link to="/products" className="mt-8 rounded-full bg-foreground px-7 py-3.5 text-sm font-semibold text-background transition hover:opacity-90">{t("common.viewProducts")}</Link>
          </div>
        )}
      </section>
    </>
  );
}
