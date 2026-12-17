import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Clock, MapPin, Shirt, X, ArrowRight, ExternalLink } from 'lucide-react';
import { weddingData } from '../data/weddingData.js';
import { formatEventDate } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import FloralDecoration from './FloralDecoration.jsx';
import './EventsSection.css';

export default function EventsSection({ reducedMotion = false }) {
  const { eventsSection, events = [] } = weddingData;
  const [activeId, setActiveId] = useState(null);
  const [lastTrigger, setLastTrigger] = useState(null);
  const sectionRef = useRef(null);
  const detailRef = useRef(null);
  const cardRefs = useRef({});

  const activeEvent = useMemo(() => events.find((e) => e.id === activeId) || null, [events, activeId]);

  // Scroll-triggered reveal for cards
  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      gsap.set(q('.events__eyebrow, .events__title, .events__note, .events__divider'), { autoAlpha: 0, y: 22 });
      gsap.set(q('.event-card'), { autoAlpha: 0, y: 28 });
      gsap.timeline({
        scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        defaults: { ease: 'power3.out' },
      })
        .to(q('.events__eyebrow, .events__title, .events__divider, .events__note'), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.1 }, 0)
        .to(q('.event-card'), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.2);
    }, section);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Animate detail panel in
  useLayoutEffect(() => {
    if (!activeEvent) return undefined;
    const panel = detailRef.current;
    if (!panel) return undefined;
    if (reducedMotion) {
      panel.focus?.({ preventScroll: true });
      return undefined;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(panel, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' });
      gsap.fromTo('.event-detail__stagger', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out', delay: 0.08 });
    }, panel);
    // Move focus for accessibility without forcing page scroll.
    requestAnimationFrame(() => panel.focus?.({ preventScroll: true }));
    return () => ctx.revert();
  }, [activeEvent, reducedMotion]);

  // Escape to close
  useEffect(() => {
    if (!activeEvent) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeEvent]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleOpen = (eventId) => {
    setLastTrigger(eventId);
    setActiveId(eventId);
  };

  const handleClose = () => {
    const triggerId = lastTrigger;
    setActiveId(null);
    // Restore focus to the originating card without losing scroll position
    requestAnimationFrame(() => {
      const btn = triggerId ? cardRefs.current[triggerId] : null;
      btn?.focus?.({ preventScroll: true });
    });
  };

  return (
    <section className="events grain" id="events" aria-labelledby="events-title" ref={sectionRef} data-tour="events">
      <div className="events__inner container">
        <header className="events__head">
          <p className="eyebrow events__eyebrow">{eventsSection?.eyebrow || 'The celebrations'}</p>
          <h2 className="events__title script" id="events-title">{eventsSection?.title || 'Wedding Events'}</h2>
          <FloralDecoration variant="divider" className="events__divider" />
          <p className="events__note">{eventsSection?.note || 'Tap an event to see details and directions'}</p>
        </header>

        <div className="events__grid" aria-label="Wedding events">
          {events.map((event) => (
            <button
              key={event.id}
              ref={(el) => { cardRefs.current[event.id] = el; }}
              type="button"
              className={`event-card ${activeId === event.id ? 'is-active' : ''}`}
              onClick={() => handleOpen(event.id)}
              aria-haspopup="dialog"
              aria-expanded={activeId === event.id}
              aria-controls="event-detail-panel"
            >
              <div className="event-card__media" aria-hidden="true">
                {event.image ? (
                  <img src={event.image} alt="" loading="lazy" decoding="async" className="event-card__img" />
                ) : (
                  <div className="event-card__img event-card__img--placeholder" />
                )}
                <div className="event-card__wash" />
              </div>
              <div className="event-card__body">
                <p className="event-card__date">{formatEventDate(event.date)}</p>
                <h3 className="event-card__title">{event.title}</h3>
                <p className="event-card__time">{event.time}</p>
                <span className="event-card__cta">
                  <span>View details</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
              <span className="event-card__frame" aria-hidden="true" />
            </button>
          ))}
        </div>

        {/* Detail panel (inline, keeps scroll position) */}
        <div className="event-detail-wrap" aria-live="polite">
          {activeEvent && (
            <article
              id="event-detail-panel"
              className="event-detail grain"
              ref={detailRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="false"
              aria-label={`${activeEvent.title} details`}
            >
              <div className="event-detail__frame" aria-hidden="true" />
              <button type="button" className="event-detail__close" onClick={handleClose} aria-label="Close event details" data-tour="event-location">
                <X size={18} />
                <span>Back to events</span>
              </button>

              <div className="event-detail__layout">
                <div className="event-detail__media event-detail__stagger">
                  {activeEvent.image ? (
                    <img src={activeEvent.image} alt={`${activeEvent.title} celebration`} className="event-detail__img" loading="lazy" decoding="async" />
                  ) : (
                    <div className="event-detail__img event-detail__img--placeholder" />
                  )}
                  <div className="event-detail__media-frame" aria-hidden="true" />
                </div>

                <div className="event-detail__content">
                  <p className="eyebrow event-detail__eyebrow event-detail__stagger">Wedding celebration</p>
                  <h3 className="event-detail__title event-detail__stagger">{activeEvent.title}</h3>
                  <FloralDecoration variant="divider" className="event-detail__divider event-detail__stagger" />
                  <p className="event-detail__desc event-detail__stagger">{activeEvent.description}</p>

                  <dl className="event-detail__meta">
                    <div className="event-detail__meta-row event-detail__stagger">
                      <dt className="event-detail__meta-label"><CalendarDays size={16} aria-hidden="true" /><span>Date</span></dt>
                      <dd className="event-detail__meta-value">{formatEventDate(activeEvent.date)}</dd>
                    </div>
                    <div className="event-detail__meta-row event-detail__stagger">
                      <dt className="event-detail__meta-label"><Clock size={16} aria-hidden="true" /><span>Time</span></dt>
                      <dd className="event-detail__meta-value">{activeEvent.time}</dd>
                    </div>
                    <div className="event-detail__meta-row event-detail__stagger">
                      <dt className="event-detail__meta-label"><MapPin size={16} aria-hidden="true" /><span>Venue</span></dt>
                      <dd className="event-detail__meta-value">
                        <span className="event-detail__venue">{activeEvent.venue}</span>
                        <span className="event-detail__address">{activeEvent.address}</span>
                        {activeEvent.mapUrl && (
                          <a className="event-detail__maplink" href={activeEvent.mapUrl} target="_blank" rel="noopener noreferrer">
                            <span>Open in Google Maps</span>
                            <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        )}
                      </dd>
                    </div>
                    <div className="event-detail__meta-row event-detail__stagger">
                      <dt className="event-detail__meta-label"><Shirt size={16} aria-hidden="true" /><span>Dress code</span></dt>
                      <dd className="event-detail__meta-value">{activeEvent.dressCode}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
