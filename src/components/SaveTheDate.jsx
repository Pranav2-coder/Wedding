import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Hand, MapPin } from 'lucide-react';
import { weddingData } from '../data/weddingData.js';
import { WEEKDAYS, buildMonthGrid, getWeddingDateInfo, resolveMarkerStartDay } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import ButterflyDecoration from './ButterflyDecoration.jsx';
import FloralDecoration from './FloralDecoration.jsx';
import RibbonBow from './RibbonBow.jsx';
import './SaveTheDate.css';

const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const SPARKLES = [
  { top: '4%', left: '5%', size: 12 },
  { top: '20%', right: '3%', size: 9 },
  { bottom: '16%', left: '3%', size: 8 },
  { bottom: '6%', right: '9%', size: 11 },
];

const BUTTERFLIES = [
  { key: 'a', tone: 'blush', driftX: 11, driftY: -9, driftRot: 7, duration: 4.2, flap: 0.64 },
  { key: 'b', tone: 'lavender', driftX: -9, driftY: 10, driftRot: -6, duration: 3.7, flap: 0.58 },
];

const INFO_REVEALED_KEY = 'wedding.invite.infoRevealed.v1';

export default function SaveTheDate({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const infoRef = useRef(null);
  const { saveTheDate, wedding } = weddingData;

  // When/Where card is revealed by touch; remember it for this session.
  const [revealed, setRevealed] = useState(() => {
    try {
      return window.sessionStorage.getItem(INFO_REVEALED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const isInfoRevealed = revealed || reducedMotion;

  const handleRevealInfo = () => {
    if (isInfoRevealed) return;
    setRevealed(true);
    try {
      window.sessionStorage.setItem(INFO_REVEALED_KEY, '1');
    } catch {
      // storage unavailable — reveal still works for this view
    }
    window.requestAnimationFrame(() => {
      infoRef.current?.focus({ preventScroll: true });
    });
  };

  const dateInfo = useMemo(() => getWeddingDateInfo(wedding.isoDate), [wedding.isoDate]);
  const cells = useMemo(() => buildMonthGrid(dateInfo.year, dateInfo.month), [dateInfo.year, dateInfo.month]);
  const markerStartDay = useMemo(
    () => resolveMarkerStartDay(saveTheDate.markerStartDate, wedding.isoDate),
    [saveTheDate.markerStartDate, wedding.isoDate],
  );

  const markerPath = useMemo(() => {
    // Collect valid day numbers in calendar order (they are sequential in this grid).
    const days = [];
    for (let d = markerStartDay; d <= dateInfo.day; d += 1) days.push(d);
    return days.length ? days : [dateInfo.day];
  }, [markerStartDay, dateInfo.day]);

  useLayoutEffect(() => {
    if (reducedMotion) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(section);
      const dayEls = Array.from(section.querySelectorAll('.cal__day[data-day]'));
      const dayByNum = new Map(dayEls.map((el) => [Number(el.dataset.day), el]));
      const marker = section.querySelector('.cal__marker');
      const markerNum = section.querySelector('.cal__marker-num');
      const finalDay = section.querySelector('.cal__day--wedding');

      gsap.set(q('[data-std-reveal]'), { autoAlpha: 0, y: 28 });
      gsap.set(q('.std__divider'), { autoAlpha: 0, y: 0, scaleX: 0.55 });
      gsap.set(q('.std__sparkle'), { autoAlpha: 0, scale: 0.3 });
      gsap.set(q('.cal__card'), { autoAlpha: 0, y: 46, scale: 0.965 });
      gsap.set(q('.cal__bow-art'), { autoAlpha: 0, y: -12, scale: 0.78 });
      gsap.set(q('.cal__cell'), { autoAlpha: 0, y: 10, scale: 0.86 });
      gsap.set(q('.std__note'), { autoAlpha: 0, y: 14 });
      gsap.set(marker, { autoAlpha: 0, scale: 0.6 });
      gsap.set(q('.cal__day-bloom'), { autoAlpha: 0, scale: 0.4, rotation: -20 });
      if (finalDay) gsap.set(finalDay, { scale: 1, autoAlpha: 0.35 }); // muted until marker lands

      gsap
        .timeline({
          scrollTrigger: { trigger: section.querySelector('.std__head'), start: 'top 82%', once: true },
          defaults: { ease: 'power3.out' },
        })
        .to(q('[data-std-reveal]'), { autoAlpha: 1, y: 0, scaleX: 1, duration: 0.85, stagger: 0.12 })
        .to(q('.std__sparkle'), { autoAlpha: 0.9, scale: 1, duration: 0.9, stagger: 0.1, ease: 'back.out(1.8)' }, 0.3);

      const calTl = gsap.timeline({
        scrollTrigger: { trigger: section.querySelector('.cal__card'), start: 'top 80%', once: true },
        defaults: { ease: 'power3.out' },
      });

      calTl
        .to(q('.cal__card'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.95 })
        .to(q('.cal__bow-art'), { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.7)' }, 0.32)
        .to(
          q('.cal__cell'),
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: 'power2.out',
            stagger: { each: 0.016, from: 'start' },
          },
          0.36,
        );

      // Marker travel: appears at start date, steps day-by-day to wedding date.
      const placeMarkerOn = (dayNum, animate = true) => {
        const target = dayByNum.get(dayNum);
        const wrap = section.querySelector('.cal__grid-wrap');
        if (!target || !wrap || !marker) return;
        const wrapRect = wrap.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const markerW = marker.offsetWidth || targetRect.width;
        const markerH = marker.offsetHeight || targetRect.height;
        const x = targetRect.left - wrapRect.left + (targetRect.width - markerW) / 2;
        const y = targetRect.top - wrapRect.top + (targetRect.height - markerH) / 2;
        if (animate) {
          gsap.to(marker, { x, y, duration: 0.32, ease: 'power2.inOut' });
        } else {
          gsap.set(marker, { x, y });
        }
        if (markerNum) markerNum.textContent = String(dayNum);
      };

      // position marker at start without animation once layout is ready
      calTl.add(() => {
        placeMarkerOn(markerPath[0], false);
      }, 0.9);

      calTl.to(marker, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(1.8)' }, 0.92);

      // Step through the path
      markerPath.forEach((dayNum, i) => {
        if (i === 0) return;
        const at = 1.0 + i * 0.34;
        calTl.add(() => placeMarkerOn(dayNum, true), at);
        calTl.to(marker, { scale: 1.12, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, at);
      });

      // Land on wedding date: hide moving marker, reveal final medallion.
      const landAt = 1.0 + Math.max(0, markerPath.length - 1) * 0.34 + 0.25;
      calTl
        .to(marker, { autoAlpha: 0, scale: 0.7, duration: 0.28, ease: 'power2.in' }, landAt)
        .to(finalDay, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(2.2)' }, landAt + 0.05)
        .to(
          section.querySelectorAll('.cal__day--wedding .cal__day-bloom'),
          { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.7, ease: 'back.out(1.8)' },
          landAt + 0.05,
        );

      // The When/Where card itself is revealed by touch (see handleRevealInfo);
      // only the closing note keeps its scroll reveal here.
      gsap
        .timeline({
          scrollTrigger: { trigger: section.querySelector('.std__info'), start: 'top 88%', once: true },
          defaults: { ease: 'power3.out' },
        })
        .to(q('.std__note'), { autoAlpha: 1, y: 0, duration: 0.6 }, 0.32);

      q('.std__sprig').forEach((sprig, index) => {
        gsap.to(sprig, {
          yPercent: index === 0 ? 22 : 16,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
      });

      q('.std__butterfly').forEach((wrapper) => {
        const art = wrapper.querySelector('.bf__art');
        const wings = wrapper.querySelector('.bf__wings');
        const driftX = Number(wrapper.dataset.driftX) || 10;
        const driftY = Number(wrapper.dataset.driftY) || 8;
        const driftRot = Number(wrapper.dataset.driftRot) || 6;
        const duration = Number(wrapper.dataset.duration) || 4;
        const flap = Number(wrapper.dataset.flap) || 0.6;

        gsap.fromTo(art, { x: -driftX / 2, y: -driftY / 2, rotation: -driftRot }, { x: driftX / 2, y: driftY / 2, rotation: driftRot, duration, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        gsap.fromTo(wings, { scaleX: 1 }, { scaleX: 0.7, duration: flap, yoyo: true, repeat: -1, ease: 'sine.inOut', transformOrigin: '50% 50%' });
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion, markerPath]);

  return (
    <section ref={sectionRef} id="save-the-date" className="std grain" aria-labelledby="std-title" data-tour="calendar">
      <FloralDecoration variant="sprig" className="std__sprig std__sprig--left" />
      <FloralDecoration variant="sprig" flip className="std__sprig std__sprig--right" />

      <div className="std__inner container">
        <header className="std__head">
          <div className="std__sparkles" aria-hidden="true">
            {SPARKLES.map((sparkle, index) => (
              <span
                key={index}
                className="std__sparkle"
                style={{ top: sparkle.top, left: sparkle.left, right: sparkle.right, bottom: sparkle.bottom, width: sparkle.size, height: sparkle.size }}
              />
            ))}
          </div>

          <p className="eyebrow std__eyebrow" data-std-reveal>{saveTheDate.eyebrow}</p>
          <h2 id="std-title" className="std__title script" data-std-reveal>{saveTheDate.title}</h2>
          <FloralDecoration variant="divider" className="std__divider" data-std-reveal />
        </header>

        <div className="std__stage">
          <article className="cal__card grain">
            <div className="cal__frame" aria-hidden="true" />
            <span className="cal__corner cal__corner--tl" aria-hidden="true"><FloralDecoration variant="card-corner" className="cal__corner-art" /></span>
            <span className="cal__corner cal__corner--tr" aria-hidden="true"><FloralDecoration variant="card-corner" className="cal__corner-art" /></span>
            <span className="cal__corner cal__corner--bl" aria-hidden="true"><FloralDecoration variant="card-corner" className="cal__corner-art" /></span>
            <span className="cal__corner cal__corner--br" aria-hidden="true"><FloralDecoration variant="card-corner" className="cal__corner-art" /></span>

            <span className="cal__bow" aria-hidden="true">
              <span className="cal__bow-art"><RibbonBow /></span>
            </span>

            <header className="cal__head">
              <p className="cal__month" id="cal-month">{dateInfo.monthName}</p>
              <div className="cal__year-row">
                <span className="cal__year-rule" aria-hidden="true" />
                <p className="cal__year" id="cal-year">{dateInfo.year}</p>
                <span className="cal__year-rule" aria-hidden="true" />
              </div>
            </header>

            <div className="cal__weekdays" aria-hidden="true">
              {WEEKDAYS.map((weekday) => (<span key={weekday}>{weekday}</span>))}
            </div>

            <div className="cal__grid-wrap">
              {/* Moving marker (animated by GSAP) */}
              <div className="cal__marker" aria-hidden="true">
                <span className="cal__marker-ring" />
                <span className="cal__marker-num">{markerPath[0]}</span>
              </div>

              <ol className="cal__grid" aria-labelledby="cal-month cal-year">
                {cells.map((day, index) => {
                  if (day === null) {
                    return <li key={`empty-${index}`} className="cal__cell cal__cell--empty" aria-hidden="true" />;
                  }
                  const isWeddingDay = day === dateInfo.day;
                  const weekday = WEEKDAY_LONG[new Date(dateInfo.year, dateInfo.month, day).getDay()];
                  return (
                    <li key={`day-${day}`} className="cal__cell">
                      <span
                        className={`cal__day${isWeddingDay ? ' cal__day--wedding' : ''}`}
                        data-day={day}
                        aria-current={isWeddingDay ? 'date' : undefined}
                      >
                        {isWeddingDay && <span className="cal__day-bloom" aria-hidden="true" />}
                        <span className="cal__day-num" aria-hidden="true">{day}</span>
                        <span className="sr-only">
                          {day}, {weekday}
                          {isWeddingDay ? ` — ${saveTheDate.dayLabel}` : ''}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="cal__legend">
              <span className="cal__legend-mark" aria-hidden="true" />
              <span className="cal__legend-text">{saveTheDate.dayLabel}</span>
              <span className="cal__legend-sep" aria-hidden="true">·</span>
              <span className="cal__legend-day">{dateInfo.weekday}</span>
            </p>
          </article>

          {BUTTERFLIES.map((butterfly) => (
            <span
              key={butterfly.key}
              className={`std__butterfly std__butterfly--${butterfly.key}`}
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
        </div>

        <div className={`std__info-reveal${isInfoRevealed ? ' is-revealed' : ''}`}>
          <dl
            id="std-info"
            className="std__info"
            ref={infoRef}
            tabIndex={-1}
            inert={!isInfoRevealed || undefined}
            aria-hidden={!isInfoRevealed || undefined}
            aria-label={`${saveTheDate.whenLabel} and ${saveTheDate.whereLabel}`}
          >
            <div className="std__info-item">
              <span className="std__info-icon" aria-hidden="true"><CalendarDays size={20} strokeWidth={1.5} /></span>
              <div className="std__info-copy">
                <dt className="eyebrow std__info-label">{saveTheDate.whenLabel}</dt>
                <dd className="std__info-value">{dateInfo.long}</dd>
                <dd className="std__info-sub">{wedding.time}</dd>
              </div>
            </div>

            <div className="std__info-item">
              <span className="std__info-icon" aria-hidden="true"><MapPin size={20} strokeWidth={1.5} /></span>
              <div className="std__info-copy">
                <dt className="eyebrow std__info-label">{saveTheDate.whereLabel}</dt>
                <dd className="std__info-value">{wedding.venue}</dd>
                <dd className="std__info-sub">{wedding.city}</dd>
              </div>
            </div>
          </dl>

          <button
            type="button"
            className="std__info-prompt"
            onClick={handleRevealInfo}
            tabIndex={isInfoRevealed ? -1 : 0}
            aria-expanded={isInfoRevealed}
            aria-controls="std-info"
            aria-hidden={isInfoRevealed || undefined}
            aria-label="Touch to reveal the wedding date and venue"
          >
            <span className="std__info-prompt-icon" aria-hidden="true">
              <Hand size={20} strokeWidth={1.5} />
            </span>
            <span className="std__info-prompt-title">Touch to reveal</span>
            <span className="std__info-prompt-sub">
              {saveTheDate.whenLabel} &amp; {saveTheDate.whereLabel}
            </span>
          </button>
        </div>

        <p className="std__note">
          <span className="std__note-ornament" aria-hidden="true" />
          {saveTheDate.note}
          <span className="std__note-ornament" aria-hidden="true" />
        </p>
      </div>
    </section>
  );
}
