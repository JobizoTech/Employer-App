import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

// Data older than this is fetched again when the screen comes back.
const STALE_AFTER = 30_000;

/**
 * Runs "refresh" when the screen is shown again, so numbers are current after
 * the employer posted a job or approved a shift on another tab.
 */
export function useRefreshOnFocus(refresh: () => void) {
  const latestRefresh = useRef(refresh);
  latestRefresh.current = refresh;
  const lastRefreshed = useRef(Date.now());

  useFocusEffect(
    useCallback(() => {
      if (Date.now() - lastRefreshed.current > STALE_AFTER) {
        lastRefreshed.current = Date.now();
        latestRefresh.current();
      }
    }, []),
  );

  /** Call this after a manual refresh, so the next focus does not repeat it. */
  return () => {
    lastRefreshed.current = Date.now();
  };
}
