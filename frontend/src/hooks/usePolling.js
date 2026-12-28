import { useCallback, useEffect, useRef } from 'react';

/**
 * Runs `load` now and then every `ms`, skipping while the tab is hidden.
 * Returns a function that runs it immediately.
 */
export default function usePolling(load, ms, enabled = true) {
  const latest = useRef(load);
  latest.current = load;

  const run = useCallback(() => latest.current(), []);

  useEffect(() => {
    if (!enabled) return undefined;
    run();
    const tick = () => {
      if (!document.hidden) run();
    };
    const timer = setInterval(tick, ms);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [run, ms, enabled]);

  return run;
}
