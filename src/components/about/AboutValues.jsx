import React from "react";
import { Gem, Heart, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import Reveal from "@/components/shared/Reveal";

const VALUES = [[Gem, "v1"], [Heart, "v2"], [ShieldCheck, "v3"]];

export default function AboutValues() {
  const { t } = useLanguage();
  return (
    <section className="section bg-muted/40">
      <div className="container-lb">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">03</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tighter md:text-6xl">{t("about.valuesT")}</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5">
          {VALUES.map(([Icon, k], i) => (
            <Reveal key={k} delay={i * 0.1} className="rounded-[28px] bg-background p-8 shadow-sm ring-1 ring-border transition duration-500 hover:-translate-y-1">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-8 text-xl font-semibold">{t(`about.${k}`)}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{t(`about.${k}d`)}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}