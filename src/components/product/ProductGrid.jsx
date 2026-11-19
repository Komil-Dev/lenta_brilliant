import React, { useMemo } from "react";
import { useCategories } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, className = "grid-cols-2 lg:grid-cols-4" }) {
  const { data: categories = [] } = useCategories();
  const { loc } = useLanguage();
  const catName = useMemo(() => {
    const map = {};
    categories.forEach((c) => (map[c.slug] = loc(c, "name")));
    return (slug) => map[slug] || slug;
  }, [categories, loc]);

  return (
    <div className={`grid gap-x-4 gap-y-12 md:gap-x-6 ${className}`}>
      {products.map((p) => <ProductCard key={p.id} product={p} categoryName={catName(p.category)} />)}
    </div>
  );
}
