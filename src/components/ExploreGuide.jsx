import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, HelpCircle, X } from 'lucide-react';
import './ExploreGuide.css';

const STORAGE_KEY = 'wedding.invite.tour.v1';
const PAD = 10;

const STEPS = [
  {
    id: 'bow',
    selector: '[data-tour="bow"]',
    title: 'Untie the Bow',
    body: 'Click the bow to begin the invitation.',
    placement: 'bottom',
  },
  {
    id: 'gate',
    selector: '[data-tour="gate"]',
    title: 'Opening Gate',
    body: 'Watch the gate and curtains open.',
    placement: 'bottom',
    observe: true,
  },
  {
    id: 'hero',
    selector: '[data-tour="hero"]',
    title: 'Bride & Groom',
    body: "Discover the couple's introduction.",
    placement: 'bottom',
  },
  {
    id: 'patrika',
    selector: '[data-tour="patrika"]',
    title: 'Wedding Patrika',
    body: 'Click the book to open and read the invitation.',
    placement: 'top',
  },
  {
    id: 'calendar',
    selector: '[data-tour="calendar"]',
    title: 'Wedding Calendar',
    body: 'See the highlighted wedding date.',
    placement: 'top',
  },
  {
    id: 'events',
    selector: '[data-tour="events"]',
    title: 'Wedding Events',
    body: 'Explore Mehendi, Haldi, Sangeet, Wedding and Reception.',
    placement: 'top',
  },
  {
    id: 'event-details',
    selector: '[data-tour="event-location"]',
    title: 'Event Details & Location',
    body: 'Open an event to see its time, venue, dress code and map.',
    placement: 'top',
    fallbackSelector: '[data-tour="events"]',
  },
  {
    id: 'closing',
    selector: '[data-tour="closing"]',
    title: 'Closing Invitation',
    body: 'Explore the final wedding message.',
    placement: 'top',
  },
];

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function getTarget(step) {
  if (!step) return null;
  const el = document.querySelector(step.selector);
  if (el) return el;
  if (step.fallbackSelector) return document.querySelector(step.fallbackSelector);
  return null;
}

export default function ExploreGuide({ phase }) {
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState(null);
  const [missing, setMissing] = useState(false);
  const cardRef = useRef(null);
  const [cardPos, setCardPos] = useState({ top: 16, left: 16 });

  const steps = STEPS;
  const step = steps[index];
  const total = steps.length;

  const canStartAuto = phase === 'closed';

  // Show automatically on first visit (only when cover is closed; never during opening).
  useEffect(() => {
    if (phase !== 'closed') return;
    try {
      const seen = window.localStorage.getItem(STORAGE_KEY);
      if (!seen) {
        setIndex(0);
        setActive(true);
      }
    } catch {
      // ignore storage errors
    }
  }, [phase]);

  const markSeen = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // ignore
    }
  };

  const close = (mark = true) => {
    if (mark) markSeen();
    setActive(false);
  };

  const openTour = (startIndex = 0) => {
    // Do not interrupt the opening animation.
    if (phase === 'opening') return;
    setIndex(clamp(startIndex, 0, total - 1));
    setActive(true);
  };

  const goNext = () => {
    if (index >= total - 1) {
      close(true);
      return;
    }
    setIndex((i) => Math.min(total - 1, i + 1));
  };
  const goBack = () => setIndex((i) => Math.max(0, i - 1));

  // Measure target and position card.
  useLayoutEffect(() => {
    if (!active || !step) return undefined;

    const measure = () => {
      const el = getTarget(step);
      if (!el) {
        setRect(null);
        setMissing(true);
        // keep card near center-bottom
        const w = Math.min(340, window.innerWidth - 24);
        setCardPos({ top: window.innerHeight - 220, left: (window.innerWidth - w) / 2 });
        return;
      }
      setMissing(false);
      const r = el.getBoundingClientRect();
      // Make sure the target is visible (but do not scroll during opening; and opening is blocked above).
      const margin = 120;
      const outOfView = r.top < margin || r.bottom > window.innerHeight - margin;
      if (outOfView) {
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
        } catch {
          el.scrollIntoView();
        }
      }
      const rr = el.getBoundingClientRect();
      const padded = {
        top: Math.max(8, rr.top - PAD),
        left: Math.max(8, rr.left - PAD),
        width: Math.min(window.innerWidth - 16, rr.width + PAD * 2),
        height: Math.min(window.innerHeight - 16, rr.height + PAD * 2),
      };
      // clamp
      if (padded.left + padded.width > window.innerWidth - 8) padded.width = window.innerWidth - 8 - padded.left;
      if (padded.top + padded.height > window.innerHeight - 8) padded.height = window.innerHeight - 8 - padded.top;
      setRect(padded);

      const cardW = Math.min(340, window.innerWidth - 24);
      const cardH = cardRef.current?.offsetHeight || 180;
      let top = step.placement === 'top' ? padded.top - cardH - 14 : padded.top + padded.height + 14;
      // flip if needed
      if (top + cardH > window.innerHeight - 12) top = padded.top - cardH - 14;
      if (top < 12) top = Math.min(window.innerHeight - cardH - 12, padded.top + padded.height + 14);
      let left = padded.left + padded.width / 2 - cardW / 2;
      left = clamp(left, 12, window.innerWidth - cardW - 12);
      top = clamp(top, 12, window.innerHeight - cardH - 12);
      setCardPos({ top, left });
    };

    measure();
    const raf = window.requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [active, step, index, phase]);

  // Keep in sync when the target appears/disappears (e.g. event detail panel).
  useEffect(() => {
    if (!active || !step) return undefined;
    const target = getTarget(step);
    if (!target || !step.observe) return undefined;
    // no-op: we rely on scroll/resize + manual nav; event detail is handled by fallback/next.
    return undefined;
  }, [active, step]);

  // If phase becomes "opening" while tour is active (shouldn't happen, but be safe), hide it.
  useEffect(() => {
    if (phase === 'opening' && active) setActive(false);
  }, [phase, active]);

  const progressPct = ((index + 1) / total) * 100;

  const helpLabel = 'Help / Take a tour';

  return (
    <div className="tour" aria-live="polite">
      {active && step && (
        <div className="tour__overlay" role="dialog" aria-modal="false" aria-label="How to explore this invitation">
          <button type="button" className="tour__backdrop" aria-label="Close tour" onClick={() => close(true)} />
          {rect ? (
            <div
              className="tour__spotlight"
              style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
              aria-hidden="true"
            />
          ) : null}

          <div
            className="tour__card grain"
            ref={cardRef}
            style={{ top: cardPos.top, left: cardPos.left }}
          >
            <div className="tour__card-top">
              <p className="tour__eyebrow">How to explore</p>
              <button type="button" className="tour__icon-btn" onClick={() => close(true)} aria-label="Skip tour">
                <X size={16} />
              </button>
            </div>

            <p className="tour__progress-text">
              Step {index + 1} of {total}
            </p>
            <div className="tour__progress" aria-hidden="true">
              <span className="tour__progress-bar" style={{ width: `${progressPct}%` }} />
            </div>

            <h2 className="tour__title">{step.title}</h2>
            <p className="tour__body">
              {missing && step.id === 'event-details'
                ? 'Tap any event card to open its details, dress code and map.'
                : step.body}
            </p>

            <div className="tour__actions">
              <button type="button" className="tour__btn tour__btn--ghost" onClick={() => close(true)}>
                Skip
              </button>
              <div className="tour__actions-right">
                <button type="button" className="tour__btn tour__btn--ghost" onClick={goBack} disabled={index === 0}>
                  <ChevronLeft size={14} aria-hidden="true" />
                  <span>Back</span>
                </button>
                <button type="button" className="tour__btn tour__btn--primary" onClick={goNext}>
                  <span>{index === total - 1 ? 'Finish' : 'Next'}</span>
                  {index !== total - 1 && <ChevronRight size={14} aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Help / replay (hidden during opening to avoid interrupting) */}
      {phase !== 'opening' && !active && (
        <button
          type="button"
          className="tour__help"
          onClick={() => openTour(phase === 'closed' ? 0 : 2)}
          aria-label={helpLabel}
          title={helpLabel}
        >
          <HelpCircle size={18} aria-hidden="true" />
          <span className="tour__help-text">Help</span>
        </button>
      )}
    </div>
  );
}
