//Purpose: Phase 4 ka loopback demo. Camera chalu karo, phir Connect: ek hi page ke do RTCPeerConnection offer/answer/ICE karke connect hote hain aur video "network" se hokar dusri taraf aata hai. Sab kuch browser ke andar rehta hai, server ko kuch nahi jata. Remote video muted hai warna apni hi awaaz speakers se wapas aati.
import { Link2, Play, PhoneOff, Square } from "lucide-react";
import { useState } from "react";
import ConnectionStates from "../../components/lab/ConnectionStates.jsx";
import EventLog from "../../components/lab/EventLog.jsx";
import SdpViewer from "../../components/lab/SdpViewer.jsx";
import StatsPanel from "../../components/lab/StatsPanel.jsx";
import VideoPreview from "../../components/lab/VideoPreview.jsx";
import Button from "../../components/ui/Button.jsx";
import useLocalMedia from "../../hooks/useLocalMedia.js";
import useLoopback from "../../hooks/useLoopback.js";
import usePeerStats from "../../hooks/usePeerStats.js";

function Panel({ title, children }) {
  return (
    <section className="rounded-2xl border border-sand bg-white p-5 shadow-card">
      <h2 className="mb-3 font-display text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default function LoopbackDemo() {
  const {
    stream,
    status: mediaStatus,
    error: mediaError,
    start,
    stop,
  } = useLocalMedia();
  const loop = useLoopback();
  const [useStun, setUseStun] = useState(true);

  const cameraLive = mediaStatus === "live";
  const active = loop.status === "connecting" || loop.status === "connected";
  const stats = usePeerStats(loop.collectStats, active);
  const error = loop.error || mediaError;

  const handleStopCamera = () => {
    loop.disconnect();
    stop();
  };

  let localPlaceholder = null;
  if (mediaStatus === "requesting") localPlaceholder = "Waiting for camera permission...";
  else if (!cameraLive) localPlaceholder = "Start the camera first";

  let remotePlaceholder = null;
  if (!loop.remoteStream) {
    remotePlaceholder = active
      ? "Waiting for the remote track..."
      : "Press Connect to see the other side";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Peer connection loopback
        </h1>
        <p className="mt-1 text-charcoal/70">
          Phase 4 lab page. Two peer connections inside this page talk to each
          other, so you can watch a WebRTC connection form. Nothing is sent to
          the server.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <figure className="space-y-2">
          <VideoPreview stream={stream} placeholder={localPlaceholder} />
          <figcaption className="text-sm text-charcoal/70">
            Caller: your camera (mirrored preview)
          </figcaption>
        </figure>
        <figure className="space-y-2">
          <VideoPreview
            stream={loop.remoteStream}
            placeholder={remotePlaceholder}
            mirrored={false}
          />
          <figcaption className="text-sm text-charcoal/70">
            Callee: what arrived through the peer connection (not mirrored)
          </figcaption>
        </figure>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {cameraLive ? (
          <Button variant="outline" icon={Square} onClick={handleStopCamera}>
            Stop camera
          </Button>
        ) : (
          <Button
            icon={Play}
            loading={mediaStatus === "requesting"}
            onClick={() => start()}
          >
            Start camera
          </Button>
        )}

        {active ? (
          <Button variant="secondary" icon={PhoneOff} onClick={loop.disconnect}>
            Hang up
          </Button>
        ) : (
          <Button
            variant="secondary"
            icon={Link2}
            disabled={!cameraLive}
            onClick={() => loop.connect(stream, useStun)}
          >
            Connect
          </Button>
        )}

        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={useStun}
            disabled={active}
            onChange={(event) => setUseStun(event.target.checked)}
            className="h-4 w-4 accent-terracotta"
          />
          Use a STUN server
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl bg-terracotta/10 px-3 py-2 text-sm text-terracotta-dark"
        >
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Connection states">
          <ConnectionStates states={loop.states} />
        </Panel>
        <Panel title="Live stats">
          <StatsPanel stats={stats} />
        </Panel>
        <Panel title="Event log">
          <EventLog entries={loop.entries} />
        </Panel>
        <Panel title="Session descriptions (SDP)">
          <SdpViewer sdp={loop.sdp} />
        </Panel>
      </div>
    </div>
  );
}