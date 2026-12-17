import { useCallback, useEffect, useRef, useState } from 'react';
import InvitationIntro from './components/InvitationIntro.jsx';
import OpeningCover from './components/OpeningCover.jsx';
import SaveTheDate from './components/SaveTheDate.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import HeroSection from './components/HeroSection.jsx';
import EventsSection, { EVENT_RETURN_KEY } from './components/EventsSection.jsx';
import EventDetailPage from './components/EventDetailPage.jsx';
import ExploreGuide from './components/ExploreGuide.jsx';
import { weddingData } from './data/weddingData.js';
import BackgroundMusic from './components/BackgroundMusic.jsx';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js';
import { ScrollTrigger } from './lib/motion.js';

const PHASE = { closed: 'closed', opening: 'opening', open: 'open' };

/** Parses an event details route (#event/<id>) from the URL hash. */
function parseEventId(hash) {
  const match = /^#event\/([a-z0-9-]+)$/i.exec(hash || '');
  if (!match) return null;
  const id = decodeURIComponent(match[1]);
  return (weddingData.events || []).some((e) => e.id === id) ? id : null;
}

function getHashEventId() {
  return typeof window === 'undefined' ? null : parseEventId(window.location.hash);
}

/**
 * The invitation experience:
 *   closed  → the full-screen cover, page scroll locked, content inert
 *   opening → the GSAP opening choreography is playing (clicks ignored)
 *   open    → cover dismissed, introduction + Save-the-Date live and scrollable
 */
export default function App() {
  const [phase, setPhase] = useState(PHASE.closed);
  const [eventId, setEventId] = useState(getHashEventId);
  const reducedMotion = usePrefersReducedMotion();
  const introHeadingRef = useRef(null);
  const prevEventIdRef = useRef(eventId);
  const isOpen = phase === PHASE.open;

  const activeEvent = eventId
    ? (weddingData.events || []).find((e) => e.id === eventId) || null
    : null;
  const isEventPage = isOpen && Boolean(activeEvent);

  /* Track the #event/<id> route so cards open a dedicated details page. */
  useEffect(() => {
    const onHashChange = () => setEventId(getHashEventId());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  /* Leaving a details page: restore the invitation scroll position + focus its card. */
  useEffect(() => {
    const prevEventId = prevEventIdRef.current;
    prevEventIdRef.current = eventId;
    if (!prevEventId || eventId || !isOpen) return undefined;

    let saved = null;
    try {
      saved = JSON.parse(window.sessionStorage.getItem(EVENT_RETURN_KEY) || 'null');
    } catch {
      saved = null;
    }

    const frame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (saved && typeof saved.y === 'number') {
        window.scrollTo({ top: saved.y, behavior: 'auto' });
      } else {
        document.getElementById('events')?.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      const card = saved?.id ? document.getElementById(`event-card-${saved.id}`) : null;
      card?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [eventId, isOpen]);

  /* Lock page scrolling while the cover is closed or animating. */
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('is-locked', !isOpen);
    return () => root.classList.remove('is-locked');
  }, [isOpen]);

  const handleOpen = useCallback(() => {
    setPhase((current) => (current === PHASE.closed ? PHASE.opening : current));
  }, []);

  const handleOpened = useCallback(() => {
    setPhase((current) => (current === PHASE.opening ? PHASE.open : current));
  }, []);

  /* Once the cover is gone: refresh scroll measurements, move focus and honour a deep link. */
  useEffect(() => {
    if (!isOpen) return undefined;

    const frame = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      // Event details pages manage their own focus/scroll.
      if (getHashEventId()) return;
      introHeadingRef.current?.focus({ preventScroll: true });

      const hash = window.location.hash.slice(1);
      if (hash) {
        const target = document.getElementById(decodeURIComponent(hash));
        if (target) {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, reducedMotion]);

  return (
    <>
      {isOpen && (
        <a className="skip-link" href="#invitation">
          Skip to the invitation
        </a>
      )}

      <main
        id="invitation"
        className="page"
        tabIndex={-1}
        inert={!isOpen}
        aria-hidden={!isOpen ? 'true' : undefined}
      >
        {isEventPage ? (
          <EventDetailPage key={activeEvent.id} event={activeEvent} reducedMotion={reducedMotion} />
        ) : (
          <>
            <HeroSection phase={phase} reducedMotion={reducedMotion} />
            <InvitationIntro phase={phase} reducedMotion={reducedMotion} headingRef={introHeadingRef} />
            <SaveTheDate reducedMotion={reducedMotion} />
            <EventsSection reducedMotion={reducedMotion} />
            <SiteFooter />
          </>
        )}
      </main>

      <OpeningCover
        phase={phase}
        reducedMotion={reducedMotion}
        onOpen={handleOpen}
        onOpened={handleOpened}
      />

      <BackgroundMusic phase={phase} />
      <ExploreGuide phase={phase} />
    </>
  );
}
