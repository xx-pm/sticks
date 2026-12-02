import { useCallback, useEffect, useRef } from "react";

// Debounced save. The initial value is not saved, and saves run strictly one after another.
export function useAutosave<T>(
  value: T | null,
  save: (value: T) => Promise<void>,
  delay = 400,
): { flush: () => Promise<void> } {
  const latest = useRef<T | null>(null);
  const dirty = useRef(false);
  const seenInitial = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const flush = useCallback((): Promise<void> => {
    window.clearTimeout(timer.current);
    if (dirty.current && latest.current !== null) {
      const next = latest.current;
      dirty.current = false;
      queue.current = queue.current.then(() => save(next)).catch(console.error);
    }
    return queue.current;
  }, [save]);

  useEffect(() => {
    if (value === null) return;
    latest.current = value;
    if (!seenInitial.current) {
      seenInitial.current = true;
      return;
    }
    dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flush(), delay);
  }, [value, delay, flush]);

  return { flush };
}
