import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import uz from "@/lib/i18n/uz";
import ru from "@/lib/i18n/ru";
import en from "@/lib/i18n/en";

const dictionaries = { uz, ru, en };
export const LANGUAGES = ["uz", "ru", "en"];
const LanguageContext = createContext(null);

const lookup = (dict, key) => key.split(".").reduce((o, k) => (o == null ? o : o[k]), dict);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("lb-lang") || "uz");

  useEffect(() => {
    localStorage.setItem("lb-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => {
    const t = (key) => lookup(dictionaries[lang], key) ?? lookup(uz, key) ?? key;
    // Localized record field: name -> name_ru / name_en, falls back to Uzbek
    const loc = (obj, field) => {
      if (!obj) return "";
      if (lang === "uz") return obj[field] || "";
      return obj[`${field}_${lang}`] || obj[field] || "";
    };
    return { lang, setLang, t, loc };
  }, [lang]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);