import { createContext } from "react";
import type { Locale, Translations } from "./locales";

export interface I18nContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Translations;
}

export const I18nContext = createContext<I18nContextValue | null>(null);
