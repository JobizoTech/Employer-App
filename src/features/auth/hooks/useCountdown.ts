import { useEffect, useState } from 'react';

export function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (!active) {
      return;
    }
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [active]);

  return now;
}

export const secondsLeft = (startedAt: number, duration: number, now: number) =>
  Math.min(duration, Math.max(0, Math.ceil((startedAt + duration * 1000 - now) / 1000)));
