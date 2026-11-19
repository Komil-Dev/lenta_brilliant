import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useProducts } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import SectionHeading from "@/components/shared/SectionHeading";
import ProductGrid from "@/components/product/ProductGrid";
import ProductGridSkeleton from "@/components/product/ProductGridSkeleton";

export default function PopularProducts() {
  const { data = [], isLoading } = useProducts();
  const { t } = useLanguage();

  return (
    <section className="section bg-muted/40">
      <div className="container-lb">
        <SectionHeading
          eyebrow={t("popular.eyebrow")}
          title={t("popular.title")}
          subtitle={t("popular.subtitle")}
          action={
            <Link to="/products" className="group inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-[6px] decoration-foreground/40 transition hover:decoration-foreground">
              {t("common.viewAll")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          }
        />
        {isLoading ? <ProductGridSkeleton /> : <ProductGrid products={data.slice(0, 8)} />}
      </div>
    </section>
  );
}