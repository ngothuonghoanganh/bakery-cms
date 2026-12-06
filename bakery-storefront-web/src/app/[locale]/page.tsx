import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductGrid } from '@/components/ProductGrid';
import { TodayBoard } from '@/components/TodayBoard';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { fetchProducts } from '@/lib/api';
import { buildMetadata } from '@/lib/metadata';
import { getResolvedStorefrontContent } from '@/lib/storefront-content';
import { toTelHref } from '@/lib/product-display';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const dictionary = getDictionary(locale);
  const storefrontContent = await getResolvedStorefrontContent({
    locale,
    dictionary,
  });

  return buildMetadata({
    locale,
    title: storefrontContent.storeName,
    description: storefrontContent.tagline || dictionary.seo.homeDescription,
    pathname: `/${locale}`,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const [products, storefrontContent] = await Promise.all([
    fetchProducts(100),
    getResolvedStorefrontContent({ locale, dictionary }),
  ]);
  const highlights = [
    storefrontContent.highlightHandcrafted,
    storefrontContent.highlightSeasonal,
    storefrontContent.highlightFastDelivery,
  ].filter(Boolean);
  const phone = storefrontContent.footerPhone || dictionary.footer.phone;
  const heroImage = storefrontContent.heroBackgroundImageUrl;

  return (
    <>
      <section className={`hero-section${heroImage ? ' has-hero-art' : ''}`}>
        <div className="hero-copy">
          {storefrontContent.heroEyebrow && <span className="hero-eyebrow">{storefrontContent.heroEyebrow}</span>}
          <h1>{storefrontContent.heroTitle}</h1>
          <p>{storefrontContent.heroDescription}</p>
          <div className="hero-actions">
            <Link href={`/${locale}/products`} className="btn-primary">
              {storefrontContent.heroPrimaryCta}
            </Link>
            {phone && (
              <a href={toTelHref(phone)} className="btn-outline">
                {dictionary.home.callToOrder}
              </a>
            )}
          </div>
        </div>
        {heroImage && (
          <div className="hero-art">
            <img src={heroImage} alt="" className="hero-image" />
          </div>
        )}
      </section>

      {highlights.length > 0 && (
        <ul className="trust-row" aria-label={dictionary.home.howToGetIt}>
          {highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}

      <TodayBoard locale={locale} dictionary={dictionary} products={products} />

      <ProductGrid
        locale={locale}
        dictionary={dictionary}
        products={products.slice(0, 8)}
        title={storefrontContent.productsSectionTitle}
        description={storefrontContent.productsSectionDescription}
        showMenuLink
        variant="featured"
      />

      <section className="promo-section">
        <div className="promo-inner">
          <div className="promo-copy">
            <h2>{storefrontContent.promoTitle}</h2>
            <p>{storefrontContent.promoDescription}</p>
          </div>
          <ol className="promo-steps">
            {dictionary.home.cakeSteps.map((step, index) => (
              <li key={step}>
                <span aria-hidden="true">{index + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
          <a href={storefrontContent.promoCtaHref || '#contact'} className="btn-primary">
            {storefrontContent.promoCta}
          </a>
        </div>
      </section>

      <section className="story-section" id="story" aria-labelledby="story-title">
        <h2 id="story-title">{storefrontContent.storySectionTitle}</h2>
        <div className="story-body">
          {storefrontContent.storyHeading && <p className="story-lead">{storefrontContent.storyHeading}</p>}
          <p>{storefrontContent.storyBody}</p>
        </div>
      </section>
    </>
  );
}
