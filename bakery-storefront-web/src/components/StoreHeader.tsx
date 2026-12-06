'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/types';
import { toTelHref } from '@/lib/product-display';
import { LanguageSwitcher } from './LanguageSwitcher';

type StoreHeaderProps = {
  locale: Locale;
  dictionary: Dictionary;
  storeName?: string;
  tagline?: string;
  logoUrl?: string | null;
  phone?: string;
  hours?: string;
};

export const StoreHeader = ({
  locale,
  dictionary,
  storeName,
  tagline,
  logoUrl,
  phone,
  hours,
}: StoreHeaderProps) => {
  const pathname = usePathname();
  const resolvedStoreName = storeName || dictionary.siteName;
  const resolvedTagline = tagline || dictionary.tagline;
  const resolvedPhone = phone || dictionary.footer.phone;
  const resolvedHours = hours || dictionary.footer.hours;
  const menuHref = `/${locale}/products`;
  const isMenu = pathname.startsWith(menuHref);

  return (
    <div className="store-chrome">
      {resolvedHours && (
        <p className="store-topbar">
          <strong>{dictionary.home.openToday}</strong> {resolvedHours}
        </p>
      )}

      <header className="store-header">
        <Link href={`/${locale}`} className="brand-link">
          {logoUrl ? (
            <img src={logoUrl} alt="" className="brand-logo" />
          ) : null}
          <span className="brand-text">
            <strong>{resolvedStoreName}</strong>
            <small>{resolvedTagline}</small>
          </span>
        </Link>

        <nav className="main-nav" aria-label={dictionary.nav.menu}>
          <Link href={menuHref} aria-current={isMenu ? 'page' : undefined}>
            {dictionary.nav.menu}
          </Link>
          <Link href={`/${locale}#story`}>{dictionary.nav.story}</Link>
          <Link href={`/${locale}#contact`}>{dictionary.nav.contact}</Link>
        </nav>

        <div className="store-header-actions">
          <LanguageSwitcher currentLocale={locale} />
          {resolvedPhone && (
            <a href={toTelHref(resolvedPhone)} className="btn-accent">
              {dictionary.home.callToOrder}
            </a>
          )}
        </div>
      </header>
    </div>
  );
};
