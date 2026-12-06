import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/dictionaries/types';
import { formatPrice } from '@/lib/format';
import { getAvailability, isMadeToOrder } from '@/lib/product-display';
import type { ApiProduct } from '@/lib/types';

type TodayBoardProps = {
  locale: Locale;
  dictionary: Dictionary;
  products: ApiProduct[];
};

const BoardColumn = ({
  heading,
  products,
  locale,
  dictionary,
}: {
  heading: string;
  products: ApiProduct[];
  locale: Locale;
  dictionary: Dictionary;
}) => (
  <div className="today-column">
    <h3>{heading}</h3>
    <ul>
      {products.map((product) => {
        const availability = getAvailability(product, dictionary);
        return (
          <li key={product.id} className="today-line">
            <span className="today-name">{product.name}</span>
            <span className="today-leader" aria-hidden="true" />
            <span className="today-price">{formatPrice(product.price, locale)}</span>
            <span className={`today-status availability-${availability.tone}`}>{availability.label}</span>
          </li>
        );
      })}
    </ul>
  </div>
);

/** A printed-menu style list: what is at the counter today and what needs ordering ahead. */
export const TodayBoard = ({ locale, dictionary, products }: TodayBoardProps) => {
  if (products.length === 0) {
    return null;
  }

  const readyToSell = products.filter((product) => !isMadeToOrder(product));
  const madeToOrder = products.filter(isMadeToOrder);

  return (
    <section className="today-board" id="today" aria-labelledby="today-title">
      <header className="section-heading">
        <div>
          <h2 id="today-title">{dictionary.home.todayTitle}</h2>
          <p>{dictionary.home.todayNote}</p>
        </div>
      </header>
      <div className="today-columns">
        {readyToSell.length > 0 && (
          <BoardColumn
            heading={dictionary.home.breadsHeading}
            products={readyToSell}
            locale={locale}
            dictionary={dictionary}
          />
        )}
        {madeToOrder.length > 0 && (
          <BoardColumn
            heading={dictionary.home.sweetsHeading}
            products={madeToOrder}
            locale={locale}
            dictionary={dictionary}
          />
        )}
      </div>
    </section>
  );
};
