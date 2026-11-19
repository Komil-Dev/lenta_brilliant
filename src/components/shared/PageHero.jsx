import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function PageHero({ eyebrow = "Lenta Brilliant", title, subtitle, compact = false }) {
  const reduce = useReducedMotion();
  const anim = (d) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] }
  });
  return (
    <section className="relative overflow-hidden">
      <div className={`container-lb relative text-center ${compact ? "pb-10 pt-12 md:pb-14 md:pt-16" : "pb-14 pt-16 md:pb-20 md:pt-24"}`}>
        <motion.p {...anim(0)} className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
          <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />{eyebrow}
        </motion.p>
        <motion.h1 {...anim(0.1)} className={`mx-auto mt-6 max-w-4xl font-semibold leading-[1.02] tracking-tighter ${compact ? "text-4xl md:text-6xl" : "text-5xl md:text-7xl lg:text-[5.5rem]"}`}>{title}</motion.h1>
        {subtitle && <motion.p {...anim(0.2)} className="mx-auto mt-6 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">{subtitle}</motion.p>}
      </div>
    </section>
  );
}
