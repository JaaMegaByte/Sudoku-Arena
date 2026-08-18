import { useEffect, useRef } from 'react';

/** Runs `callback` every `delayMs` while `active` is true. */
export function useInterval(callback: () => void, delayMs: number, active: boolean) {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => savedCallback.current(), delayMs);
    return () => clearInterval(id);
  }, [delayMs, active]);
}
