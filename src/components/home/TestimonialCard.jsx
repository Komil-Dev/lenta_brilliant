import React from "react";
import { Quote } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/LanguageContext";

export default function TestimonialCard({ item, compact = false }) {
  const { t, loc } = useLanguage();
  return (
    <figure className={`h-full rounded-[28px] bg-muted/50 ring-1 ring-border ${compact ? "p-6" : "p-8"} transition duration-500 hover:-translate-y-1`}>
      <div className="flex items-start justify-between gap-3">
        <Quote className="h-5 w-5 shrink-0 text-muted-foreground/60" />
        {item.is_demo && <span className="rounded-full border border-border px-2 py-0.5 text-[9px] uppercase tracking-wider text-muted-foreground">{t("common.demo")}</span>}
      </div>
      <blockquote className={`mt-4 ${compact ? "line-clamp-4 text-sm leading-6" : "text-[15px] leading-relaxed"}`}>“{loc(item, "quote")}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        {item.avatar ? <Image src={item.avatar} alt={item.customer_name} className="h-8 w-8 rounded-full object-cover" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">{item.customer_name?.[0]}</span>}
        <div className="min-w-0"><p className="text-xs font-semibold">{item.customer_name}</p><p className="truncate text-[10px] text-muted-foreground">{item.school}</p></div>
      </figcaption>
    </figure>
  );
}
