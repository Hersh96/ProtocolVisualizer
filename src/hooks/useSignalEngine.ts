import { useCallback, useEffect, useRef, useState } from "react";

export interface SignalEngineOptions {
  /** Number of discrete clock cycles / bit-slots in the sequence. */
  totalCycles: number;
  /** Playback rate in cycles per second. */
  hz?: number;
  /** Restart from 0 when the end is reached. */
  loop?: boolean;
  /** Start playing immediately on mount. */
  autoPlay?: boolean;
}

export interface SignalEngine {
  /** Continuous position in [0, totalCycles]; use for smooth packet motion. */
  position: number;
  /** Floored active cycle index; use to highlight the current bit. */
  index: number;
  /** Normalised progress in [0, 1] for sliders/progress bars. */
  progress: number;
  isPlaying: boolean;
  speed: number;
  totalCycles: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  /** Jump to an absolute cycle position (used by the timeline scrubber). */
  seek: (cycle: number) => void;
  setSpeed: (hz: number) => void;
}

/**
 * Frame-driven clock engine shared by every protocol view.
 *
 * Design notes:
 *  - A single requestAnimationFrame loop advances a ref (no per-frame React
 *    state churn beyond the one position value we actually render), keeping the
 *    animation at a smooth 60fps even during continuous playback.
 *  - `position` is a float so packets glide; `index` is floored so the active
 *    bit highlight snaps cleanly to one slot.
 *  - Scrubbing pauses playback and writes straight to the position ref.
 */
export function useSignalEngine({
  totalCycles,
  hz = 1.5,
  loop = true,
  autoPlay = false,
}: SignalEngineOptions): SignalEngine {
  const [position, setPosition] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [speed, setSpeedState] = useState(hz);

  const positionRef = useRef(0);
  const speedRef = useRef(hz);
  const playingRef = useRef(autoPlay);
  const loopRef = useRef(loop);
  const totalRef = useRef(totalCycles);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  // Keep refs in sync with the latest props/state without retriggering the loop.
  speedRef.current = speed;
  playingRef.current = isPlaying;
  loopRef.current = loop;
  totalRef.current = totalCycles;

  const commit = useCallback((next: number) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  useEffect(() => {
    const tick = (ts: number) => {
      rafRef.current = requestAnimationFrame(tick);
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;

      if (!playingRef.current) return;

      let next = positionRef.current + dt * speedRef.current;
      const max = totalRef.current;
      if (next >= max) {
        if (loopRef.current) {
          next = next % max;
        } else {
          next = max;
          playingRef.current = false;
          setIsPlaying(false);
        }
      }
      positionRef.current = next;
      setPosition(next);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, []);

  const play = useCallback(() => {
    // Restart from the top if we were parked at the end (non-loop case).
    if (positionRef.current >= totalRef.current) commit(0);
    lastTsRef.current = null;
    setIsPlaying(true);
  }, [commit]);

  const pause = useCallback(() => setIsPlaying(false), []);
  const toggle = useCallback(() => {
    if (playingRef.current) {
      setIsPlaying(false);
    } else {
      if (positionRef.current >= totalRef.current) commit(0);
      lastTsRef.current = null;
      setIsPlaying(true);
    }
  }, [commit]);

  const reset = useCallback(() => {
    setIsPlaying(false);
    commit(0);
  }, [commit]);

  const seek = useCallback(
    (cycle: number) => {
      setIsPlaying(false);
      const clamped = Math.max(0, Math.min(totalRef.current, cycle));
      commit(clamped);
    },
    [commit],
  );

  const setSpeed = useCallback((next: number) => setSpeedState(next), []);

  const max = totalCycles || 1;
  return {
    position,
    index: Math.min(totalCycles - 1, Math.floor(position)),
    progress: position / max,
    isPlaying,
    speed,
    totalCycles,
    play,
    pause,
    toggle,
    reset,
    seek,
    setSpeed,
  };
}
