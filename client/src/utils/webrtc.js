//Purpose: WebRTC ke chhote helpers. STUN_SERVERS public address pata karne ke liye hai (TURN nahi). createCandidateQueue us candidate ko rok kar rakhta hai jo remote description se pehle aa jaye, kyunki tab addIceCandidate error deta hai.
export const STUN_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];

export const isWebRtcSupported = () =>
  typeof RTCPeerConnection !== "undefined";

export function createCandidateQueue(peer) {
  const waiting = [];

  return {
    add(candidate) {
      if (peer.remoteDescription) return peer.addIceCandidate(candidate);
      waiting.push(candidate);
      return Promise.resolve();
    },
    async flush() {
      while (waiting.length) {
        await peer.addIceCandidate(waiting.shift());
      }
    },
  };
}