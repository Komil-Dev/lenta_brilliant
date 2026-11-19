import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import useSite from "@/hooks/useSite";
import Reveal from "@/components/shared/Reveal";

export default function ContactCTA() {
  const { t } = useLanguage();
  const site = useSite();
  return (
    <section className="pb-20 md:pb-28">
      <div className="container-lb">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-foreground px-6 py-16 text-center text-background md:px-16 md:py-24">
          <h2 className="relative mx-auto max-w-3xl text-4xl font-semibold leading-[1.04] tracking-tighter md:text-6xl">{t("cta.title")}</h2>
          <p className="relative mx-auto mt-6 max-w-md text-background/70">{t("cta.text")}</p>
          <div className="relative mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/contact" className="group inline-flex items-center justify-center gap-2 rounded-full bg-background px-7 py-4 text-sm font-semibold text-foreground transition hover:opacity-90">
              {t("cta.button")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="inline-flex items-center justify-center gap-2 rounded-full border border-background/25 px-7 py-4 text-sm font-semibold transition hover:border-background/60">
              <Phone className="h-4 w-4" /> {site.phone}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
