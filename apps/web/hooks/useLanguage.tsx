"use client";

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  createContext,
  useContext,
  ReactNode,
} from "react";
import {
  LanguageCode,
  SUPPORTED_LANGUAGES,
  getTranslation,
  LanguageOption,
} from "@/lib/i18n";

const STORAGE_KEY = "harvestnet_language";
const TRANSLATION_CACHE_KEY = "harvestnet_trans_cache";

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, variables?: Record<string, string | number>) => string;
  translateDynamic: (text: string, targetLang?: LanguageCode) => Promise<string>;
  formatNumber: (n: number, options?: Intl.NumberFormatOptions) => string;
  formatDate: (date: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  formatArea: (acres: number) => string;
  formatTemperature: (celsius: number) => string;
  supportedLanguages: LanguageOption[];
  currentLanguageOption: LanguageOption;
}

const memoryTranslationCache: Record<string, string> = {};

function getCachedTranslation(text: string, targetLang: LanguageCode): string | null {
  const cacheKey = `${targetLang}::${text.trim()}`;
  if (memoryTranslationCache[cacheKey]) return memoryTranslationCache[cacheKey];

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(TRANSLATION_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[cacheKey]) {
          memoryTranslationCache[cacheKey] = parsed[cacheKey];
          return parsed[cacheKey];
        }
      }
    } catch (e) {}
  }
  return null;
}

function setCachedTranslation(text: string, targetLang: LanguageCode, translated: string) {
  const cacheKey = `${targetLang}::${text.trim()}`;
  memoryTranslationCache[cacheKey] = translated;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(TRANSLATION_CACHE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      parsed[cacheKey] = translated;
      localStorage.setItem(TRANSLATION_CACHE_KEY, JSON.stringify(parsed));
    } catch (e) {}
  }
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key, variables) => getTranslation(key, "en", variables),
  translateDynamic: async (text) => text,
  formatNumber: (n) => String(n),
  formatDate: (d) => new Date(d).toLocaleDateString(),
  formatArea: (a) => `${a} acres`,
  formatTemperature: (c) => `${c}°C`,
  supportedLanguages: SUPPORTED_LANGUAGES,
  currentLanguageOption: SUPPORTED_LANGUAGES[0],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  // Client-side hydration from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        setLanguageState(saved);
      }
    } catch (e) {
      console.warn("[useLanguage] LocalStorage read failed:", e);
    }
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      console.warn("[useLanguage] LocalStorage write failed:", e);
    }
  }, []);

  const currentLanguageOption = useMemo(() => {
    return (
      SUPPORTED_LANGUAGES.find((l) => l.code === language) ||
      SUPPORTED_LANGUAGES[0]
    );
  }, [language]);

  const t = useCallback(
    (key: string, variables?: Record<string, string | number>) => {
      return getTranslation(key, language, variables);
    },
    [language]
  );

  const translateDynamic = useCallback(
    async (text: string, targetLang?: LanguageCode): Promise<string> => {
      const target = targetLang || language;
      if (!text || target === "en") return text;

      // 1. Check local cache
      const cached = getCachedTranslation(text, target);
      if (cached) return cached;

      // 2. Perform translation via Google Translate client endpoint
      try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(
          text
        )}`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.[0])) {
            const translated = data[0].map((item: any) => item[0]).join("");
            if (translated) {
              setCachedTranslation(text, target, translated);
              return translated;
            }
          }
        }
      } catch (err) {
        console.warn("[translateDynamic] Translation API fallback:", err);
      }

      return text;
    },
    [language]
  );

  const formatNumber = useCallback(
    (n: number, options?: Intl.NumberFormatOptions): string => {
      try {
        return new Intl.NumberFormat(currentLanguageOption.locale, options).format(n);
      } catch (e) {
        return String(n);
      }
    },
    [currentLanguageOption]
  );

  const formatDate = useCallback(
    (date: Date | number | string, options?: Intl.DateTimeFormatOptions): string => {
      try {
        const d = new Date(date);
        return new Intl.DateTimeFormat(currentLanguageOption.locale, options).format(d);
      } catch (e) {
        return new Date(date).toLocaleDateString();
      }
    },
    [currentLanguageOption]
  );

  const formatArea = useCallback(
    (acres: number): string => {
      const numStr = formatNumber(acres, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
      const unit = t("map_acres");
      return `${numStr} ${unit}`;
    },
    [formatNumber, t]
  );

  const formatTemperature = useCallback(
    (celsius: number): string => {
      const numStr = formatNumber(Math.round(celsius));
      return `${numStr}°C`;
    },
    [formatNumber]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        translateDynamic,
        formatNumber,
        formatDate,
        formatArea,
        formatTemperature,
        supportedLanguages: SUPPORTED_LANGUAGES,
        currentLanguageOption,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
