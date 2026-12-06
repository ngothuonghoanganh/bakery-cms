import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductGrid } from '@/components/ProductGrid';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { fetchProducts } from '@/lib/api';
import { buildMetadata } from '@/lib/metadata';
import { getResolvedStorefrontContent } from '@/lib/storefront-content';
import { getCategories } from '@/lib/product-display';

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
    title: `${storefrontContent.productsSectionTitle} | ${storefrontContent.storeName}`,
    description: storefrontContent.productsSectionDescription,
    pathname: `/${locale}/products`,
  });
}

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const { locale } = await params;
  const { category } = await searchParams;

  if (!isLocale(locale)) {
    notFound();
  }

  const dictionary = getDictionary(locale);
  const [products, storefrontContent] = await Promise.all([
    fetchProducts(100),
    getResolvedStorefrontContent({ locale, dictionary }),
  ]);
  const categories = getCategories(products);
  const requested = (Array.isArray(category) ? category[0] : category)?.trim().toLowerCase();
  const activeCategory = categories.find((item) => item.toLowerCase() === requested) ?? null;
  const visibleProducts = activeCategory
    ? products.filter((product) => product.category?.trim().toLowerCase() === activeCategory.toLowerCase())
    : products;
  const menuPath = `/${locale}/products`;

  return (
    <section className="menu-page">
      <header className="menu-header">
        <h1>{storefrontContent.productsSectionTitle}</h1>
        <p>{storefrontContent.productsSectionDescription}</p>
      </header>

      {categories.length > 1 && (
        <nav className="category-filter" aria-label={dictionary.home.filterLabel}>
          <Link href={menuPath} className="category-chip" aria-current={activeCategory ? undefined : 'page'}>
            {dictionary.home.allCategories}
          </Link>
          {categories.map((item) => (
            <Link
              key={item}
              href={`${menuPath}?category=${encodeURIComponent(item)}`}
              className="category-chip"
              aria-current={item === activeCategory ? 'page' : undefined}
            >
              {item}
            </Link>
          ))}
        </nav>
      )}

      <ProductGrid locale={locale} dictionary={dictionary} products={visibleProducts} variant="catalog" />
    </section>
  );
}
