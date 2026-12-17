import { useEffect, useRef, useState } from 'react';
import { weddingData } from '../data/weddingData.js';
import './BackgroundMusic.css';

export default function BackgroundMusic({ phase }) {
  const { music } = weddingData;
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const attemptedRef = useRef(false);
  const userPausedRef = useRef(false);

  const src = music?.src?.trim();

  useEffect(() => {
    if (!src || !music?.autoplayOnOpen) return;
    if (phase !== 'opening' || attemptedRef.current || userPausedRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    attemptedRef.current = true;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => setPlaying(true))
        .catch(() => {
          // Browser blocked playback or source missing; manual control remains available.
          setPlaying(false);
        });
    }
  }, [phase, src, music]);

  if (!src) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      userPausedRef.current = true;
      setPlaying(false);
      return;
    }
    try {
      await audio.play();
      userPausedRef.current = false;
      setPlaying(true);
    } catch {
      setPlaying(false);
    }
  };

  return (
    <div className="bg-music">
      <audio ref={audioRef} src={src} loop={music?.loop !== false} preload="none" />
      <button
        type="button"
        className="bg-music__btn"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? 'Pause background music' : 'Play background music'}
        title={playing ? 'Pause music' : 'Play music'}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="bg-music__icon">
            <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M15 9a4 4 0 0 1 0 6M18.5 5.5a8 8 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="bg-music__icon">
            <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="m16 9 5 5M21 9l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
        <span className="bg-music__label">{playing ? 'Music on' : 'Music off'}</span>
      </button>
    </div>
  );
}
