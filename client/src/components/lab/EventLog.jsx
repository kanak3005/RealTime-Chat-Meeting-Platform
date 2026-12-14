//Purpose: Connection ke events ka timestamp wala log (kitne ms baad kya hua). Naya entry aane par apne aap neeche scroll hota hai.
import { useEffect, useRef } from "react";

export default function EventLog({ entries }) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [entries.length]);

  if (!entries.length) {
    return (
      <p className="text-sm text-charcoal/60">
        Events appear here once you press Connect.
      </p>
    );
  }

  return (
    <ol
      ref={listRef}
      className="max-h-72 space-y-1 overflow-y-auto rounded-xl bg-cream p-3 font-mono text-xs"
    >
      {entries.map((entry) => (
        <li key={entry.id} className="break-words">
          <span className="text-charcoal/50">+{entry.at} ms</span>{" "}
          <span className="font-semibold">[{entry.peer}]</span> {entry.text}
        </li>
      ))}
    </ol>
  );
}