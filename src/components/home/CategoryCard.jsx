import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/LanguageContext";

export default function CategoryCard({ category }) {
  const { loc } = useLanguage();
  return (
    <Link to={`/products?category=${category.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-muted">
        <Image src={category.image} alt={loc(category, "name")} loading="lazy" className="h-full w-full object-cover transition-transform [transition-duration:900ms] ease-out group-hover:scale-105" />
        <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition duration-300 group-hover:rotate-45 group-hover:bg-foreground group-hover:text-background">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-4">
        <h3 className="text-lg font-semibold tracking-tight">{loc(category, "name")}</h3>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{loc(category, "description")}</p>
      </div>
    </Link>
  );
}
