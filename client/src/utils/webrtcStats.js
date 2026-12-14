//Purpose: getStats() ki report (Map jaisi) se sirf kaam ke numbers nikalta hai. Sender side: bytes, resolution, fps, RTT, aur jeeta hua network path (host/srflx/relay). Receiver side: packet loss, jitter, decoded frames. Pure functions hain, isliye test karna aasan hai.
function findByType(report, type, kind) {
  for (const stat of report.values()) {
    if (stat.type !== type) continue;
    if (!kind || (stat.kind ?? stat.mediaType) === kind) return stat;
  }
  return null;
}

function findSelectedPair(report) {
  const transport = findByType(report, "transport");
  if (transport?.selectedCandidatePairId) {
    return report.get(transport.selectedCandidatePairId) ?? null;
  }
  for (const stat of report.values()) {
    if (
      stat.type === "candidate-pair" &&
      stat.state === "succeeded" &&
      (stat.selected || stat.nominated)
    ) {
      return stat;
    }
  }
  return null;
}

export function readSenderStats(report) {
  const outbound = findByType(report, "outbound-rtp", "video");
  const pair = findSelectedPair(report);
  const local = pair ? report.get(pair.localCandidateId) : null;
  const remote = pair ? report.get(pair.remoteCandidateId) : null;

  return {
    bytesSent: outbound?.bytesSent ?? 0,
    frameWidth: outbound?.frameWidth ?? null,
    frameHeight: outbound?.frameHeight ?? null,
    fps: outbound?.framesPerSecond ?? null,
    rttMs:
      pair?.currentRoundTripTime != null
        ? Math.round(pair.currentRoundTripTime * 1000)
        : null,
    localType: local?.candidateType ?? null,
    remoteType: remote?.candidateType ?? null,
    protocol: local?.protocol ?? null,
  };
}

export function readReceiverStats(report) {
  const inbound = findByType(report, "inbound-rtp", "video");

  return {
    packetsReceived: inbound?.packetsReceived ?? null,
    packetsLost: inbound?.packetsLost ?? null,
    jitterMs:
      inbound?.jitter != null ? Math.round(inbound.jitter * 1000) : null,
    framesDecoded: inbound?.framesDecoded ?? null,
  };
}