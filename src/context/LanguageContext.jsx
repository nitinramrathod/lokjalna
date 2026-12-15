"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

const LanguageContext = createContext({
  lang: "mr",
  setLang: () => {},
  toggleLang: () => {},
  t: (mr, en) => mr || en,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("mr");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lokjyot_lang");
      if (saved === "en" || saved === "mr") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next) => {
    const valid = next === "en" ? "en" : "mr";
    setLangState(valid);
    try {
      localStorage.setItem("lokjyot_lang", valid);
      document.cookie = `lokjyot_lang=${valid}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = valid;
    } catch {
      // ignore
    }
  };

  const toggleLang = () => setLang(lang === "mr" ? "en" : "mr");
  const t = (mr, en) => (lang === "en" ? en || mr : mr || en);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
