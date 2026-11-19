import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/lib/LanguageContext";
import SectionHeading from "@/components/shared/SectionHeading";

const STEPS = [1, 2, 3, 4, 5];
const XS = [100, 300, 500, 700, 900];     // stop positions along the 1000-wide route
const YS = [24, 84, 24, 84, 24];          // alternating up/down so the route looks like a path
const H = 108;
const route = XS.map((x, i) => (i === 0 ? `M${x} ${YS[0]}` : `C${XS[i - 1] + 110} ${YS[i - 1]} ${x - 110} ${YS[i]} ${x} ${YS[i]}`)).join(" ");

export default function HowItWorks() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();

  return (
    <section className="section bg-muted/40">
      <div className="container-lb">
        <SectionHeading eyebrow={t("how.eyebrow")} title={t("how.title")} subtitle={t("how.subtitle")} align="center" />

        {/* Desktop: a route "map" with five stops */}
        <div className="hidden md:block">
          <div className="relative mx-auto h-[108px] w-full">
            <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <path d={route} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-foreground/15 [stroke-dasharray:3_7]" />
              <motion.path d={route} fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" className="stroke-foreground" initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 2.4, ease: "easeInOut" }} />
            </svg>
            {STEPS.map((n, i) => (
              <motion.span key={n} className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background text-sm font-semibold tabular-nums shadow-[0_10px_24px_-12px_rgba(0,0,0,0.45)] ring-1 ring-border"
                style={{ left: `${XS[i] / 10}%`, top: `${(YS[i] / H) * 100}%` }}
                initial={reduce ? false : { scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, margin: "-80px" }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.3 + i * 0.45 }}>
                {String(n).padStart(2, "0")}
              </motion.span>
            ))}
          </div>
          <ol className="mt-10 grid grid-cols-5 text-center">
            {STEPS.map((n, i) => (
              <motion.li key={n} className="px-3" initial={reduce ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6, delay: 0.4 + i * 0.3 }}>
                <h3 className="text-base font-semibold tracking-tight">{t(`how.s${n}`)}</h3>
                <p className="mx-auto mt-2 max-w-[190px] text-sm leading-6 text-muted-foreground">{t(`how.d${n}`)}</p>
              </motion.li>
            ))}
          </ol>
        </div>

        {/* Mobile: vertical route */}
        <ol className="relative space-y-10 md:hidden">
          <span className="absolute bottom-6 left-6 top-6 w-px bg-border" aria-hidden />
          {STEPS.map((n, i) => (
            <motion.li key={n} className="relative flex gap-5" initial={reduce ? false : { opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6, delay: i * 0.08 }}>
              <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold tabular-nums ring-1 ring-border">{String(n).padStart(2, "0")}</span>
              <div className="pt-2"><h3 className="text-base font-semibold tracking-tight">{t(`how.s${n}`)}</h3><p className="mt-1.5 text-sm text-muted-foreground">{t(`how.d${n}`)}</p></div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
