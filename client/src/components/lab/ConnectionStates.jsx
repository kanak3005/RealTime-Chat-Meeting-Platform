//Purpose: Caller aur callee ke chaar states ek table mein: signaling, ICE gathering, ICE connection, aur overall connection. Rang se pata chalta hai: connected/completed hara, failed laal.
import { cn } from "../../utils/cn";

const ROWS = [
  { key: "signaling", label: "Signaling" },
  { key: "gathering", label: "ICE gathering" },
  { key: "ice", label: "ICE connection" },
  { key: "connection", label: "Connection" },
];

const tone = (value) => {
  if (value === "connected" || value === "completed") {
    return "text-lagoon-dark";
  }
  if (value === "failed") return "text-terracotta-dark";
  return "text-charcoal";
};

export default function ConnectionStates({ states }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-charcoal/60">
          <th className="pb-2 font-medium">State</th>
          <th className="pb-2 font-medium">Caller</th>
          <th className="pb-2 font-medium">Callee</th>
        </tr>
      </thead>
      <tbody>
        {ROWS.map((row) => (
          <tr key={row.key} className="border-t border-sand/70">
            <td className="py-2 pr-2">{row.label}</td>
            <td className={cn("py-2 pr-2 font-mono", tone(states.caller[row.key]))}>
              {states.caller[row.key]}
            </td>
            <td className={cn("py-2 font-mono", tone(states.callee[row.key]))}>
              {states.callee[row.key]}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}