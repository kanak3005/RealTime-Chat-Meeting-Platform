//Purpose: Har 1 second mein collect() bulata hai aur bitrate (kbps) nikalta hai. Bitrate ek stat nahi hai: do polls ke beech bytesSent ka farq, time se bhaag dekar. Pehle poll par bitrate null rehta hai.
import { useEffect, useRef, useState } from "react";

const POLL_MS = 1000;

export default function usePeerStats(collect, active) {
  const [stats, setStats] = useState(null);
  const previous = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    previous.current = null;
    let stopped = false;

    const poll = async () => {
      const next = await collect();
      if (stopped || !next) return;

      const now = performance.now();
      const last = previous.current;
      const kbps =
        last && now > last.time
          ? Math.round(((next.sender.bytesSent - last.bytes) * 8) / (now - last.time))
          : null;
      previous.current = { bytes: next.sender.bytesSent, time: now };

      setStats({ ...next, kbps });
    };

    poll();
    const timer = setInterval(poll, POLL_MS);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [collect, active]);

  return active ? stats : null;
}