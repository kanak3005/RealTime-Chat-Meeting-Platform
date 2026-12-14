//Purpose: getStats() ke numbers ko cards mein dikhata hai. Path card batata hai ki media kis raste se ja raha hai: host = seedha local, srflx = STUN ke public address se, relay = TURN server se.
const show = (value, suffix = "") =>
  value == null ? "-" : `${value}${suffix}`;

function Item({ label, value }) {
  return (
    <div className="rounded-xl bg-cream p-3">
      <dt className="text-xs text-charcoal/60">{label}</dt>
      <dd className="mt-0.5 break-words font-mono text-sm font-semibold">
        {value}
      </dd>
    </div>
  );
}

export default function StatsPanel({ stats }) {
  if (!stats) {
    return (
      <p className="text-sm text-charcoal/60">
        Live numbers appear after the peers connect.
      </p>
    );
  }

  const { sender, receiver, kbps } = stats;
  const size = sender.frameWidth
    ? `${sender.frameWidth} x ${sender.frameHeight}`
    : null;
  const path = sender.localType
    ? `${sender.localType} to ${sender.remoteType ?? "?"} (${sender.protocol ?? "?"})`
    : null;

  return (
    <dl className="grid grid-cols-2 gap-3">
      <Item label="Bitrate sent" value={show(kbps, " kbps")} />
      <Item label="Frame size sent" value={show(size)} />
      <Item label="Frames per second" value={show(sender.fps && Math.round(sender.fps), " fps")} />
      <Item label="Round-trip time" value={show(sender.rttMs, " ms")} />
      <Item label="Network path" value={show(path)} />
      <Item label="Packets lost" value={show(receiver.packetsLost)} />
      <Item label="Jitter" value={show(receiver.jitterMs, " ms")} />
      <Item label="Frames decoded" value={show(receiver.framesDecoded)} />
    </dl>
  );
}