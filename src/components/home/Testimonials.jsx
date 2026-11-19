import React from "react";
import { useTestimonials } from "@/hooks/useSiteData";
import { useLanguage } from "@/lib/LanguageContext";
import SectionHeading from "@/components/shared/SectionHeading";
import TestimonialCard from "./TestimonialCard";

function Track({ items, reverse = false }) {
  const loop = [...items, ...items, ...items, ...items];
  return (
    <div className="testimonial-marquee w-full overflow-hidden">
      <div className={`testimonial-track ${reverse ? "testimonial-track-reverse" : ""}`}>
        {loop.map((item, i) => (
          <div className="w-[230px] shrink-0 sm:w-[270px] lg:w-[300px]" key={`${item.id}-${i}`}>
            <TestimonialCard item={item} compact />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { data = [] } = useTestimonials();
  const { t } = useLanguage();
  if (!data.length) return null;
  const hasDemo = data.some((d) => d.is_demo);
  const first = data.filter((_, i) => i % 2 === 0);
  const second = data.filter((_, i) => i % 2 !== 0);
  const rowTwo = second.length ? second : data;

  return (
    <section className="section overflow-hidden">
      <div className="container-lb mb-10">
        <SectionHeading eyebrow={t("testimonials.eyebrow")} title={t("testimonials.title")} subtitle={t("testimonials.subtitle")} />
      </div>
      <div className="space-y-4">
        <Track items={first.length ? first : data} />
        <Track items={rowTwo} reverse />
      </div>
      {hasDemo && <div className="container-lb mt-6"><p className="text-xs text-muted-foreground">{t("testimonials.demoNote")}</p></div>}
    </section>
  );
}
