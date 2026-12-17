import { useCallback, useEffect, useRef, useState } from 'react';
import InvitationIntro from './components/InvitationIntro.jsx';
import OpeningCover from './components/OpeningCover.jsx';
import SaveTheDate from './components/SaveTheDate.jsx';
import SiteFooter from './components/SiteFooter.jsx';
import HeroSection from './components/HeroSection.jsx';
import EventsSection from './components/EventsSection.jsx';
import ExploreGuide from './components/ExploreGuide.jsx';
import BackgroundMusic from './components/BackgroundMusic.jsx';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion.js';
import { ScrollTrigger } from './lib/motion.js';

const PHASE = { closed: 'closed', opening: 'opening', open: 'open' };

/**
 * The invitation experience:
 *   closed  → the full-screen cover, page scroll locked, content inert
 *   opening → the GSAP opening choreography is playing (clicks ignored)
 *   open    → cover dismissed, introduction + Save-the-Date live and scrollable
 */
export default function App() {
  const [phase, setPhase] = useState(PHASE.closed);
  const reducedMotion = usePrefersReducedMotion();
  const introHeadingRef = useRef(null);
  const isOpen = phase === PHASE.open;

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
        <HeroSection phase={phase} reducedMotion={reducedMotion} />
        <InvitationIntro phase={phase} reducedMotion={reducedMotion} headingRef={introHeadingRef} />
        <SaveTheDate reducedMotion={reducedMotion} />
        <EventsSection reducedMotion={reducedMotion} />
        <SiteFooter />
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
