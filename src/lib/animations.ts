import type { Transition, Variants } from "framer-motion";

/**
 * Shared Framer Motion configuration.
 * Centralising easings/variants keeps motion consistent and makes the 60fps
 * intent explicit: we animate transform/opacity only (GPU-friendly), never
 * layout-triggering properties on the hot path.
 */

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const SPRING_SOFT: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 26,
};

export const EASE_OUT: Transition = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1], // easeOutExpo-ish
};

/** Fade + lift, used for view/panel mounts. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: EASE_OUT },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18 } },
};

/** Stagger container for lists of cards/pins. */
export const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: EASE_OUT },
};

/** A data packet sliding along a wire from source x to target x. */
export const packetTravel = (fromX: number, toX: number): Variants => ({
  idle: { x: fromX, opacity: 0, scale: 0.8 },
  travel: {
    x: toX,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.9, ease: "linear" },
  },
});
