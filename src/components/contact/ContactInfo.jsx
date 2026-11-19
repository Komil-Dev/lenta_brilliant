import React from "react";
import { Phone, Mail, Instagram, Send, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import useSite from "@/hooks/useSite";

export default function ContactInfo() {
  const { t } = useLanguage();
  const site = useSite();
  const rows = [
    [Phone, t("contact.phone"), site.phone, `tel:${site.phone.replace(/\s/g, "")}`],
    [Mail, t("contact.email"), site.email, `mailto:${site.email}`],
    [Instagram, t("contact.instagram"), "Instagram", site.instagram_url],
    [Send, t("contact.telegram"), "Telegram", site.telegram_url]
  ];
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {rows.map(([Icon, label, value, href]) => (
        <li key={label}>
          <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex items-center gap-4 rounded-[28px] border border-border p-5 transition hover:border-foreground">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background"><Icon className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-muted-foreground">{label}</span>
              <span className="block break-all text-sm font-semibold">{value}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:text-foreground" />
          </a>
        </li>
      ))}
    </ul>
  );
}