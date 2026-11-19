import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NAV_ITEMS } from "@/config/site";
import { useLanguage } from "@/lib/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button aria-label={t("nav.menu")} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border lg:hidden">
          <Menu className="h-4 w-4" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-[86%] max-w-sm flex-col border-border bg-background p-8">
        <SheetTitle className="text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("nav.menu")}</SheetTitle>
        <nav className="mt-10 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `border-b border-border py-4 text-3xl font-semibold tracking-tighter transition-colors ${isActive ? "text-foreground" : "text-muted-foreground"}`}
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
          <NavLink to="/wishlist" onClick={() => setOpen(false)} className={({ isActive }) => `border-b border-border py-4 text-3xl font-semibold tracking-tighter transition-colors ${isActive ? "text-foreground" : "text-muted-foreground"}`}>{t("nav.wishlist")}</NavLink>
        </nav>
        <div className="mt-auto flex items-center justify-between gap-3 pt-8">
          <LanguageSwitcher />
          <ThemeToggle withLabel />
        </div>
      </SheetContent>
    </Sheet>
  );
}