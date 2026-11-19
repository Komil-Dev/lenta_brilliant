import React from "react";
import Reveal from "./Reveal";

export default function SectionHeading({ eyebrow, title, subtitle, align = "left", action }) {
  const center = align === "center";
  return (
    <Reveal className={`mb-12 flex flex-col gap-6 md:mb-16 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className={center ? "max-w-3xl" : "max-w-2xl"}>
        {eyebrow && (
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            <span className="mr-3 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />{eyebrow}
          </p>
        )}
        <h2 className="text-4xl font-semibold leading-[1.04] tracking-tighter md:text-6xl">{title}</h2>
        {subtitle && <p className="mt-5 text-base leading-7 text-muted-foreground md:text-lg">{subtitle}</p>}
      </div>
      {action}
    </Reveal>
  );
}
