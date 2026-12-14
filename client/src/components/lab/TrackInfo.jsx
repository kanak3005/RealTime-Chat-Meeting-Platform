//Purpose: Stream ke har track ki asli details dikhata hai (kind, label, readyState, enabled, muted, getSettings). Isse "stream = tracks ka bundle" aankhon se dikhta hai. Parent har toggle par re-render hota hai, isliye enabled apne aap fresh dikhta hai.
function describeSettings(track) {
  const settings = track.getSettings();
  if (track.kind === "video") {
    return `${settings.width ?? "?"} x ${settings.height ?? "?"} at ${Math.round(settings.frameRate ?? 0)} fps`;
  }
  const flag = (value) => (value ? "on" : "off");
  return `${settings.sampleRate ?? "?"} Hz, echo cancellation ${flag(settings.echoCancellation)}, noise suppression ${flag(settings.noiseSuppression)}`;
}

export default function TrackInfo({ stream }) {
  if (!stream) {
    return (
      <p className="text-sm text-charcoal/60">
        Start the test to see the tracks the browser gave you.
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {stream.getTracks().map((track) => (
        <li key={track.id} className="rounded-xl bg-cream p-3 text-sm">
          <p className="font-semibold capitalize">{track.kind} track</p>
          <p className="mt-0.5 break-words text-charcoal/70">{track.label}</p>
          <p className="mt-1 text-charcoal/70">{describeSettings(track)}</p>
          <p className="mt-1 text-charcoal/70">
            state: {track.readyState}, enabled: {String(track.enabled)}, muted:{" "}
            {String(track.muted)}
          </p>
        </li>
      ))}
    </ul>
  );
}