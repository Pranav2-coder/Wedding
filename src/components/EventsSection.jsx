import { useLayoutEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { weddingData } from '../data/weddingData.js';
import { formatEventDate } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import FloralDecoration from './FloralDecoration.jsx';
import './EventsSection.css';

export const EVENT_RETURN_KEY = 'wedding.invite.eventReturn.v1';

export default function EventsSection({ reducedMotion = false }) {
  const { eventsSection, events = [] } = weddingData;
  const sectionRef = useRef(null);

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

  // Remember where the visitor was so Back from a details page restores it.
  const handleCardClick = (eventId) => {
    try {
      window.sessionStorage.setItem(
        EVENT_RETURN_KEY,
        JSON.stringify({ id: eventId, y: window.scrollY }),
      );
    } catch {
      // storage unavailable (e.g. private mode) — Back falls back to #events
    }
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
            <a
              key={event.id}
              id={`event-card-${event.id}`}
              href={`#event/${event.id}`}
              className="event-card"
              onClick={() => handleCardClick(event.id)}
              aria-label={`View ${event.title} details`}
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
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
