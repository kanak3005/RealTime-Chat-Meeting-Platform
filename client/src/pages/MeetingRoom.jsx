//Purpose: Real meeting room page (/dashboard/room/:code). Flow useMeetingSession chalata hai; yahan sirf decide hota hai ki kaunsi screen dikhani hai.
import { useNavigate, useParams } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import AudioRenderer from "../components/room/AudioRenderer.jsx";
import ControlBar from "../components/room/ControlBar.jsx";
import RoomHeader from "../components/room/RoomHeader.jsx";
import RoomMessage from "../components/room/RoomMessage.jsx";
import RoomView from "../components/room/RoomView.jsx";
import useMeetingSession from "../hooks/useMeetingSession.js";

export default function MeetingRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const session = useMeetingSession(code);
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
    <section className="flex min-h-[80dvh] flex-col gap-4">
      <AudioRenderer participants={room.participants} />

      <RoomHeader
        title={meeting.title}
        code={meeting.meetingCode || code}
        status={room.status}
        count={room.participants.length}
      />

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

      <div className="flex-1">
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
        onLeave={handleLeave}
        onEnd={handleEnd}
      />
    </section>
  );
}