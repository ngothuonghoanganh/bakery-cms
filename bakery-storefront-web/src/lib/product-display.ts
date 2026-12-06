import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/types';
import type { ApiProduct } from './types';

export type AvailabilityTone = 'available' | 'soldout' | 'preorder';

export type Availability = {
  label: string;
  tone: AvailabilityTone;
};

export const getPriceSuffix = (saleUnitType: ApiProduct['saleUnitType'], locale: Locale): string => {
  if (saleUnitType === 'weight') {
    return '/100g';
  }

  return locale === 'vi' ? '/cái' : '/piece';
};

export const isMadeToOrder = (product: ApiProduct): boolean => product.businessType === 'made-to-order';

/**
 * What a customer needs to know before visiting: can I get it today, or do I order ahead?
 * Made-to-order items never read as "sold out"; they are always ordered ahead.
 */
export const getAvailability = (product: ApiProduct, dictionary: Dictionary): Availability => {
  if (isMadeToOrder(product)) {
    return { label: dictionary.home.preorder, tone: 'preorder' };
  }

  if (product.status === 'available') {
    return { label: dictionary.home.availableShort, tone: 'available' };
  }

  return { label: dictionary.home.soldOutToday, tone: 'soldout' };
};

/** Categories in first-seen order, without blanks or duplicates (case-insensitive). */
export const getCategories = (products: ApiProduct[]): string[] => {
  const seen = new Map<string, string>();

  for (const product of products) {
    const category = product.category?.trim();
    if (category && !seen.has(category.toLowerCase())) {
      seen.set(category.toLowerCase(), category);
    }
  }

  return [...seen.values()];
};

/** tel: href from a display phone number such as "0900 000 000". */
export const toTelHref = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;

export const toMapsHref = (address: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
