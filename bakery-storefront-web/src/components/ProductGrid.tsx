import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/types';
import { formatPrice } from '@/lib/format';
import { getAvailability, getPriceSuffix } from '@/lib/product-display';
import type { ApiProduct } from '@/lib/types';

type ProductGridProps = {
  locale: Locale;
  dictionary: Dictionary;
  products: ApiProduct[];
  title?: string;
  description?: string;
  showMenuLink?: boolean;
  variant?: 'featured' | 'catalog' | 'related';
  headingLevel?: 'h1' | 'h2';
};

export const ProductGrid = ({
  locale,
  dictionary,
  products,
  title,
  description,
  showMenuLink,
  variant = 'catalog',
  headingLevel = 'h2',
}: ProductGridProps) => {
  const Heading = headingLevel;
  const showDescription = variant !== 'related';

  return (
    <section className={`product-section product-section-${variant}`} id={variant === 'featured' ? 'menu' : undefined}>
      {(title || description || showMenuLink) && (
        <header className="section-heading">
          <div>
            {title && <Heading>{title}</Heading>}
            {description && <p>{description}</p>}
          </div>
          {showMenuLink && (
            <Link href={`/${locale}/products`} className="text-link">
              {dictionary.products.seeAll} →
            </Link>
          )}
        </header>
      )}

      {products.length === 0 ? (
        <p className="empty-state">{dictionary.products.empty}</p>
      ) : (
        <ul className={`product-grid product-grid-${variant}`}>
          {products.map((product) => {
            const availability = getAvailability(product, dictionary);

            return (
              <li key={product.id} className="product-card">
                <Link href={`/${locale}/products/${product.id}`} className="product-card-link">
                  <div className="product-image-wrap">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt="" className="product-image" loading="lazy" />
                    ) : (
                      <div className="product-image product-image-fallback" aria-hidden="true">
                        <span>{product.category || product.name}</span>
                      </div>
                    )}
                  </div>

                  <div className="product-content">
                    <div className="product-titleline">
                      <h3>{product.name}</h3>
                      <strong className="product-price">
                        {formatPrice(product.price, locale)}
                        <small> {getPriceSuffix(product.saleUnitType, locale)}</small>
                      </strong>
                    </div>
                    {showDescription && product.description && (
                      <p className="product-description">{product.description}</p>
                    )}
                    <div className="product-footer">
                      <span className={`availability availability-${availability.tone}`}>
                        {availability.label}
                      </span>
                      <span className="product-more" aria-hidden="true">
                        {dictionary.home.askStore} →
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
