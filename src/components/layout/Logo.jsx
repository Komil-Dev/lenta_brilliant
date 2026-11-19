import React from "react";
import { Link } from "react-router-dom";

export default function Logo({ className = "" }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="Lenta Brilliant">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-foreground text-background transition-transform duration-500 group-hover:rotate-[8deg]">
        <span className="text-sm font-bold">L</span>
        <span className="absolute -bottom-1 left-1/2 h-2 w-3 -translate-x-1/2 rounded-sm bg-gold" />
      </span>
      <span className="text-[15px] font-semibold tracking-tight">
        Lenta <span className="text-gold">Brilliant</span>
      </span>
    </Link>
  );
}