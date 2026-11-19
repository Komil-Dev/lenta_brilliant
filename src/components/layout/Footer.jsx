import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Send, Phone, Mail } from "lucide-react";
import { NAV_ITEMS } from "@/config/site";
import { useLanguage } from "@/lib/LanguageContext";
import useSite from "@/hooks/useSite";
import Logo from "./Logo";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";

export default function Footer() {
  const { t, loc } = useLanguage();
  const site = useSite();
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="container-lb grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">{loc(site, "footer_text")}</p>
          <div className="mt-6 flex gap-2">
            <a href={site.instagram_url} target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition hover:border-foreground"><Instagram className="h-4 w-4" /></a>
            <a href={site.telegram_url} target="_blank" rel="noreferrer" aria-label="Telegram" className="flex h-10 w-10 items-center justify-center rounded-full border border-border transition hover:border-foreground"><Send className="h-4 w-4" /></a>
          </div>
        </div>
        <div className="md:col-span-2">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("footer.navigation")}</p>
          <ul className="space-y-2.5 text-sm">
            {NAV_ITEMS.map((i) => <li key={i.key}><Link to={i.to} className="text-muted-foreground transition hover:text-foreground">{t(`nav.${i.key}`)}</Link></li>)}
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("footer.contact")}</p>
          <ul className="space-y-2.5 text-sm">
            <li><a href={`tel:${site.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"><Phone className="h-3.5 w-3.5" />{site.phone}</a></li>
            <li><a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 break-all text-muted-foreground hover:text-foreground"><Mail className="h-3.5 w-3.5 shrink-0" />{site.email}</a></li>
          </ul>
        </div>
        <div className="md:col-span-3">
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">{t("footer.settings")}</p>
          <div className="flex flex-wrap items-center gap-2"><LanguageSwitcher /><ThemeToggle withLabel /></div>
        </div>
      </div>
      <div aria-hidden className="container-lb select-none overflow-hidden pb-2 text-[17vw] font-semibold leading-[0.85] tracking-tighter text-foreground/[0.05] md:text-[13rem]">Lenta Brilliant</div>
      <div className="border-t border-border">
        <p className="container-lb py-5 text-xs text-muted-foreground">© {new Date().getFullYear()} {site.site_name}. {t("footer.rights")}</p>
      </div>
    </footer>
  );
}