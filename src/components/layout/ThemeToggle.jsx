import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/ThemeContext";
import { useLanguage } from "@/lib/LanguageContext";

export default function ThemeToggle({ withLabel = false }) {
  const { theme, toggle } = useTheme();
  const { t } = useLanguage();
  const Icon = theme === "dark" ? Sun : Moon;
  return (
    <button
      onClick={toggle}
      aria-label={t("theme.toggle")}
      className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border px-3 text-sm text-foreground transition hover:border-gold hover:text-gold"
    >
      <Icon className="h-4 w-4" />
      {withLabel && <span>{theme === "dark" ? t("theme.light") : t("theme.dark")}</span>}
    </button>
  );
}