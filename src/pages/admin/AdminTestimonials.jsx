import React from "react";
import { useLanguage } from "@/lib/LanguageContext";
import AdminCrudPage from "@/components/admin/AdminCrudPage";

const FIELDS = [
  { key: "customer_name", label: "Mijoz ismi" }, { key: "school", label: "Maktab / guruh" },
  { key: "quote", label: "Fikr (UZ)", type: "textarea" },
  { key: "quote_ru", label: "Отзыв (RU)", type: "textarea" },
  { key: "quote_en", label: "Review (EN)", type: "textarea" },
  { key: "avatar", label: "Avatar (ixtiyoriy)", type: "image" },
  { key: "sort_order", label: "Tartib", type: "number" },
  { key: "is_demo", label: "Namuna (demo) sharh", type: "boolean" }
];

export default function AdminTestimonials() {
  const { t } = useLanguage();
  return (
    <AdminCrudPage
      entity="Testimonial" publicKey="testimonials" title={t("admin.testimonials")} fields={FIELDS}
      getTitle={(r) => `${r.customer_name}${r.is_demo ? " (demo)" : ""}`} getSubtitle={(r) => r.quote}
    />
  );
}