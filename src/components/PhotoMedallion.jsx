import FloralDecoration from './FloralDecoration.jsx';
import './PhotoMedallion.css';

/**
 * Oval photo medallion.
 * Shows `photo` when provided, otherwise a hand-illustrated floral monogram
 * placeholder — so the layout never breaks and nothing is ever a broken URL.
 *
 * @param {object} props
 * @param {string} [props.photo]     Image URL (see weddingData.photos.couple)
 * @param {string} [props.alt]       Couple names, used for the accessible label
 * @param {string} [props.monogram]  e.g. "A & A"
 * @param {string} [props.className] Extra class names for the root element
 */
export default function PhotoMedallion({ photo = '', alt = '', monogram = 'A & A', className = '' }) {
  const hasPhoto = Boolean(photo);

  return (
    <figure className={['medallion', className].filter(Boolean).join(' ')}>
      <div className="medallion__ring">
        <div
          className="medallion__inner"
          role="img"
          aria-label={
            hasPhoto
              ? `A photograph of ${alt}`
              : `Illustrated floral monogram placeholder for a photograph of ${alt}`
          }
        >
          {hasPhoto ? (
            <img className="medallion__img" src={photo} alt="" loading="lazy" decoding="async" />
          ) : (
            <>
              <span className="medallion__monogram script" aria-hidden="true">
                {monogram}
              </span>
              <FloralDecoration variant="divider" className="medallion__flourish" />
            </>
          )}
        </div>
      </div>
      <span className="medallion__gem medallion__gem--top" aria-hidden="true" />
      <span className="medallion__gem medallion__gem--bottom" aria-hidden="true" />
      {!hasPhoto && (
        <figcaption className="medallion__caption" aria-hidden="true">
          Photo coming soon
        </figcaption>
      )}
    </figure>
  );
}
