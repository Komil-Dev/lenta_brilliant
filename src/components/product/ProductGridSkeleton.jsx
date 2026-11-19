import React from "react";

export default function ProductGridSkeleton({ count = 8, className = "grid-cols-2 lg:grid-cols-4" }) {
  return (
    <div className={`grid gap-x-4 gap-y-10 md:gap-x-6 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-[28px] bg-muted" />
          <div className="mt-4 h-3 w-1/3 rounded bg-muted" />
          <div className="mt-2 h-4 w-2/3 rounded bg-muted" />
          <div className="mt-3 h-5 w-1/3 rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}