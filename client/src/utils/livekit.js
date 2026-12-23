//Purpose: LiveKit ka shared config aur chhote helpers. ROOM_OPTIONS (simulcast, adaptiveStream, dynacast), woh events jin par participants list refresh hoti hai, connection state ko simple status mein badalna, aur participant ka plain snapshot (React state mein LiveKit ke live objects nahi rakhte).
import { ConnectionState, DisconnectReason, RoomEvent, Track } from "livekit-client";

export const ROOM_OPTIONS = {
  adaptiveStream: true,
  dynacast: true,
  publishDefaults: { simulcast: true },
};

export const REFRESH_EVENTS = [
  RoomEvent.ParticipantConnected,
  RoomEvent.ParticipantDisconnected,
  RoomEvent.TrackSubscribed,
  RoomEvent.TrackUnsubscribed,
  RoomEvent.TrackMuted,
  RoomEvent.TrackUnmuted,
  RoomEvent.LocalTrackPublished,
  RoomEvent.LocalTrackUnpublished,
  RoomEvent.ActiveSpeakersChanged,
];

export const toStatus = (state) => {
  switch (state) {
    case ConnectionState.Connected:
      return "connected";
    case ConnectionState.Reconnecting:
    case ConnectionState.SignalReconnecting:
      return "reconnecting";
    case ConnectionState.Connecting:
      return "connecting";
    default:
      return "disconnected";
  }
};

export const toParticipantSnapshot = (participant) => {
  const camera = participant.getTrackPublication(Track.Source.Camera);
  const microphone = participant.getTrackPublication(Track.Source.Microphone);
  return {
    identity: participant.identity,
    name: participant.name || participant.identity,
    isLocal: participant.isLocal,
    isSpeaking: participant.isSpeaking,
    videoTrack: camera?.track ?? null,
    audioTrack: participant.isLocal ? null : microphone?.track ?? null,
    cameraOn: Boolean(camera?.track) && !camera.isMuted,
    micOn: Boolean(microphone) && !microphone.isMuted,
  };
};

const REASON_MESSAGES = {
  ROOM_DELETED: "The host ended the meeting.",
  DUPLICATE_IDENTITY: "You joined from another tab or device, so this one was disconnected.",
  PARTICIPANT_REMOVED: "You were removed from the meeting.",
  CLIENT_INITIATED: "You left the meeting.",
  SERVER_SHUTDOWN: "The media server shut down.",
  JOIN_FAILURE: "Could not join the room.",
};

export const describeDisconnectReason = (reason) => {
  const name = DisconnectReason[reason];
  return REASON_MESSAGES[name] ?? `Disconnected (${name ?? "unknown reason"}).`;
};