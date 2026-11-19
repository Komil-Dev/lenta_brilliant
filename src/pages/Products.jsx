import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SearchX } from "lucide-react";
import { useProducts, useCategories } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import PageHero from "@/components/shared/PageHero";
import CatalogFilters from "@/components/catalog/CatalogFilters";
import MobileFilters from "@/components/catalog/MobileFilters";
import ProductGrid from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";

const GRID = "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";

export default function Products() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const { data: products = [], isLoading, isError, refetch } = useProducts();
  const { data: categories = [] } = useCategories();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("new");
  const category = params.get("category") || "all";
  const setCategory = (c) => setParams(c === "all" ? {} : { category: c }, { replace: true });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      return [p.name, p.name_ru, p.name_en, p.description, p.description_ru, p.description_en].join(" ").toLowerCase().includes(q);
    });
    if (sort === "low") return [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => new Date(b.created_date) - new Date(a.created_date) || (b.sort_order || 0) - (a.sort_order || 0));
  }, [products, search, category, sort]);

  const filterProps = { categories, search, setSearch, category, setCategory, sort, setSort };

  return (
    <>
      <PageHero title={t("catalog.title")} subtitle={t("catalog.subtitle")} compact />
      <section className="container-lb py-10 md:py-14">
        <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-12">
          <aside className="hidden lg:block">
            <div className="sticky top-28"><CatalogFilters {...filterProps} /></div>
          </aside>
          <div>
            <div className="mb-8 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{filtered.length} {t("catalog.results")}</p>
              <MobileFilters count={filtered.length} {...filterProps} />
            </div>
            {isLoading ? (
              <ProductGridSkeleton className={GRID} />
            ) : isError ? (
              <div role="alert" className="rounded-[2rem] border border-dashed border-border py-16 text-center">
                <p className="font-semibold">{t("catalog.loadError")}</p>
                <button onClick={() => refetch()} className="mt-5 rounded-full border border-border px-5 py-2.5 text-sm hover:border-foreground">{t("common.retry")}</button>
              </div>
            ) : filtered.length ? (
              <ProductGrid products={filtered} className={GRID} />
            ) : (
              <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-border py-20 text-center">
                <SearchX className="h-8 w-8 text-muted-foreground" />
                <p className="mt-4 font-semibold">{t("catalog.noResults")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("catalog.noResultsText")}</p>
                <button onClick={() => { setSearch(""); setCategory("all"); }} className="mt-6 rounded-full border border-border px-5 py-2.5 text-sm hover:border-foreground">{t("catalog.reset")}</button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
