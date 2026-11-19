import React, { useState } from "react";
import { Image } from "@/components/ui/image";
import { usePortfolio } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import PageHero from "@/components/shared/PageHero";
import Reveal from "@/components/shared/Reveal";
import Lightbox from "@/components/portfolio/Lightbox";

export default function Portfolio() {
  const { t, loc } = useLanguage();
  const { data = [], isLoading } = usePortfolio();
  const [active, setActive] = useState(null);

  return (
    <>
      <PageHero title={t("portfolio.title")} subtitle={t("portfolio.subtitle")} />
      <section className="container-lb py-12 md:py-16">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-[28px] bg-muted" />)}
          </div>
        ) : data.length === 0 ? (
          <p className="py-20 text-center text-muted-foreground">{t("portfolio.empty")}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
            {data.map((item, i) => (
              <Reveal key={item.id} delay={(i % 4) * 0.06}>
                <button onClick={() => setActive(item)} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-muted text-left">
                  <Image src={item.image} alt={loc(item, "title")} loading="lazy" className="h-full w-full object-cover transition-transform [transition-duration:900ms] group-hover:scale-105" />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <div>
                      <p className="text-sm font-semibold text-[#F7F3EA]">{loc(item, "title")}</p>
                      <p className="text-[11px] text-[#F7F3EA]/70">{item.year}</p>
                    </div>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
      </section>
      <Lightbox item={active} onClose={() => setActive(null)} />
    </>
  );
}