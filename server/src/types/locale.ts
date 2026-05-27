export const supportedLocales = ["ru", "en"] as const;

export type Locale = (typeof supportedLocales)[number];

export function isLocale(value: string): value is Locale {
  return supportedLocales.includes(value as Locale);
}

export function resolveLocale(value: unknown): Locale {
  if (typeof value === "string" && isLocale(value)) {
    return value;
  }

  return "ru";
}
