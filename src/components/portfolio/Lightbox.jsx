import React from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/LanguageContext";

export default function Lightbox({ item, onClose }) {
  const { loc } = useLanguage();
  return (
    <Dialog open={!!item} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[94vw] max-w-4xl gap-0 overflow-hidden rounded-3xl border-border bg-background p-0 sm:rounded-3xl [&>button]:z-10 [&>button]:rounded-full [&>button]:bg-background/85 [&>button]:p-2">
        {item && (
          <>
            <div className="max-h-[72vh] overflow-hidden bg-muted">
              <Image src={item.image} alt={loc(item, "title")} fittingType="fit" className="max-h-[72vh] w-full object-contain" />
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 p-5 md:p-6">
              <DialogTitle className="text-lg font-semibold">{loc(item, "title")}</DialogTitle>
              <p className="text-xs uppercase tracking-[0.2em] text-gold">{[item.category, item.year].filter(Boolean).join(" · ")}</p>
              <DialogDescription className="w-full text-sm text-muted-foreground">{loc(item, "description")}</DialogDescription>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}