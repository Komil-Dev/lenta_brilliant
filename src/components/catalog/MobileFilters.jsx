import React, { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from "@/lib/LanguageContext";
import CatalogFilters from "./CatalogFilters";

export default function MobileFilters({ count, ...props }) {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> {t("catalog.filters")}
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-3xl border-border bg-background p-6">
        <SheetTitle className="mb-6 text-lg font-semibold">{t("catalog.filters")}</SheetTitle>
        <CatalogFilters {...props} />
        <button onClick={() => setOpen(false)} className="mt-8 h-12 w-full rounded-xl bg-foreground text-sm font-semibold text-background">
          {t("catalog.apply")} ({count})
        </button>
      </SheetContent>
    </Sheet>
  );
}