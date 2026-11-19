import React from "react";
import { useCategories } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import { formatPrice } from "@/lib/format";
import AdminCrudPage from "@/components/admin/AdminCrudPage";

const toForm = (row) => ({
  ...row,
  _colors: (row.colors || []).map((c) => ({ color: c, image: (row.color_images || []).find((ci) => ci.color === c)?.image || "" }))
});
const fromForm = ({ _colors = [], ...rest }) => ({
  ...rest,
  colors: _colors.map((r) => r.color).filter(Boolean),
  color_images: _colors.filter((r) => r.color && r.image)
});

export default function AdminProducts() {
  const { t, loc } = useLanguage();
  const { data: categories = [] } = useCategories();
  const fields = [
    { key: "name", label: "Nomi (UZ)" }, { key: "product_code", label: "Kod / ID" },
    { key: "name_ru", label: "Название (RU)" }, { key: "name_en", label: "Name (EN)" },
    { key: "description", label: "Tavsif (UZ)", type: "textarea" },
    { key: "description_ru", label: "Описание (RU)", type: "textarea" },
    { key: "description_en", label: "Description (EN)", type: "textarea" },
    { key: "price", label: "Narx (so‘m)", type: "number" },
    { key: "category", label: "Kategoriya", type: "select", options: categories.map((c) => ({ value: c.slug, label: loc(c, "name") })) },
    { key: "image", label: "Asosiy rasm (default)", type: "image" },
    { key: "video", label: "Video havolasi (YouTube yoki .mp4) — ixtiyoriy" },
    { key: "_colors", label: "Ranglar va rangga mos rasmlar", type: "colorImages" },
    { key: "sort_order", label: "Tartib", type: "number" },
    { key: "is_active", label: "Faol", type: "boolean" }
  ];
  return (
    <AdminCrudPage
      entity="Product" publicKey="products" title={t("admin.products")} fields={fields}
      toForm={toForm} fromForm={fromForm} defaults={{ is_active: true, _colors: [], price: 0 }}
      getTitle={(r) => r.name} getImage={(r) => r.image}
      getSubtitle={(r) => `${r.product_code || ""} · ${r.category} · ${formatPrice(r.price, t("common.currency"))}${r.is_active === false ? " · off" : ""}`}
    />
  );
}