import React from "react";
import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ value, onChange, size = "md" }) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-12";
  return (
    <div className={`inline-flex ${h} items-center rounded-full border border-border`}>
      <button onClick={() => onChange(Math.max(1, value - 1))} className={`flex ${h} ${w} items-center justify-center text-muted-foreground hover:text-foreground`} aria-label="-">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button onClick={() => onChange(value + 1)} className={`flex ${h} ${w} items-center justify-center text-muted-foreground hover:text-foreground`} aria-label="+">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}