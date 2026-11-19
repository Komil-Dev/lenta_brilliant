import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, PenLine, Users } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useProducts } from "@/hooks/useSiteData";
import Reveal from "@/components/shared/Reveal";

export default function AboutTeaser() {
  const { t } = useLanguage();
  const { data: products = [] } = useProducts();
  const stats = [
    [`${products.length || 20}+`, t("aboutTeaser.s1")],
    ["10+", t("aboutTeaser.s2")],
    ["100%", t("aboutTeaser.s3")],
    ["24/7", t("aboutTeaser.s4")]
  ];
  const cards = [[Sparkles, "c1"], [PenLine, "c2"], [Users, "c3"]];

  return (
    <section className="section">
      <div className="container-lb grid gap-14 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground"><span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />{t("aboutTeaser.eyebrow")}</p>
          <h2 className="mt-5 text-4xl font-semibold leading-[1.04] tracking-tighter md:text-6xl">{t("aboutTeaser.title")}</h2>
          <p className="mt-5 text-muted-foreground">{t("aboutTeaser.text")}</p>
          <Link to="/about" className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-[6px] decoration-foreground/40 transition hover:decoration-foreground">
            {t("aboutTeaser.more")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <div className="mt-12 grid grid-cols-2 gap-y-8 border-t border-border pt-8">
            {stats.map(([n, l]) => (
              <div key={l}><p className="text-5xl font-semibold tracking-tighter">{n}</p><p className="mt-1 text-xs text-muted-foreground">{l}</p></div>
            ))}
          </div>
        </Reveal>
        <div className="grid gap-4 lg:col-span-6 lg:col-start-7">
          {cards.map(([Icon, k], i) => (
            <Reveal key={k} delay={i * 0.1} className="flex gap-5 rounded-[28px] bg-muted/50 p-6 ring-1 ring-border transition duration-500 hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(0,0,0,0.4)] md:p-8">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background"><Icon className="h-5 w-5" /></span>
              <div><h3 className="text-lg font-semibold">{t(`aboutTeaser.${k}t`)}</h3><p className="mt-1.5 text-sm text-muted-foreground">{t(`aboutTeaser.${k}d`)}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}