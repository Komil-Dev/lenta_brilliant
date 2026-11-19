import React from "react";
import { Check } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import PageHero from "@/components/shared/PageHero";
import Reveal from "@/components/shared/Reveal";
import AboutValues from "@/components/about/AboutValues";
import ContactCTA from "@/components/home/ContactCTA";

export default function About() {
  const { t } = useLanguage();
  const blocks = [["01", "whoT", "whoD"], ["02", "missionT", "missionD"]];
  return (
    <>
      <PageHero title={t("about.title")} subtitle={t("about.subtitle")} />
      <section className="section">
        <div className="container-lb space-y-16 md:space-y-24">
          {blocks.map(([n, title, text]) => (
            <Reveal key={n} className="grid gap-6 border-t border-border pt-10 md:grid-cols-12">
              <p className="text-sm font-semibold tabular-nums text-muted-foreground md:col-span-2">{n}</p>
              <h2 className="text-3xl font-semibold tracking-tighter md:col-span-4 md:text-4xl">{t(`about.${title}`)}</h2>
              <p className="text-lg leading-relaxed text-muted-foreground md:col-span-6">{t(`about.${text}`)}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <AboutValues />
      <section className="section">
        <div className="container-lb grid gap-12 md:grid-cols-2">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">04</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tighter md:text-5xl">{t("about.historyT")}</h2>
            <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{t("about.historyD")}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">05</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tighter md:text-5xl">{t("about.whyT")}</h2>
            <ul className="mt-6 space-y-3">
              {["w1", "w2", "w3", "w4"].map((k) => (
                <li key={k} className="flex items-center gap-3 rounded-full border border-border px-5 py-3.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-4 w-4" /></span>
                  <span className="font-medium">{t(`about.${k}`)}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
      <ContactCTA />
    </>
  );
}