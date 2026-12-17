import { useLayoutEffect, useRef } from 'react';
import { weddingData, coupleNames } from '../data/weddingData.js';
import { getWeddingDateInfo } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import FloralDecoration from './FloralDecoration.jsx';
import './HeroSection.css';

const PETALS = [
  { left: '10%', delay: 0.2, dur: 8.2, size: 14, drift: 32 },
  { left: '22%', delay: 1.6, dur: 9.1, size: 10, drift: -24 },
  { left: '36%', delay: 0.8, dur: 7.8, size: 12, drift: 20 },
  { left: '52%', delay: 2.4, dur: 8.8, size: 11, drift: -28 },
  { left: '68%', delay: 1.1, dur: 7.6, size: 13, drift: 26 },
  { left: '82%', delay: 2.0, dur: 9.4, size: 10, drift: -20 },
  { left: '92%', delay: 0.5, dur: 8.0, size: 9, drift: -16 },
];

const HERO_FALLBACK =
  'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1400&q=80';

export default function HeroSection({ phase = 'closed', reducedMotion = false }) {
  const sectionRef = useRef(null);
  const { partnerOne, partnerTwo, wedding, hero, photos } = weddingData;
  const dateInfo = getWeddingDateInfo(wedding.isoDate);
  const heroImage = photos?.hero || HERO_FALLBACK;
  const heroAlt = photos?.heroAlt || `Portrait of ${coupleNames}`;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    const q = gsap.utils.selector(section);
    const targets = q('.hero2__eyebrow, .hero2__names, .hero2__subtitle, .hero2__rule, .hero2__date, .hero2__venue, .hero2__note');

    const showFinal = () => {
      gsap.set(targets, { clearProps: 'opacity,visibility,transform' });
      gsap.set(q('.hero2__frame'), { clearProps: 'opacity,visibility,transform' });
      gsap.set(q('.hero2__photo'), { clearProps: 'transform' });
    };

    if (reducedMotion) {
      showFinal();
      return undefined;
    }

    if (phase === 'closed') {
      const ctx = gsap.context(() => {
        gsap.set(targets, { autoAlpha: 0, y: 24 });
        gsap.set(q('.hero2__frame'), { autoAlpha: 0, scale: 0.96 });
        gsap.set(q('.hero2__photo'), { scale: 1.06 });
      }, section);
      return () => ctx.revert();
    }

    if (phase === 'opening') {
      gsap.set(targets, { autoAlpha: 0, y: 24 });
      gsap.set(q('.hero2__frame'), { autoAlpha: 0, scale: 0.96 });
      gsap.set(q('.hero2__photo'), { scale: 1.06 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 2.15 });
      tl.to(q('.hero2__photo'), { scale: 1, duration: 1.8, ease: 'power2.out' }, 0)
        .to(q('.hero2__frame'), { autoAlpha: 1, scale: 1, duration: 1.0 }, 0.1)
        .to(q('.hero2__eyebrow'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.25)
        .to(q('.hero2__names'), { autoAlpha: 1, y: 0, duration: 0.9 }, 0.38)
        .to(q('.hero2__subtitle'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.56)
        .to(q('.hero2__rule'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.68)
        .to(q('.hero2__date'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.8)
        .to(q('.hero2__venue'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.9)
        .to(q('.hero2__note'), { autoAlpha: 1, y: 0, duration: 0.6 }, 1.05);

      return () => {
        tl.kill();
        showFinal();
      };
    }

    showFinal();
    return undefined;
  }, [phase, reducedMotion]);

  return (
    <section className="hero2" aria-label="Bride and groom" ref={sectionRef} data-tour="hero">
      <div className="hero2__media" aria-hidden="true">
        <img className="hero2__photo" src={heroImage} alt="" loading="eager" decoding="async" />
        <div className="hero2__wash" />
        <div className="hero2__wash hero2__wash--bottom" />
      </div>

      <div className="hero2__petals" aria-hidden="true">
        {PETALS.map((p, i) => (
          <span
            key={i}
            className="hero2__petal"
            style={{
              left: p.left,
              width: p.size,
              height: p.size * 1.3,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
              ['--petal-drift']: `${p.drift}px`,
            }}
          />
        ))}
      </div>

      <FloralDecoration variant="sprig" className="hero2__sprig hero2__sprig--tl" />
      <FloralDecoration variant="sprig" flip className="hero2__sprig hero2__sprig--tr" />
      <FloralDecoration variant="corner" className="hero2__corner hero2__corner--bl" />
      <FloralDecoration variant="corner" flip className="hero2__corner hero2__corner--br" />

      <div className="hero2__inner container">
        <div className="hero2__frame">
          <span className="hero2__frame-line hero2__frame-line--outer" aria-hidden="true" />
          <span className="hero2__frame-line hero2__frame-line--inner" aria-hidden="true" />

          <p className="eyebrow hero2__eyebrow">{hero?.eyebrow || 'The Wedding Celebration of'}</p>

          <h1 className="hero2__names">
            <span className="sr-only">{heroAlt}</span>
            <span className="hero2__name" aria-hidden="true">{partnerOne.firstName}</span>
            <span className="hero2__amp script" aria-hidden="true">&amp;</span>
            <span className="hero2__name" aria-hidden="true">{partnerTwo.firstName}</span>
          </h1>

          <p className="hero2__subtitle">{hero?.subtitle || 'Two hearts, one beautiful forever'}</p>

          <div className="hero2__rule" aria-hidden="true">
            <span className="hero2__rule-line" />
            <span className="hero2__rule-gem" />
            <span className="hero2__rule-line" />
          </div>

          <p className="hero2__date">{dateInfo.long}</p>
          <p className="hero2__venue">{wedding.venue} · {wedding.city}</p>
          <p className="hero2__note">{hero?.note || 'Scroll down for the invitation'}</p>
        </div>
      </div>

      <div className="hero2__scroll" aria-hidden="true">
        <span className="hero2__scroll-mouse">
          <span className="hero2__scroll-wheel" />
        </span>
        <svg className="hero2__scroll-chevrons" viewBox="0 0 24 24" focusable="false">
          <path d="M6 8l6 6 6-6" />
          <path d="M6 14l6 6 6-6" />
        </svg>
      </div>
    </section>
  );
}
