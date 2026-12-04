import type { Locale, Localized } from '@/config/site';
import bn from '@/content/i18n/bn.json';
import en from '@/content/i18n/en.json';

export type { Locale };
export type Dictionary = typeof en;

// bn.json must have exactly the same keys as en.json (checked by TypeScript).
const bnDict: Dictionary = bn;
const dictionaries: Record<Locale, Dictionary> = { en, bn: bnDict };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Fills "{name}" placeholders. */
export function fill(template: string, vars: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/** Picks the right language from a {en, bn?} value, falling back to English. */
export function loc(value: Localized | undefined, locale: Locale): string {
  if (!value) return '';
  return (locale === 'bn' && value.bn) || value.en;
}

const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export function formatNumber(n: number, locale: Locale): string {
  const s = String(n);
  return locale === 'bn' ? s.replace(/\d/g, (d) => bnDigits[Number(d)] ?? d) : s;
}

/** Looks up a dotted key like "nav.home". */
export function lookup(dict: Dictionary, key: string): string {
  const value = key.split('.').reduce<unknown>((acc, part) => (acc as Record<string, unknown> | undefined)?.[part], dict);
  return typeof value === 'string' ? value : key;
}
