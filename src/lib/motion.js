import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Shared timing (seconds) for the choreographed opening experience. */
export const TIMING = {
  /** When the cover starts lifting, measured from the moment of the click. */
  liftDelay: 0.66,
  /** How long the cover takes to swing open. */
  liftDuration: 1.05,
  /** Quick cross-fade used when the visitor prefers reduced motion. */
  reduced: 0.5,
};

export { gsap, ScrollTrigger };
