import React from "react";
import { useCategories } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import SectionHeading from "@/components/shared/SectionHeading";
import Tilt from "@/components/shared/Tilt";
import CategoryCard from "./CategoryCard";

const FALLBACK_CATEGORIES = [
  { id: "fallback-classic", slug: "classic", name: "Oddiy lentalar", name_ru: "Классические ленты", name_en: "Classic ribbons", description: "Sodda va nafis bitiruv lentalari.", description_ru: "Сдержанные и элегантные ленты.", description_en: "Clean and elegant graduation ribbons.", image: "/images/oddiy_lenta.png", featured: true },
  { id: "fallback-celebration", slug: "celebration", name: "Bayramona lentalar", name_ru: "Праздничные ленты", name_en: "Celebration ribbons", description: "Bayramona va yorqin dizaynlar.", description_ru: "Праздничные и выразительные дизайны.", description_en: "Festive and expressive designs.", image: "/images/sharfli_lenta.png.jpg", featured: true },
  { id: "fallback-design", slug: "design", name: "Maxsus dizaynlar", name_ru: "Особый дизайн", name_en: "Custom designs", description: "Ism, yil va guruhingiz uchun maxsus dizayn.", description_ru: "Индивидуальный дизайн с именем и годом.", description_en: "Personalized designs for your group.", image: "/images/premium_dizayn.jpg", featured: true },
  { id: "fallback-gift", slug: "gift", name: "Sovg‘a va aksessuarlar", name_ru: "Подарки и аксессуары", name_en: "Gifts & accessories", description: "Bitiruv kuningiz uchun qo‘shimcha mahsulotlar.", description_ru: "Дополнительные товары для выпускного.", description_en: "Finishing touches for your graduation day.", image: "/images/img_12.png", featured: true },
];

export default function CategoriesSection() {
  const { data = [] } = useCategories();
  const { t } = useLanguage();

const source = data.length
  ? data.map((category, index) => ({
      ...category,
      image: FALLBACK_CATEGORIES[index]?.image || category.image,
    }))
  : FALLBACK_CATEGORIES;

  const featured = source.filter((c) => c.featured !== false).slice(0, 4);

  return (
    <section className="section relative overflow-hidden">
      <div className="container-lb">
        <SectionHeading eyebrow={t("categories.eyebrow")} title={t("categories.title")} subtitle={t("categories.subtitle")} />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {featured.map((c, i) => (
            <Tilt key={c.id} scroll max={4} index={i}>
              <CategoryCard category={c} />
            </Tilt>
          ))}
        </div>
      </div>
    </section>
  );
}
