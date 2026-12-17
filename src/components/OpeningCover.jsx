import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { coupleMonogram, weddingData } from '../data/weddingData.js';
import { getWeddingDateInfo } from '../lib/calendar.js';
import { TIMING, gsap } from '../lib/motion.js';
import ButterflyDecoration from './ButterflyDecoration.jsx';
import FloralDecoration from './FloralDecoration.jsx';
import RibbonBow from './RibbonBow.jsx';
import WaxSeal from './WaxSeal.jsx';
import './OpeningCover.css';

/* ── Decorative configuration (static so renders stay deterministic) ─────── */

const SPARKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2 + 0.26;
  const distance = 62 + (index % 3) * 16;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: index % 3 === 0 ? 8 : 5,
  };
});

const SPARKLES = [
  { top: '19%', left: '17%', size: 11 },
  { top: '11%', left: '31%', size: 7 },
  { top: '9%', right: '29%', size: 9 },
  { top: '37%', right: '11%', size: 12 },
  { top: '45%', left: '9%', size: 8 },
  { top: '57%', right: '19%', size: 7 },
];

const BUTTERFLIES = [
  { key: 'a', tone: 'lavender', driftX: 12, driftY: -9, driftRot: 7, duration: 4.3, flap: 0.66 },
  { key: 'b', tone: 'blush', driftX: -10, driftY: 11, driftRot: -8, duration: 3.7, flap: 0.58 },
  { key: 'c', tone: 'lavender', driftX: 8, driftY: 9, driftRot: 6, duration: 4, flap: 0.62 },
];

const OPEN_STATE = { closed: 'closed', opening: 'opening', open: 'open' };

/**
 * Full-screen cinematic opening.
 *
 * Sequence (one GSAP timeline):
 *  1. Bow unties / seal pops
 *  2. Ribbon loosens and falls
 *  3. Decorative gate doors swing outward on hinges
 *  4. Curtains rise upward to reveal the couple hero
 *
 * @param {object} props
 * @param {'closed'|'opening'|'open'} props.phase
 * @param {boolean} props.reducedMotion
 * @param {() => void} props.onOpen
 * @param {() => void} props.onOpened
 */
export default function OpeningCover({ phase = OPEN_STATE.closed, reducedMotion = false, onOpen, onOpened }) {
  const layerRef = useRef(null);
  const startedRef = useRef(false);
  const openingTlRef = useRef(null);
  const idleTweensRef = useRef([]);
  const reducedRef = useRef(reducedMotion);
  const onOpenedRef = useRef(onOpened);

  reducedRef.current = reducedMotion;
  onOpenedRef.current = onOpened;

  const isBusy = phase !== OPEN_STATE.closed;
  const dateInfo = getWeddingDateInfo(weddingData.wedding.isoDate);
  const { partnerOne, partnerTwo, cover, wedding, invocation } = weddingData;
  const namesLabel = `${partnerOne.firstName} and ${partnerTwo.firstName}`;

  /* ── Entrance + gentle idle loops ─────────────────────────────────────── */
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedRef.current) return undefined;

      const q = gsap.utils.selector(layerRef);
      let disposed = false;
      let fontTimer;

      gsap.set(q('.gate__frame'), { autoAlpha: 0 });
      gsap.set(q('[data-enter]'), { autoAlpha: 0, y: 26 });
      gsap.set(q('.cover__florals'), { autoAlpha: 0, yPercent: 7 });
      gsap.set(q('.cover__sprig'), { autoAlpha: 0, scale: 0.92 });
      gsap.set(q('.cover__ribbon'), { autoAlpha: 0, scaleY: 0.25 });
      gsap.set(q('.cover__bow'), { autoAlpha: 0, y: 26, scale: 0.86 });
      gsap.set(q('.cover__seal'), { autoAlpha: 0, scale: 2.1, rotation: -16 });
      gsap.set(q('.cover__hint'), { autoAlpha: 0, y: 12 });
      gsap.set(q('.cover__butterfly'), { autoAlpha: 0, scale: 0.7 });
      gsap.set(q('.cover__sparkle'), { autoAlpha: 0, scale: 0.3 });
      // no-op placeholder for reveal-specific setup (hero lives in page behind overlay)

      const startIdleLoops = () => {
        idleTweensRef.current.push(
          gsap.fromTo(
            q('.bow__sway'),
            { rotation: -1.3 },
            {
              rotation: 1.4,
              duration: 3.1,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
              svgOrigin: '210 124',
            },
          ),
        );

        gsap.set(q('.seal__glint'), { x: -128 });
        idleTweensRef.current.push(
          gsap
            .timeline({ repeat: -1, repeatDelay: 3.4, delay: 1.1 })
            .to(q('.seal__glint'), { x: 128, duration: 1.05, ease: 'power2.inOut' }),
        );

        q('.cover__butterfly').forEach((wrapper) => {
          const art = wrapper.querySelector('.bf__art');
          const wings = wrapper.querySelector('.bf__wings');
          const driftX = Number(wrapper.dataset.driftX) || 10;
          const driftY = Number(wrapper.dataset.driftY) || 8;
          const driftRot = Number(wrapper.dataset.driftRot) || 6;
          const duration = Number(wrapper.dataset.duration) || 3.8;
          const flap = Number(wrapper.dataset.flap) || 0.62;

          idleTweensRef.current.push(
            gsap.fromTo(
              art,
              { x: -driftX / 2, y: -driftY / 2, rotation: -driftRot },
              {
                x: driftX / 2,
                y: driftY / 2,
                rotation: driftRot,
                duration,
                yoyo: true,
                repeat: -1,
                ease: 'sine.inOut',
              },
            ),
            gsap.fromTo(
              wings,
              { scaleX: 1 },
              { scaleX: 0.7, duration: flap, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 50%' },
            ),
          );
        });

        q('.cover__sparkle').forEach((star, index) => {
          idleTweensRef.current.push(
            gsap.to(star, {
              scale: 1.35,
              opacity: 0.95,
              duration: 1.5 + index * 0.22,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
              delay: index * 0.35,
            }),
          );
        });

        idleTweensRef.current.push(
          gsap.to(q('.cover__hint-dot'), {
            y: -3,
            opacity: 0.4,
            duration: 0.85,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
            stagger: 0.16,
          }),
        );
      };

      const playEntrance = () => {
        if (disposed) return;
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: startIdleLoops,
        });

        tl.to(q('.gate__frame'), { autoAlpha: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
          .to(q('.cover__blessing'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.14)
          .to(q('.cover__invocation'), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.22)
          .to(q('.cover__name'), { autoAlpha: 1, y: 0, duration: 0.95, stagger: 0.14 }, 0.28)
          .to(q('.cover__amp'), { autoAlpha: 1, y: 0, duration: 0.9 }, 0.44)
          .to(q('.cover__date'), { autoAlpha: 1, y: 0, duration: 0.8 }, 0.68)
          .to(q('.cover__florals'), { autoAlpha: 1, yPercent: 0, duration: 1.25 }, 0.18)
          .to(q('.cover__sprig'), { autoAlpha: 1, scale: 1, duration: 1.1, stagger: 0.1 }, 0.34)
          .to(q('.cover__ribbon'), { autoAlpha: 1, scaleY: 1, duration: 0.7, ease: 'power2.out' }, 0.5)
          .to(q('.cover__bow'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.9 }, 0.58)
          .to(
            q('.cover__seal'),
            { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(1.7)' },
            1.02,
          )
          .to(q('.cover__butterfly'), { autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.16 }, 0.92)
          .to(
            q('.cover__sparkle'),
            { autoAlpha: (index) => (index === 0 ? 0.9 : 0.65), scale: 1, duration: 0.9, stagger: 0.2 },
            0.9,
          )
          .to(q('.cover__hint'), { autoAlpha: 1, y: 0, duration: 0.6 }, 1.3);
      };

      if (document.fonts && document.fonts.ready) {
        fontTimer = window.setTimeout(playEntrance, 1100);
        document.fonts.ready.then(() => {
          window.clearTimeout(fontTimer);
          playEntrance();
        });
      } else {
        playEntrance();
      }

      return () => {
        disposed = true;
        window.clearTimeout(fontTimer);
      };
    }, layerRef);

    return () => {
      idleTweensRef.current.forEach((tween) => tween.kill());
      idleTweensRef.current = [];
      ctx.revert();
    };
  }, []);

  useEffect(
    () => () => {
      openingTlRef.current?.kill();
    },
    [],
  );

  /* ── Opening choreography: bow unties → ribbon falls → gates open → curtains rise ── */
  const handleOpen = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const layer = layerRef.current;
    if (!layer) return;

    onOpen?.();

    idleTweensRef.current.forEach((tween) => tween.kill());
    idleTweensRef.current = [];
    gsap.killTweensOf(
      layer.querySelectorAll('.bow__sway, .bf__art, .bf__wings, .seal__glint, .cover__sparkle, .cover__hint-dot'),
    );

    const finish = () => onOpenedRef.current?.();

    if (reducedRef.current) {
      const q = gsap.utils.selector(layer);
      openingTlRef.current = gsap
        .timeline({ onComplete: finish })
        .to(q('.gate__content, .cover__florals, .cover__butterfly'), { autoAlpha: 0, duration: 0.2, ease: 'power1.out' }, 0)
        .to(q('.gate__panel--left, .gate__panel--right, .curtain, .curtain__valance'), { autoAlpha: 0, duration: TIMING.reduced, ease: 'power1.out' }, 0.05);
      return;
    }

    const q = gsap.utils.selector(layer);
    const sparks = q('.seal__spark');
    const doors = q('.gate__door');
    const leftDoor = q('.gate__door--left');
    const rightDoor = q('.gate__door--right');

    gsap.set(sparks, { x: 0, y: 0, autoAlpha: 0, scale: 0.4 });
    gsap.set(q('.seal__glint'), { x: -128 });

    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete: finish,
    });

    tl
      /* 1 — bow/seal: untie and release */
      .to(q('.cover__hint'), { autoAlpha: 0, y: 8, duration: 0.24, ease: 'power1.out' }, 0)
      .to(q('.cover__sparkle'), { autoAlpha: 0, duration: 0.4, ease: 'power1.out', stagger: 0.02 }, 0)
      .to(q('.cover__seal'), { rotation: -10, scale: 1.08, duration: 0.22, ease: 'power2.out' }, 0)
      .to(q('.seal__glint'), { x: 24, duration: 0.34, ease: 'power1.inOut' }, 0.02)
      .to(
        q('.cover__seal'),
        { autoAlpha: 0, scale: 0.45, y: 56, rotation: 18, duration: 0.4, ease: 'power2.in' },
        0.24,
      )
      .to(
        sparks,
        {
          x: (index, el) => Number(el.dataset.sx),
          y: (index, el) => Number(el.dataset.sy),
          autoAlpha: 1,
          scale: 1.15,
          duration: 0.55,
          stagger: 0.015,
          ease: 'power2.out',
        },
        0.22,
      )
      .to(sparks, { autoAlpha: 0, scale: 0.2, duration: 0.3, stagger: 0.012, ease: 'power1.in' }, 0.76)
      .to(q('.cover__butterfly'), { autoAlpha: 0, y: -20, scale: 1.08, duration: 0.5, ease: 'power1.in' }, 0.16)
      .to(q('.bow__loop--left'), { x: -34, y: 10, rotation: -26, scale: 0.72, autoAlpha: 0, duration: 0.55, svgOrigin: '210 124' }, 0.24)
      .to(q('.bow__loop--right'), { x: 34, y: 10, rotation: 26, scale: 0.72, autoAlpha: 0, duration: 0.55, svgOrigin: '210 124' }, 0.24)
      .to(q('.bow__tail--left'), { x: -18, y: 92, rotation: -18, autoAlpha: 0.25, duration: 0.72, ease: 'power2.in', svgOrigin: '210 124' }, 0.28)
      .to(q('.bow__tail--right'), { x: 18, y: 92, rotation: 18, autoAlpha: 0.25, duration: 0.72, ease: 'power2.in', svgOrigin: '210 124' }, 0.28)
      .to(q('.bow__knot'), { scale: 0, autoAlpha: 0, duration: 0.3, svgOrigin: '210 124' }, 0.24)

      /* 2 — ribbon loosens and falls naturally */
      .to(q('.ribbon-half--left'), { y: 140, x: -70, rotation: -18, autoAlpha: 0, duration: 0.95, ease: 'power2.in' }, 0.56)
      .to(q('.ribbon-half--right'), { y: 155, x: 70, rotation: 16, autoAlpha: 0, duration: 0.95, ease: 'power2.in' }, 0.6)
      .to(q('.cover__bow'), { y: 70, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0.72)

      /* 3 — gate doors swing outward from hinges */
      .to(q('.gate__content'), { autoAlpha: 0, y: -18, duration: 0.55, ease: 'power2.in' }, 0.9)
      .to(doors, { boxShadow: '0 20px 60px rgba(40,18,46,0.35)', duration: 0.2 }, 1.0)
      .to(leftDoor, { rotationY: -112, duration: 1.65, ease: 'power3.inOut' }, 1.05)
      .to(rightDoor, { rotationY: 112, duration: 1.65, ease: 'power3.inOut' }, 1.05)
      .to(q('.gate__door-shade'), { autoAlpha: 0.55, duration: 0.9, ease: 'power1.inOut' }, 1.1)
      .to(q('.gate__door-shade'), { autoAlpha: 0, duration: 0.7, ease: 'power1.out' }, 1.95)

      /* 4 — curtains rise upward */
      .to(q('.curtain--left'), { yPercent: -108, xPercent: -4, duration: 1.55, ease: 'power3.inOut' }, 1.95)
      .to(q('.curtain--right'), { yPercent: -108, xPercent: 4, duration: 1.55, ease: 'power3.inOut' }, 1.98)
      .to(q('.curtain__valance'), { y: -90, autoAlpha: 0, duration: 1.0, ease: 'power2.inOut' }, 1.95)

      /* 5 — settle (hero is on the page behind) */
      .to(q('.gate__content'), { autoAlpha: 0, duration: 0.2 }, 2.2);

    openingTlRef.current = tl;

    if (import.meta.env.DEV) {
      layer.__coverTimeline = tl;
    }
  }, [onOpen]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  };

  return (
    <div
      ref={layerRef}
      className={[
        'cover-layer',
        phase === OPEN_STATE.opening ? 'is-opening' : '',
        phase === OPEN_STATE.open ? 'is-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-hidden={phase === OPEN_STATE.open ? 'true' : undefined}
    >
      <section className="cover cover--cinematic" aria-label="Wedding invitation opening">

        {/* CURTAINS (rise upward) */}
        <div className="curtains" aria-hidden="true">
          <div className="curtain curtain--left">
            <div className="curtain__folds" />
          </div>
          <div className="curtain curtain--right">
            <div className="curtain__folds" />
          </div>
          <div className="curtain__valance">
            <div className="curtain__swag curtain__swag--left" />
            <div className="curtain__swag curtain__swag--right" />
            <div className="curtain__valance-gem" />
          </div>
        </div>

        {/* GATE DOORS (swing outward) */}
        <div className="gate" aria-hidden="true" data-tour="gate">
          <div className="gate__panel gate__panel--left">
            <div className="gate__door gate__door--left">
              <div className="gate__door-face">
                <div className="gate__door-arch" />
                <div className="gate__door-arch gate__door-arch--inner" />
                <div className="gate__door-ornament">
                  <FloralDecoration variant="sprig" className="gate__door-floral" />
                </div>
                <div className="gate__door-border" />
              </div>
              <div className="gate__door-shade" />
            </div>
          </div>
          <div className="gate__panel gate__panel--right">
            <div className="gate__door gate__door--right">
              <div className="gate__door-face">
                <div className="gate__door-arch" />
                <div className="gate__door-arch gate__door-arch--inner" />
                <div className="gate__door-ornament">
                  <FloralDecoration variant="sprig" flip className="gate__door-floral" />
                </div>
                <div className="gate__door-border" />
              </div>
              <div className="gate__door-shade" />
            </div>
          </div>
        </div>

        {/* GATE CONTENT (names + bow trigger) */}
        <div className="gate__content grain" inert={phase !== OPEN_STATE.closed ? true : undefined}>
          <div className="gate__frame" aria-hidden="true">
            <span className="cover__frame-line cover__frame-line--outer" />
            <span className="cover__frame-line cover__frame-line--inner" />
            <span className="cover__frame-gem cover__frame-gem--tl" />
            <span className="cover__frame-gem cover__frame-gem--tr" />
          </div>

          <div className="cover__sparkles" aria-hidden="true">
            {SPARKLES.map((star, index) => (
              <span
                key={index}
                className="cover__sparkle"
                style={{ top: star.top, left: star.left, right: star.right, width: star.size, height: star.size }}
              />
            ))}
          </div>

          <FloralDecoration variant="sprig" className="cover__sprig cover__sprig--left" />
          <FloralDecoration variant="sprig" flip className="cover__sprig cover__sprig--right" />

          <div className="cover__lift">
            <header className="cover__header">
              <p className="cover__invocation" data-enter>
                {invocation}
              </p>
              <p className="eyebrow cover__blessing" data-enter>
                <span className="cover__blessing-line" aria-hidden="true" />
                {cover.blessing}
                <span className="cover__blessing-line" aria-hidden="true" />
              </p>

              <h1 className="cover__names" id="cover-names">
                <span className="sr-only">{namesLabel}</span>
                <span className="cover__name" aria-hidden="true" data-enter>
                  {partnerOne.firstName}
                </span>
                <span className="cover__amp script" aria-hidden="true" data-enter>
                  &amp;
                </span>
                <span className="cover__name" aria-hidden="true" data-enter>
                  {partnerTwo.firstName}
                </span>
              </h1>

              <div className="cover__date" data-enter>
                <span className="cover__date-rule" aria-hidden="true" />
                <p className="cover__date-text">
                  <span className="cover__date-day">{dateInfo.dotted}</span>
                  <span className="cover__date-city">{wedding.city}</span>
                </p>
                <span className="cover__date-rule cover__date-rule--right" aria-hidden="true" />
              </div>
            </header>

            <div className="cover__bow-area">
              <button
                type="button"
                className="cover__open"
                data-tour="bow"
                onClick={handleOpen}
                onKeyDown={handleKeyDown}
                disabled={isBusy}
                aria-label={`Open the wedding invitation of ${namesLabel}`}
                aria-describedby="cover-hint"
                aria-busy={phase === OPEN_STATE.opening ? 'true' : undefined}
              >
                <span className="cover__ribbon" aria-hidden="true">
                  <span className="ribbon-half ribbon-half--left" />
                  <span className="ribbon-half ribbon-half--right" />
                </span>

                <span className="cover__bow" aria-hidden="true">
                  <RibbonBow />
                </span>

                <span className="cover__seal-pos" aria-hidden="true">
                  <span className="cover__seal">
                    <WaxSeal monogram={coupleMonogram} />
                  </span>
                  <span className="cover__sparks">
                    {SPARKS.map((spark, index) => (
                      <i
                        key={index}
                        className="seal__spark"
                        data-sx={spark.x.toFixed(1)}
                        data-sy={spark.y.toFixed(1)}
                        style={{ width: spark.size, height: spark.size, marginLeft: -spark.size / 2, marginTop: -spark.size / 2 }}
                      />
                    ))}
                  </span>
                </span>

                <span className="cover__hint" id="cover-hint">
                  <span className="cover__hint-text">{isBusy ? cover.openedHint : cover.hint}</span>
                  <span className="cover__hint-ornament" aria-hidden="true">
                    <span className="cover__hint-dot" />
                    <span className="cover__hint-dot" />
                    <span className="cover__hint-dot" />
                  </span>
                </span>
              </button>
            </div>
          </div>

          {BUTTERFLIES.map((butterfly) => (
            <span
              key={butterfly.key}
              className={`cover__butterfly cover__butterfly--${butterfly.key}`}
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

          <div className="cover__florals" aria-hidden="true">
            <FloralDecoration variant="garland" className="cover__floral cover__floral--garland" />
            <FloralDecoration variant="corner" className="cover__floral cover__floral--left" />
            <FloralDecoration variant="corner" flip className="cover__floral cover__floral--right" />
          </div>
        </div>
      </section>
    </div>
  );
}
