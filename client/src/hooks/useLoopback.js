//Purpose: Ek hi page mein do RTCPeerConnection (caller aur callee) banata hai aur offer/answer/ICE khud pass karta hai (yahi "signaling" hai, bas function calls). Har state change aur candidate log hota hai. session counter purane async steps ko ignore karata hai, aur unmount par dono peers band ho jate hain. Camera ke tracks ye band nahi karta.
import { useCallback, useEffect, useRef, useState } from "react";
import {
  STUN_SERVERS,
  createCandidateQueue,
  isWebRtcSupported,
} from "../utils/webrtc";
import { readReceiverStats, readSenderStats } from "../utils/webrtcStats";

const MAX_LOG_LINES = 200;
const IDLE_STATES = {
  signaling: "stable",
  gathering: "new",
  ice: "new",
  connection: "new",
};

const readState = (peer) => ({
  signaling: peer.signalingState,
  gathering: peer.iceGatheringState,
  ice: peer.iceConnectionState,
  connection: peer.connectionState,
});

export default function useLoopback() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [states, setStates] = useState({
    caller: IDLE_STATES,
    callee: IDLE_STATES,
  });
  const [entries, setEntries] = useState([]);
  const [remoteStream, setRemoteStream] = useState(null);
  const [sdp, setSdp] = useState(null);

  const peersRef = useRef(null);
  const sessionRef = useRef(0);
  const startedAt = useRef(0);
  const nextId = useRef(0);

  const addEntry = useCallback((peer, text) => {
    const id = nextId.current++;
    const at = Math.round(performance.now() - startedAt.current);
    setEntries((current) => [
      ...current.slice(-(MAX_LOG_LINES - 1)),
      { id, at, peer, text },
    ]);
  }, []);

  const teardown = useCallback(() => {
    sessionRef.current += 1;
    const peers = peersRef.current;
    peersRef.current = null;
    if (peers) {
      peers.caller.close();
      peers.callee.close();
    }
  }, []);

  const disconnect = useCallback(() => {
    teardown();
    setStatus("idle");
    setError("");
    setRemoteStream(null);
    setSdp(null);
    setStates({ caller: IDLE_STATES, callee: IDLE_STATES });
  }, [teardown]);

  const connect = useCallback(
    async (stream, useStun) => {
      teardown();
      const session = sessionRef.current;
      const isCurrent = () => session === sessionRef.current;

      if (!isWebRtcSupported()) {
        setStatus("failed");
        setError("This browser does not support WebRTC.");
        return;
      }

      const config = { iceServers: useStun ? STUN_SERVERS : [] };
      const caller = new RTCPeerConnection(config);
      const callee = new RTCPeerConnection(config);
      peersRef.current = { caller, callee };
      startedAt.current = performance.now();

      setEntries([]);
      setError("");
      setSdp(null);
      setRemoteStream(null);
      setStatus("connecting");
      setStates({ caller: readState(caller), callee: readState(callee) });

      const toCallee = createCandidateQueue(callee);
      const toCaller = createCandidateQueue(caller);

      const wire = (peer, name, outbound) => {
        const refresh = () => {
          setStates((current) => ({ ...current, [name]: readState(peer) }));
        };

        peer.addEventListener("signalingstatechange", () => {
          if (!isCurrent()) return;
          addEntry(name, `signaling state: ${peer.signalingState}`);
          refresh();
        });
        peer.addEventListener("icegatheringstatechange", () => {
          if (!isCurrent()) return;
          addEntry(name, `ICE gathering: ${peer.iceGatheringState}`);
          refresh();
        });
        peer.addEventListener("iceconnectionstatechange", () => {
          if (!isCurrent()) return;
          addEntry(name, `ICE connection: ${peer.iceConnectionState}`);
          refresh();
        });
        peer.addEventListener("connectionstatechange", () => {
          if (!isCurrent()) return;
          addEntry(name, `connection: ${peer.connectionState}`);
          refresh();
          if (name !== "caller") return;
          if (peer.connectionState === "connected") setStatus("connected");
          if (peer.connectionState === "failed") {
            setStatus("failed");
            setError(
              "The connection failed. Try again, turn STUN on or off, or disable any VPN."
            );
          }
        });
        peer.addEventListener("icecandidate", ({ candidate }) => {
          if (!isCurrent()) return;
          if (!candidate) {
            addEntry(name, "no more candidates (gathering finished)");
            return;
          }
          addEntry(
            name,
            `candidate: ${candidate.type ?? "unknown"} ${candidate.protocol ?? ""}`.trim()
          );
          outbound.add(candidate).catch((err) => {
            if (isCurrent()) {
              addEntry(name, `could not add candidate: ${err.message}`);
            }
          });
        });
      };

      wire(caller, "caller", toCallee);
      wire(callee, "callee", toCaller);

      callee.addEventListener("track", (event) => {
        if (!isCurrent()) return;
        addEntry("callee", `received a ${event.track.kind} track`);
        const [remote] = event.streams;
        if (remote) setRemoteStream(remote);
      });

      try {
        stream.getTracks().forEach((track) => caller.addTrack(track, stream));

        const offer = await caller.createOffer();
        addEntry("caller", "created offer");
        await caller.setLocalDescription(offer);

        await callee.setRemoteDescription(offer);
        await toCallee.flush();

        const answer = await callee.createAnswer();
        addEntry("callee", "created answer");
        await callee.setLocalDescription(answer);

        await caller.setRemoteDescription(answer);
        await toCaller.flush();

        if (isCurrent()) setSdp({ offer: offer.sdp, answer: answer.sdp });
      } catch (err) {
        if (!isCurrent()) return;
        setStatus("failed");
        setError(err.message || "Could not set up the connection.");
      }
    },
    [teardown, addEntry]
  );

  const collectStats = useCallback(async () => {
    const peers = peersRef.current;
    if (!peers) return null;
    try {
      const [senderReport, receiverReport] = await Promise.all([
        peers.caller.getStats(),
        peers.callee.getStats(),
      ]);
      return {
        sender: readSenderStats(senderReport),
        receiver: readReceiverStats(receiverReport),
      };
    } catch {
      return null;
    }
  }, []);

  useEffect(() => teardown, [teardown]);

  return {
    status,
    error,
    states,
    entries,
    remoteStream,
    sdp,
    connect,
    disconnect,
    collectStats,
  };
}