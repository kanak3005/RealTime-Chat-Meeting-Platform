//Purpose: Join ke baad ki saari screens (joining, failed, disconnected, aur asli room). Flow useMeetingSession chalata hai; yahan sirf decide hota hai ki kaunsi screen dikhani hai. Disconnect ka kaaran (ended, duplicate, removed, other) alag card aur alag buttons deta hai.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button.jsx";
import AudioRenderer from "./AudioRenderer.jsx";
import ControlBar from "./ControlBar.jsx";
import DevicePicker from "./DevicePicker.jsx";
import RoomHeader from "./RoomHeader.jsx";
import RoomMessage from "./RoomMessage.jsx";
import RoomView from "./RoomView.jsx";
import useMeetingSession from "../../hooks/useMeetingSession.js";

const END_CARDS = {
  ended: {
    title: "The meeting has ended",
    text: "The host ended this meeting for everyone.",
    canRejoin: false,
  },
  duplicate: {
    title: "You joined from another tab or device",
    text: "This session was closed because your account entered the same meeting somewhere else.",
    canRejoin: true,
  },
  removed: {
    title: "You were removed from the meeting",
    text: "The host removed you from this meeting.",
    canRejoin: false,
  },
};

export default function RoomSession({ code, prefs }) {
  const navigate = useNavigate();
  const session = useMeetingSession(code, prefs);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { room, meeting } = session;

  async function handleLeave() {
    await session.leave();
    navigate("/dashboard");
  }

  function handleEnd() {
    if (window.confirm("End the meeting for everyone?")) session.end();
  }

  const backButton = (
    <Button variant="outline" to="/dashboard">
      Back to dashboard
    </Button>
  );

  if (session.leaving) return <RoomMessage loading title="Leaving..." />;

  if (session.phase === "joining") {
    return (
      <RoomMessage
        loading
        title="Joining the meeting..."
        text="Getting your seat and connecting to the room."
      />
    );
  }

  if (session.phase === "failed") {
    return (
      <RoomMessage title="Couldn't join" text={session.joinError}>
        <Button onClick={session.retry}>Try again</Button>
        {backButton}
      </RoomMessage>
    );
  }

  if (room.status === "error") {
    return (
      <RoomMessage
        title="Connection failed"
        text={session.roomError || "Could not connect to the room."}
      >
        <Button onClick={session.retry}>Try again</Button>
        {backButton}
      </RoomMessage>
    );
  }

  if (room.status === "disconnected") {
    const card = END_CARDS[room.disconnectKind];
    if (card) {
      return (
        <RoomMessage title={card.title} text={card.text}>
          {card.canRejoin && <Button onClick={session.retry}>Rejoin</Button>}
          {backButton}
        </RoomMessage>
      );
    }
    return (
      <RoomMessage
        title="You were disconnected"
        text={session.disconnectMessage || "The connection to the room was closed."}
      >
        <Button onClick={session.retry}>Rejoin</Button>
        {backButton}
      </RoomMessage>
    );
  }

  const local = room.participants.find((participant) => participant.isLocal);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3">
      <AudioRenderer participants={room.participants} />

      <RoomHeader
        title={meeting.title}
        code={meeting.meetingCode || code}
        status={room.status}
        count={room.participants.length}
      />

      {room.status === "reconnecting" && (
        <p role="status" className="rounded-xl bg-marigold/20 px-4 py-2 text-sm text-charcoal">
          Connection lost. Trying to reconnect...
        </p>
      )}
      {session.mediaMessage && (
        <p role="alert" className="rounded-xl bg-marigold/20 px-4 py-2 text-sm text-charcoal">
          {session.mediaMessage}
        </p>
      )}
      {session.actionError && (
        <p role="alert" className="rounded-xl bg-terracotta/10 px-4 py-2 text-sm text-terracotta-dark">
          {session.actionError}
        </p>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        <RoomView participants={room.participants} />
      </div>

      <ControlBar
        micOn={Boolean(local?.micOn)}
        cameraOn={Boolean(local?.cameraOn)}
        canControl={room.status === "connected"}
        isHost={session.isHost}
        ending={session.ending}
        onToggleMic={() => room.toggle("microphone")}
        onToggleCamera={() => room.toggle("camera")}
        onOpenSettings={() => setSettingsOpen(true)}
        onLeave={handleLeave}
        onEnd={handleEnd}
      />

      {settingsOpen && (
        <DevicePicker
          activeDevices={room.activeDevices}
          onSwitch={room.switchDevice}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </section>
  );
}