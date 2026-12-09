import { getRelativeLocaleUrl } from "astro:i18n";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

export function localePaths() {
  return locales.map((locale) => ({
    params: { locale: locale === "fr" ? undefined : locale },
    props: { locale },
  }));
}

export function pageUrl(locale: Locale, path = "") {
  return getRelativeLocaleUrl(locale, path).replace(/\/?$/, "/");
}
