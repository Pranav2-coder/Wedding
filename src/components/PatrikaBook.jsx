import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, BookOpen } from 'lucide-react';
import { coupleMonogram, weddingData } from '../data/weddingData.js';
import { getWeddingDateInfo } from '../lib/calendar.js';
import { gsap } from '../lib/motion.js';
import FloralDecoration from './FloralDecoration.jsx';
import './PatrikaBook.css';

/**
 * Interactive wedding patrika booklet.
 * - Closed cover by default
 * - Opens with 3D cover rotation
 * - Page turning forward/backward
 * - Close interaction
 * - Mouse + touch (buttons + swipe)
 */
export default function PatrikaBook({ reducedMotion = false }) {
  const { partnerOne, partnerTwo, invitation, intro, wedding, patrika } = weddingData;
  const dateInfo = getWeddingDateInfo(wedding.isoDate);
  const namesLabel = `${partnerOne.firstName} & ${partnerTwo.firstName}`;

  // Build pages: keep existing invitation content intact, then add configured patrika pages.
  const pages = useMemo(() => {
    const base = [
      {
        kicker: invitation?.eyebrow || intro?.eyebrow || 'Together with our families',
        title: namesLabel,
        body:
          intro?.message ||
          'Two souls, two families, one beautiful beginning. With hearts full of love and gratitude, we ask for your blessings as we step into our forever.',
        signature: `${dateInfo.long} · ${wedding.venue}, ${wedding.city}`,
      },
      {
        kicker: 'The auspicious union',
        title: invitation?.title || 'Wedding Invitation',
        body:
          intro?.unionLine ||
          'We joyfully invite you to celebrate the union of two hearts as we tie the sacred knot.',
        signature: `${wedding.time}`,
      },
    ];
    const extra = Array.isArray(patrika?.pages) ? patrika.pages : [];
    return [...base, ...extra];
  }, [invitation?.eyebrow, invitation?.title, intro?.eyebrow, intro?.message, intro?.unionLine, namesLabel, patrika?.pages, dateInfo.long, wedding.venue, wedding.city, wedding.time]);

  const [isOpen, setIsOpen] = useState(false);
  const [pageIndex, setPageIndex] = useState(0); // 0-based spread index
  const [turnDir, setTurnDir] = useState(null); // 'next' | 'prev' | null
  const shellRef = useRef(null);
  const coverRef = useRef(null);
  const pageRef = useRef(null);
  const touchRef = useRef({ x: 0, y: 0, active: false });

  const total = pages.length;
  const safeIndex = Math.min(pageIndex, Math.max(0, total - 1));
  const current = pages[safeIndex];

  const openBook = () => {
    if (isOpen) return;
    setIsOpen(true);
    setPageIndex(0);
    setTurnDir(null);
    const shell = shellRef.current;
    const cover = coverRef.current;
    if (!shell || !cover) return;
    const sheets = shell.querySelectorAll('.book__page-sheet');
    gsap.killTweensOf([cover, sheets]);
    if (reducedMotion) {
      gsap.set(cover, { rotateY: -168, transformOrigin: '0% 50%' });
      gsap.set(sheets, { autoAlpha: 1, y: 0, x: 0, rotationY: 0 });
      return;
    }
    gsap.timeline()
      .fromTo(cover, { rotateY: 0 }, { rotateY: -168, duration: 1.05, ease: 'power3.inOut', transformOrigin: '0% 50%' })
      .fromTo(sheets, { autoAlpha: 0, y: 10, x: 0, rotationY: 0 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, 0.35);
  };

  const closeBook = () => {
    if (!isOpen) return;
    const shell = shellRef.current;
    const cover = coverRef.current;
    const finish = () => {
      setIsOpen(false);
      setPageIndex(0);
      setTurnDir(null);
      if (cover) gsap.set(cover, { clearProps: 'transform' });
      if (shell) gsap.set(shell.querySelectorAll('.book__page-sheet'), { clearProps: 'opacity,visibility,transform' });
    };
    if (reducedMotion || !shell || !cover) {
      finish();
      return;
    }
    const sheets = shell.querySelectorAll('.book__page-sheet');
    gsap.killTweensOf([cover, sheets]);
    gsap.timeline({ onComplete: finish })
      .to(sheets, { autoAlpha: 0, y: 8, duration: 0.2, ease: 'power1.in' }, 0)
      .to(cover, { rotateY: 0, duration: 0.85, ease: 'power3.inOut', transformOrigin: '0% 50%' }, 0.05);
  };

  const animatePageTurn = (direction, nextIndex) => {
    const sheet = pageRef.current;
    if (reducedMotion || !sheet) {
      setPageIndex(nextIndex);
      setTurnDir(null);
      return;
    }
    setTurnDir(direction);
    const outX = direction === 'next' ? -24 : 24;
    const inX = direction === 'next' ? 24 : -24;
    const rot = direction === 'next' ? -6 : 6;
    gsap.killTweensOf(sheet);
    gsap.timeline({
      onComplete: () => {
        setTurnDir(null);
      },
    })
      .to(sheet, { autoAlpha: 0, x: outX, rotationY: rot, duration: 0.22, ease: 'power2.in' })
      .add(() => setPageIndex(nextIndex))
      .fromTo(sheet, { autoAlpha: 0, x: inX, rotationY: -rot }, { autoAlpha: 1, x: 0, rotationY: 0, duration: 0.34, ease: 'power2.out' });
  };

  const goNext = () => {
    if (!isOpen || safeIndex >= total - 1) return;
    animatePageTurn('next', safeIndex + 1);
  };
  const goPrev = () => {
    if (!isOpen || safeIndex <= 0) return;
    animatePageTurn('prev', safeIndex - 1);
  };

  const onTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchRef.current = { x: t.clientX, y: t.clientY, active: true };
  };
  const onTouchEnd = (e) => {
    if (!touchRef.current.active) return;
    const t = e.changedTouches?.[0];
    touchRef.current.active = false;
    if (!t || !isOpen) return;
    const dx = t.clientX - touchRef.current.x;
    const dy = t.clientY - touchRef.current.y;
    if (Math.abs(dx) < 36 || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  // Cleanup any tweens on unmount
  useEffect(() => {
    const shell = shellRef.current;
    return () => {
      if (shell) gsap.killTweensOf(shell.querySelectorAll('*'));
    };
  }, []);

  const coverTitle = patrika?.coverTitle || 'Wedding Patrika';
  const coverSubtitle = patrika?.coverSubtitle || 'A humble invitation';
  const openHint = patrika?.openHint || 'Tap to open the patrika';

  return (
    <div className={`patrika ${isOpen ? 'is-open' : ''}`} ref={shellRef} data-tour="patrika">
      <div className="book" aria-label="Wedding patrika booklet">
        <div className="book__shadow" aria-hidden="true" />

        <div className="book__inner">
          {/* Back cover / inside base */}
          <div className="book__base" aria-hidden="true">
            <div className="book__base-paper" />
          </div>

          {/* Inside page */}
          <div className="book__page" aria-hidden={!isOpen}>
            <div className="book__page-sheet grain" ref={pageRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
              <div className="book__page-frame" aria-hidden="true" />
              <div className="book__page-top">
                <span className="book__page-kicker">{current?.kicker}</span>
                <p className="book__page-count" aria-label={`Page ${safeIndex + 1} of ${total}`}>
                  {safeIndex + 1} / {total}
                </p>
              </div>
              <h3 className="book__page-title">{current?.title}</h3>
              <FloralDecoration variant="divider" className="book__page-divider" />
              <p className="book__page-body">{current?.body}</p>
              <p className="book__page-signature script">{current?.signature}</p>
              <div className="book__page-corner book__page-corner--bl" aria-hidden="true">
                <FloralDecoration variant="card-corner" className="book__corner-art" />
              </div>
              <div className="book__page-corner book__page-corner--br" aria-hidden="true">
                <FloralDecoration variant="card-corner" className="book__corner-art" />
              </div>
            </div>

            <div className="book__controls">
              <button type="button" className="book__ctrl" onClick={goPrev} disabled={!isOpen || safeIndex === 0 || turnDir !== null} aria-label={patrika?.prevLabel || 'Previous page'}>
                <ChevronLeft size={18} />
              </button>
              <span className="book__ctrl-hint" aria-hidden="true">
                <BookOpen size={14} />
                <span>{isOpen ? 'Turn the page' : ''}</span>
              </span>
              <button type="button" className="book__ctrl" onClick={goNext} disabled={!isOpen || safeIndex >= total - 1 || turnDir !== null} aria-label={patrika?.nextLabel || 'Next page'}>
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Front cover (3D rotating) */}
          <button
            type="button"
            className="book__cover"
            ref={coverRef}
            onClick={openBook}
            aria-label={isOpen ? `${coverTitle} is open` : `Open ${coverTitle}`}
            aria-expanded={isOpen}
            disabled={isOpen}
          >
            <div className="book__cover-face book__cover-face--front grain">
              <div className="book__cover-frame" aria-hidden="true" />
              <div className="book__cover-arch" aria-hidden="true" />
              <FloralDecoration variant="sprig" className="book__cover-sprig book__cover-sprig--tl" />
              <FloralDecoration variant="sprig" flip className="book__cover-sprig book__cover-sprig--tr" />
              <p className="book__cover-invocation">{weddingData.invocation}</p>
              <p className="eyebrow book__cover-eyebrow">{coverSubtitle}</p>
              <p className="book__cover-monogram script" aria-hidden="true">{coupleMonogram}</p>
              <h3 className="book__cover-title">{coverTitle}</h3>
              <FloralDecoration variant="divider" className="book__cover-divider" />
              <p className="book__cover-names">{namesLabel}</p>
              <p className="book__cover-date">{dateInfo.longNoWeekday}</p>
              <p className="book__cover-venue">{wedding.cityShort}</p>
              <div className="book__cover-florals" aria-hidden="true">
                <FloralDecoration variant="garland" className="book__cover-garland" />
              </div>
              <span className="book__cover-hint">
                <span className="book__cover-hint-dot" aria-hidden="true" />
                {openHint}
              </span>
            </div>
            <div className="book__cover-face book__cover-face--back" aria-hidden="true">
              <div className="book__cover-back-inner">
                <FloralDecoration variant="divider" className="book__cover-back-mark" />
              </div>
            </div>
          </button>
        </div>

        {isOpen && (
          <button type="button" className="book__close" onClick={closeBook} aria-label={patrika?.closeLabel || 'Close patrika'}>
            <X size={16} />
            <span>Close book</span>
          </button>
        )}
      </div>
    </div>
  );
}
