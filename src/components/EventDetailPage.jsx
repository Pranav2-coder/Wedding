import { useLayoutEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, ExternalLink, MapPin, Shirt } from 'lucide-react';
import { weddingData } from '../data/weddingData.js';
import { formatEventDate } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import FloralDecoration from './FloralDecoration.jsx';
import './EventDetailPage.css';

/**
 * Standalone event details page (route: #event/<id>).
 * Rendered in place of the invitation when an event route is active.
 */
export default function EventDetailPage({ event, reducedMotion = false }) {
  const pageRef = useRef(null);
  const headingRef = useRef(null);
  const events = weddingData.events || [];
  const otherEvents = events.filter((e) => e.id !== event.id);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    const page = pageRef.current;
    if (!page) return undefined;

    const originalTitle = document.title;
    document.title = `${event.title} — Manish & Eshika | Wedding Events`;

    if (reducedMotion) {
      headingRef.current?.focus({ preventScroll: true });
      return () => {
        document.title = originalTitle;
      };
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(page, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' });
      gsap.fromTo(
        page.querySelectorAll('.event-page__stagger'),
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', delay: 0.08 },
      );
    }, page);

    const frame = window.requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });

    return () => {
      window.cancelAnimationFrame(frame);
      ctx.revert();
      document.title = originalTitle;
    };
  }, [event, reducedMotion]);

  return (
    <article className="event-page grain" ref={pageRef} aria-labelledby="event-page-title">
      <div className="event-page__inner container">
        <a
          className="event-page__back"
          href="#events"
          aria-label="Back to wedding events"
          data-tour="event-location"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to events</span>
        </a>

        <div className="event-page__card grain">
          <div className="event-page__frame" aria-hidden="true" />

          <div className="event-page__media event-page__stagger">
            {event.image ? (
              <img
                src={event.image}
                alt={`${event.title} celebration`}
                className="event-page__img"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            ) : (
              <div className="event-page__img event-page__img--placeholder" />
            )}
            <div className="event-page__media-frame" aria-hidden="true" />
          </div>

          <div className="event-page__content">
            <p className="eyebrow event-page__eyebrow event-page__stagger">Wedding celebration</p>
            <h1
              id="event-page-title"
              className="event-page__title event-page__stagger"
              ref={headingRef}
              tabIndex={-1}
            >
              {event.title}
            </h1>
            <FloralDecoration variant="divider" className="event-page__divider event-page__stagger" />
            <p className="event-page__desc event-page__stagger">{event.description}</p>

            <dl className="event-page__meta">
              <div className="event-page__meta-row event-page__stagger">
                <dt className="event-page__meta-label">
                  <CalendarDays size={16} aria-hidden="true" />
                  <span>Date</span>
                </dt>
                <dd className="event-page__meta-value">{formatEventDate(event.date)}</dd>
              </div>
              <div className="event-page__meta-row event-page__stagger">
                <dt className="event-page__meta-label">
                  <Clock size={16} aria-hidden="true" />
                  <span>Time</span>
                </dt>
                <dd className="event-page__meta-value">{event.time}</dd>
              </div>
              <div className="event-page__meta-row event-page__stagger">
                <dt className="event-page__meta-label">
                  <MapPin size={16} aria-hidden="true" />
                  <span>Venue</span>
                </dt>
                <dd className="event-page__meta-value">
                  <span className="event-page__venue">{event.venue}</span>
                  <span className="event-page__address">{event.address}</span>
                  {event.mapUrl && (
                    <a
                      className="event-page__maplink"
                      href={event.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </dd>
              </div>
              <div className="event-page__meta-row event-page__stagger">
                <dt className="event-page__meta-label">
                  <Shirt size={16} aria-hidden="true" />
                  <span>Dress code</span>
                </dt>
                <dd className="event-page__meta-value">{event.dressCode}</dd>
              </div>
            </dl>
          </div>
        </div>

        {otherEvents.length > 0 && (
          <nav className="event-page__others event-page__stagger" aria-label="Other wedding events">
            <p className="event-page__others-title">Explore other celebrations</p>
            <div className="event-page__others-list">
              {otherEvents.map((other) => (
                <a key={other.id} className="event-page__other" href={`#event/${other.id}`}>
                  <span className="event-page__other-copy">
                    <span className="event-page__other-name">{other.title}</span>
                    <span className="event-page__other-date">{formatEventDate(other.date)}</span>
                  </span>
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
              ))}
            </div>
          </nav>
        )}
      </div>
    </article>
  );
}
