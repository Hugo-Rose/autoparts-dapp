import { useCallback, useEffect, useRef, useState } from "react";

interface AsyncState<T> {
  data?: T;
  error?: unknown;
  done: boolean;
}

/**
 * Runs `fn` whenever `key` changes; `refresh()` runs it again (e.g. after a
 * transaction). `key` summarizes what `fn` reads (wallet, address...). The
 * previous result stays visible while a new one loads.
 */
export function useAsync<T>(fn: () => Promise<T>, key: string) {
  const [state, setState] = useState<AsyncState<T>>({ done: false });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);

  useEffect(() => {
    fnRef.current = fn;
  });

  useEffect(() => {
    let cancelled = false;
    fnRef.current().then(
      (data) => {
        if (!cancelled) setState({ data, done: true });
      },
      (error) => {
        if (!cancelled) setState({ error, done: true });
      }
    );
    return () => {
      cancelled = true;
    };
  }, [key, tick]);

  const refresh = useCallback(() => setTick((t) => t + 1), []);
  return { data: state.data, error: state.error, loading: !state.done, refresh };
}
