import type { Dictionary } from '@/i18n/dictionaries/types';
import { toMapsHref, toTelHref } from '@/lib/product-display';

type StoreFooterProps = {
  dictionary: Dictionary;
  storeName?: string;
  address?: string;
  phone?: string;
  hours?: string;
};

export const StoreFooter = ({
  dictionary,
  storeName,
  address,
  phone,
  hours,
}: StoreFooterProps) => {
  const resolvedStoreName = storeName || dictionary.siteName;
  const resolvedAddress = address || dictionary.footer.address;
  const resolvedPhone = phone || dictionary.footer.phone;
  const resolvedHours = hours || dictionary.footer.hours;

  return (
    <footer className="store-footer" id="contact">
      <div className="store-footer-inner">
        <div className="footer-contact">
          <h2>{dictionary.home.visitTitle}</h2>
          <dl className="footer-facts">
            <dt>{dictionary.home.addressLabel}</dt>
            <dd>{resolvedAddress}</dd>
            <dt>{dictionary.home.phoneLabel}</dt>
            <dd>
              <a href={toTelHref(resolvedPhone)}>{resolvedPhone}</a>
            </dd>
            <dt>{dictionary.home.hoursLabel}</dt>
            <dd>{resolvedHours}</dd>
          </dl>
          <div className="footer-actions">
            <a href={toTelHref(resolvedPhone)} className="btn-accent">
              {dictionary.home.callStore}
            </a>
            <a
              href={toMapsHref(resolvedAddress)}
              className="btn-outline-light"
              target="_blank"
              rel="noopener noreferrer"
            >
              {dictionary.home.directions}
            </a>
          </div>
        </div>
      </div>
      <small className="footer-note">
        © {new Date().getFullYear()} {resolvedStoreName}
      </small>
    </footer>
  );
};
