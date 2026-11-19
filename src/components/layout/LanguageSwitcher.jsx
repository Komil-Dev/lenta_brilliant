import React from "react";
import { useLanguage, LANGUAGES } from "@/lib/LanguageContext";

export default function LanguageSwitcher({ className = "" }) {
  const { lang, setLang } = useLanguage();
  return (
    <div className={`inline-flex items-center rounded-full border border-border p-0.5 ${className}`} role="group" aria-label="Language">
      {LANGUAGES.map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`h-8 min-w-[36px] rounded-full px-2 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
            lang === l ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}