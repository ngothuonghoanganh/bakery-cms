import type { Locale } from '@/i18n/config';

const PRICE_CURRENCY = 'VND';

export const formatPrice = (price: number, locale: Locale): string => {
  const numberLocale = locale === 'vi' ? 'vi-VN' : 'en-US';

  return new Intl.NumberFormat(numberLocale, {
    style: 'currency',
    currency: PRICE_CURRENCY,
    maximumFractionDigits: 0,
  }).format(price);
};
