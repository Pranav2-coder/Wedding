import { useEffect, useLayoutEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { coupleMonogram, weddingData } from '../data/weddingData.js';
import { getWeddingDateInfo } from '../lib/calendar.js';
import { TIMING, gsap } from '../lib/motion.js';
import ButterflyDecoration from './ButterflyDecoration.jsx';
import FloralDecoration from './FloralDecoration.jsx';
import PhotoMedallion from './PhotoMedallion.jsx';
import PatrikaBook from './PatrikaBook.jsx';
import './InvitationIntro.css';

const BUTTERFLIES = [
  { key: 'a', tone: 'lavender', driftX: 10, driftY: -8, driftRot: 6, duration: 4.4, flap: 0.64 },
  { key: 'b', tone: 'blush', driftX: -8, driftY: 9, driftRot: -7, duration: 3.8, flap: 0.58 },
];

/**
 * The invitation itself — revealed underneath the opening cover.
 *
 * @param {object} props
 * @param {'closed'|'opening'|'open'} props.phase
 * @param {boolean} props.reducedMotion
 * @param {React.RefObject<HTMLHeadingElement>} props.headingRef  Focused once the cover is gone.
 */
export default function InvitationIntro({ phase = 'closed', reducedMotion = false, headingRef }) {
  const sectionRef = useRef(null);
  const phaseRef = useRef(phase);
  const introTlRef = useRef(null);
  const introCtxRef = useRef(null);

  phaseRef.current = phase;

  const { partnerOne, partnerTwo, intro, invocation, wedding, photos } = weddingData;
  const dateInfo = getWeddingDateInfo(wedding.isoDate);
  const namesLabel = `${partnerOne.firstName} and ${partnerTwo.firstName}`;

  /* ── Pre-hide the intro content (before it is ever seen) + ambient butterflies ── */
  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      if (reducedMotion) return;

      const q = gsap.utils.selector(section);

      // Only hide content that hasn't been revealed yet. (If the visitor turns
      // reduced-motion off *after* opening, the intro must stay visible.)
      if (phaseRef.current === 'closed') {
        gsap.set(q('.intro__card'), { autoAlpha: 0.55, scale: 1.03 });
        gsap.set(q('.intro__corner'), { autoAlpha: 0, scale: 0.7 });
        gsap.set(q('.intro__medallion'), { autoAlpha: 0, scale: 0.86, y: 16 });
        gsap.set(
          q(
            '.intro__invocation, .intro__eyebrow, .intro__lead, .intro__union, .intro__message, .intro__patrika, .intro__details, .intro__cue, .intro__divider',
          ),
          { autoAlpha: 0, y: 24 },
        );
        gsap.set(q('.intro__florals'), { autoAlpha: 0, y: 34 });
        gsap.set(q('.intro__divider'), { autoAlpha: 0, scaleX: 0.6 });
        gsap.set(q('.intro__name'), { autoAlpha: 0, y: 34 });
        gsap.set(q('.intro__amp'), { autoAlpha: 0, scale: 0.6, rotation: -14 });
      }

      // Ambient: butterflies drifting around the card
      q('.intro__butterfly').forEach((wrapper) => {
        const art = wrapper.querySelector('.bf__art');
        const wings = wrapper.querySelector('.bf__wings');
        const driftX = Number(wrapper.dataset.driftX) || 10;
        const driftY = Number(wrapper.dataset.driftY) || 8;
        const driftRot = Number(wrapper.dataset.driftRot) || 6;
        const duration = Number(wrapper.dataset.duration) || 4;
        const flap = Number(wrapper.dataset.flap) || 0.6;

        gsap.fromTo(
          art,
          { x: -driftX / 2, y: -driftY / 2, rotation: -driftRot },
          { x: driftX / 2, y: driftY / 2, rotation: driftRot, duration, yoyo: true, repeat: -1, ease: 'sine.inOut' },
        );
        gsap.fromTo(
          wings,
          { scaleX: 1 },
          {
            scaleX: 0.7,
            duration: flap,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            transformOrigin: '50% 50%',
          },
        );
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  /* ── Reveal timeline, choreographed to begin as the cover lifts ─────────── */
  useEffect(() => {
    if (phase !== 'opening' || reducedMotion) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    let cancelled = false;
    const raf = window.requestAnimationFrame(() => {
      if (cancelled) return;

      introCtxRef.current = gsap.context(() => {
        const q = gsap.utils.selector(section);
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          delay: TIMING.liftDelay + 0.12,
        });

        tl.to(q('.intro__card'), { autoAlpha: 1, scale: 1, duration: 1, ease: 'power2.out' }, 0)
          .to(q('.intro__corner'), { autoAlpha: 1, scale: 1, duration: 0.7, stagger: 0.07 }, 0.12)
          .to(q('.intro__medallion'), { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: 'back.out(1.5)' }, 0.16)
          .to(q('.intro__invocation'), { autoAlpha: 1, y: 0, duration: 0.65 }, 0.22)
          .to(q('.intro__eyebrow'), { autoAlpha: 1, y: 0, duration: 0.65 }, 0.3)
          .to(q('.intro__lead'), { autoAlpha: 1, y: 0, duration: 0.75 }, 0.38)
          .to(q('.intro__name'), { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.11 }, 0.46)
          .to(q('.intro__amp'), { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.78, ease: 'back.out(1.6)' }, 0.6)
          .to(q('.intro__union'), { autoAlpha: 1, y: 0, duration: 0.75 }, 0.68)
          .to(q('.intro__divider'), { autoAlpha: 1, y: 0, scaleX: 1, duration: 0.7 }, 0.74)
          .to(q('.intro__message, .intro__patrika'), { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.82)
          .to(q('.intro__details'), { autoAlpha: 1, y: 0, duration: 0.75 }, 1.0)
          .to(q('.intro__florals'), { autoAlpha: 1, y: 0, duration: 1, ease: 'power2.out' }, 0.55)
          .to(q('.intro__cue'), { autoAlpha: 1, y: 0, duration: 0.7 }, 1.15);

        introTlRef.current = tl;
      }, section);
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(raf);
    };
  }, [phase, reducedMotion]);

  /* ── Clean up the reveal timeline if the component unmounts ─────────────── */
  useEffect(
    () => () => {
      introCtxRef.current?.revert();
      introCtxRef.current = null;
      introTlRef.current = null;
    },
    [],
  );

  return (
    <section ref={sectionRef} className="intro grain" aria-labelledby="intro-names">
      <div className="intro__inner container">
        <div className="intro__stage">
          <article className="intro__card grain">
            <div className="intro__card-frame" aria-hidden="true" />

            {/* gold-line flourishes in the square bottom corners */}
            <span className="intro__corner intro__corner--bl" aria-hidden="true">
              <FloralDecoration variant="card-corner" className="intro__corner-art" />
            </span>
            <span className="intro__corner intro__corner--br" aria-hidden="true">
              <FloralDecoration variant="card-corner" className="intro__corner-art" />
            </span>

            <p className="intro__invocation">{invocation}</p>

            <PhotoMedallion
              className="intro__medallion"
              photo={photos.couple}
              alt={photos.coupleAlt || namesLabel}
              monogram={coupleMonogram}
            />

            <p className="eyebrow intro__eyebrow">{intro.eyebrow}</p>
            <p className="intro__lead">{intro.lead}</p>

            <h2 ref={headingRef} id="intro-names" className="intro__names" tabIndex={-1}>
              <span className="sr-only">{namesLabel}</span>
              <span className="intro__name" aria-hidden="true">
                {partnerOne.firstName}
              </span>
              <span className="intro__amp script" aria-hidden="true">
                &amp;
              </span>
              <span className="intro__name" aria-hidden="true">
                {partnerTwo.firstName}
              </span>
            </h2>

            <p className="intro__union">{intro.unionLine}</p>

            <FloralDecoration variant="divider" className="intro__divider" />

            <p className="intro__message">{intro.message}</p>

            <div className="intro__patrika">
              <PatrikaBook reducedMotion={reducedMotion} />
            </div>

            <div className="intro__details">
              <p className="intro__details-date">{dateInfo.long}</p>
              <p className="intro__details-venue">
                <span>{wedding.venue}</span>
                <span className="intro__details-dot" aria-hidden="true">
                  ·
                </span>
                <span>{wedding.city}</span>
              </p>
            </div>

            {/* bouquet spilling over the bottom edge */}
            <div className="intro__florals" aria-hidden="true">
              <FloralDecoration variant="intro-bottom" className="intro__florals-art" />
            </div>

            {/* butterflies */}
            {BUTTERFLIES.map((butterfly) => (
              <span
                key={butterfly.key}
                className={`intro__butterfly intro__butterfly--${butterfly.key}`}
                aria-hidden="true"
                data-drift-x={butterfly.driftX}
                data-drift-y={butterfly.driftY}
                data-drift-rot={butterfly.driftRot}
                data-duration={butterfly.duration}
                data-flap={butterfly.flap}
              >
                <ButterflyDecoration tone={butterfly.tone} />
              </span>
            ))}
          </article>
        </div>

        <a className="intro__cue" href="#save-the-date">
          <span className="intro__cue-text">{intro.scrollCue}</span>
          <span className="intro__cue-line" aria-hidden="true" />
          <ChevronDown className="intro__cue-icon" size={20} strokeWidth={1.4} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
