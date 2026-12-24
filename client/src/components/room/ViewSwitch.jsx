//Purpose: Grid aur Speaker layout ke beech switch karne wala chhota toggle.
import { LayoutGrid, User } from "lucide-react";

const OPTIONS = [
  { id: "grid", label: "Grid", Icon: LayoutGrid },
  { id: "speaker", label: "Speaker", Icon: User },
];

export default function ViewSwitch({ mode, onChange }) {
  return (
    <div
      role="group"
      aria-label="Room layout"
      className="inline-flex rounded-full border border-sand bg-cream p-1"
    >
      {OPTIONS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === id ? "bg-charcoal text-ivory" : "text-charcoal/70 hover:bg-sand"
          }`}
        >
          <Icon size={16} />
          {label}
        </button>
      ))}
    </div>
  );
}