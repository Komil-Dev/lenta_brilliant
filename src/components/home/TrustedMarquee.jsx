import React from "react";
import { GraduationCap, School, Landmark, BookOpen } from "lucide-react";
import { useInstitutions } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";

const ICONS = { school: School, lyceum: BookOpen, university: Landmark, college: GraduationCap };

const FALLBACK = [
  { id: "school-12", label: "12-maktab", type: "school" },
  { id: "school-21", label: "21-maktab", type: "school" },
  { id: "lyceum-1", label: "1-son akademik litsey", type: "lyceum" },
  { id: "school-45", label: "45-maktab", type: "school" },
  { id: "lyceum-2", label: "2-son litsey", type: "lyceum" },
  { id: "school-67", label: "67-maktab", type: "school" },
  { id: "university-1", label: "Universitet", type: "university" },
  { id: "school-89", label: "89-maktab", type: "school" },
];

export default function TrustedMarquee() {
  const { data: items = [] } = useInstitutions();
  const { t } = useLanguage();
  const source = items.length ? items.map(item => ({ ...item, label: item.name || item.label })) : FALLBACK;
  const loop = [...source, ...source, ...source];

  return (
    <section className="trusted-section border-y border-border bg-background py-12 md:py-14">
      <div className="mb-8 px-5 text-center sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("trusted.title")}</p>
      </div>
      <div className="trusted-marquee marquee-wrap w-full overflow-hidden">
        <div className="trusted-track animate-marquee flex w-max items-stretch gap-4 px-4">
          {loop.map((item, i) => {
            const Icon = ICONS[item.type] || School;
            return (
              <div key={`${item.id}-${i}`} className="trusted-item flex items-center justify-center gap-3 rounded-full border border-border bg-background px-5 py-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"><Icon className="h-4 w-4" /></span>
                <div className="leading-tight">
                  <p className="whitespace-nowrap text-sm font-semibold">{item.label}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{t(`trusted.${item.type || "school"}`)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
