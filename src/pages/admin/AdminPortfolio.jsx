import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import AdminCrudPage from "@/components/admin/AdminCrudPage";

const FIELDS = [
  { key: "title", label: "Sarlavha (UZ)" }, { key: "title_ru", label: "Заголовок (RU)" },
  { key: "title_en", label: "Title (EN)" }, { key: "category", label: "Kategoriya" },
  { key: "year", label: "Yil" }, { key: "sort_order", label: "Tartib", type: "number" },
  { key: "image", label: "Rasm", type: "image" },
  { key: "description", label: "Tavsif (UZ)", type: "textarea" },
  { key: "description_ru", label: "Описание (RU)", type: "textarea" },
  { key: "description_en", label: "Description (EN)", type: "textarea" }
];

export default function AdminPortfolio() {
  const { t } = useLanguage();
  return (
    <AdminCrudPage
      entity="PortfolioItem" publicKey="portfolio" title={t("admin.portfolio")} fields={FIELDS}
      getTitle={(r) => r.title} getSubtitle={(r) => [r.category, r.year].filter(Boolean).join(" · ")} getImage={(r) => r.image}
    />
  );
}