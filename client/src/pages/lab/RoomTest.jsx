//Purpose: Phase 5.3 ka lab page (/dashboard/lab/room). Flow: code -> meetingsApi.join (seat) -> getRoomAccess (token) -> room.connect (LiveKit). Leave: LiveKit disconnect phir /leave. Host "End meeting" dabaye to server LiveKit room delete karta hai aur baaki log "host ended" reason ke saath disconnect ho jate hain. Yeh asli meeting room nahi, Phase 6 mein real UI banegi.
import { useState } from "react";
import { Mic, MicOff, PhoneOff, Square, Video, VideoOff } from "lucide-react";
import { meetingsApi } from "../../api/meetings.api";
import Button from "../../components/ui/Button.jsx";
import ParticipantTile from "../../components/lab/ParticipantTile.jsx";
import RoomJoinForm from "../../components/lab/RoomJoinForm.jsx";
import useAuth from "../../hooks/useAuth.js";
import useLivekitRoom from "../../hooks/useLivekitRoom.js";

const STATUS_STYLES = {
  connecting: "bg-marigold/20 text-charcoal",
  connected: "bg-lagoon/15 text-lagoon-dark",
  reconnecting: "bg-marigold/30 text-charcoal",
  disconnected: "bg-terracotta/15 text-terracotta-dark",
  error: "bg-terracotta/15 text-terracotta-dark",
};

export default function RoomTest() {
  const { user } = useAuth();
  const room = useLivekitRoom();
  const [code, setCode] = useState("");
  const [meeting, setMeeting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");

  const run = async (task) => {
    setBusy(true);
    setFormError("");
    try {
      await task();
    } catch (error) {
      setFormError(error.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = () =>
    run(async () => {
      const created = await meetingsApi.create({ title: "Lab room test" });
      setCode(created.meetingCode);
    });

  const handleJoin = () =>
    run(async () => {
      const joined = await meetingsApi.join(code.trim());
      const access = await meetingsApi.getRoomAccess(joined.id);
      setMeeting(joined);
      await room.connect(access);
    });

  const handleLeave = async () => {
    const meetingId = meeting?.id;
    await room.disconnect();
    setMeeting(null);
    if (meetingId) await meetingsApi.leave(meetingId).catch(() => null);
  };

  const handleEnd = async () => {
    try {
      await meetingsApi.end(meeting.id);
    } catch (error) {
      setFormError(error.message || "Could not end the meeting");
    }
  };

  if (room.status === "idle") {
    return (
      <section className="space-y-4">
        <h1 className="text-2xl font-semibold text-charcoal">Room test (LiveKit)</h1>
        <p className="max-w-xl text-sm text-charcoal/70">
          Create a test meeting, then join it. Open a second browser window with a different user and
          join with the same code to see two tiles. Use headphones to avoid echo.
        </p>
        <RoomJoinForm
          code={code}
          onCodeChange={setCode}
          onJoin={handleJoin}
          onCreate={handleCreate}
          busy={busy}
          error={formError}
        />
      </section>
    );
  }

  const local = room.participants.find((participant) => participant.isLocal);
  const isLive = room.status === "connected" || room.status === "reconnecting";
  const isHost = meeting?.host?.id === user?.id;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-charcoal">{meeting?.title ?? "Room"}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLES[room.status]}`}>
          {room.status}
        </span>
        {meeting && <span className="text-sm text-charcoal/70">code: {meeting.meetingCode}</span>}
      </div>

      {room.error && <p role="alert" className="text-sm text-terracotta-dark">{room.error}</p>}
      {room.mediaError && <p role="alert" className="text-sm text-terracotta-dark">{room.mediaError}</p>}
      {room.disconnectInfo && room.status === "disconnected" && (
        <p role="status" className="rounded-xl bg-cream p-3 text-sm text-charcoal">{room.disconnectInfo}</p>
      )}
      {formError && <p role="alert" className="text-sm text-terracotta-dark">{formError}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {room.participants.map((participant) => (
          <ParticipantTile key={participant.identity} participant={participant} />
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        {isLive && (
          <>
            <Button
              variant="outline"
              icon={local?.micOn ? Mic : MicOff}
              onClick={() => room.toggle("microphone")}
            >
              {local?.micOn ? "Mute" : "Unmute"}
            </Button>
            <Button
              variant="outline"
              icon={local?.cameraOn ? Video : VideoOff}
              onClick={() => room.toggle("camera")}
            >
              {local?.cameraOn ? "Camera off" : "Camera on"}
            </Button>
          </>
        )}
        <Button variant="danger" icon={PhoneOff} onClick={handleLeave}>
          {isLive ? "Leave" : "Back"}
        </Button>
        {isLive && isHost && (
          <Button variant="outline" icon={Square} onClick={handleEnd}>
            End meeting
          </Button>
        )}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-semibold text-charcoal">Event log</h2>
        <ul className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-sand bg-white p-3 font-mono text-xs text-charcoal">
          {room.log.map((entry) => (
            <li key={entry.id}>
              {entry.time} {entry.message}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
