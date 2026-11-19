import React from "react";

export default function ColorSwatches({ colors = [], value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {colors.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          aria-label={c}
          aria-pressed={value === c}
          title={c}
          className={`h-10 w-10 rounded-full p-1 ring-1 transition ${value === c ? "ring-2 ring-gold" : "ring-border hover:ring-foreground/40"}`}
        >
          <span className="block h-full w-full rounded-full border border-black/10" style={{ backgroundColor: c }} />
        </button>
      ))}
    </div>
  );
}