//Purpose: Room ka upar wala hissa: title, connection status, participants ki ginti aur meeting code copy button.
import { useState } from "react";
import { Check, Copy, Users } from "lucide-react";
import Button from "../ui/Button.jsx";

const TONES = {
  connected: "bg-lagoon/15 text-lagoon-dark",
  connecting: "bg-marigold/20 text-charcoal",
  reconnecting: "bg-marigold/20 text-charcoal",
};
const DEFAULT_TONE = "bg-terracotta/10 text-terracotta-dark";

export default function RoomHeader({ title, code, status, count }) {
  const [copied, setCopied] = useState(false);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <header className="flex flex-wrap items-center gap-3">
      <h1 className="text-xl font-semibold text-charcoal">{title}</h1>
      <span
        className={`rounded-full px-3 py-1 text-xs font-medium ${TONES[status] || DEFAULT_TONE}`}
      >
        {status}
      </span>
      <span className="flex items-center gap-1 text-sm text-charcoal/70">
        <Users size={16} />
        {count}
      </span>
      <Button variant="outline" size="sm" className="ml-auto" onClick={copyCode}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
        <span className="font-mono">{code}</span>
      </Button>
    </header>
  );
}