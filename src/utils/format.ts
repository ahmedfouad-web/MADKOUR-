import type { Language } from '../types';

export function formatCurrency(amount: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return lang === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export function formatNumber(num: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(isoString: string, lang: Language): string {
  const date = new Date(isoString.includes('T') ? isoString : `${isoString}Z`);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}
