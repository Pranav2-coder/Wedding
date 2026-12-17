import { coupleMonogram, coupleNames, weddingData } from '../data/weddingData.js';
import { getWeddingDateInfo } from '../lib/calendar.js';
import './SiteFooter.css';

/**
 * A small, quiet closing note beneath the Save-the-Date.
 */
export default function SiteFooter() {
  const { footer, wedding } = weddingData;
  const dateInfo = getWeddingDateInfo(wedding.isoDate);

  return (
    <footer className="footer grain" data-tour="closing">
      <div className="footer__inner container">
        <p className="footer__monogram script" aria-hidden="true">
          {coupleMonogram}
        </p>
        <p className="footer__names">{coupleNames}</p>
        <p className="footer__meta">
          <span>{dateInfo.dotted}</span>
          <span className="footer__dot" aria-hidden="true" />
          <span>{wedding.cityShort}</span>
        </p>
        <p className="footer__line">{footer.line}</p>
      </div>
    </footer>
  );
}
