import React from "react";
import { Search } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export const SORTS = ["new", "low", "high"];
const SORT_LABEL = { new: "catalog.sortNew", low: "catalog.sortLow", high: "catalog.sortHigh" };

export default function CatalogFilters({ categories, search, setSearch, category, setCategory, sort, setSort }) {
  const { t, loc } = useLanguage();
  const options = [{ slug: "all", label: t("common.all") }, ...categories.map((c) => ({ slug: c.slug, label: loc(c, "name") }))];

  return (
    <div className="space-y-8">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("catalog.search")} className="field pl-11" aria-label={t("catalog.search")} />
      </div>
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("catalog.category")}</p>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
          {options.map((o) => (
            <button
              key={o.slug}
              onClick={() => setCategory(o.slug)}
              className={`rounded-full px-4 py-2 text-left text-sm transition lg:rounded-full ${category === o.slug ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:text-foreground lg:border-transparent lg:hover:bg-muted"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("catalog.sort")}</p>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="field cursor-pointer" aria-label={t("catalog.sort")}>
          {SORTS.map((s) => <option key={s} value={s}>{t(SORT_LABEL[s])}</option>)}
        </select>
      </div>
    </div>
  );
}