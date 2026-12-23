//Purpose: Poora LiveKit room lifecycle ek hook mein. connect({url, token}) Room banata hai, events sunta hai, mic aur camera publish karta hai. Status: idle | connecting | connected | reconnecting | disconnected | error. Room sirf connect() mein banta hai (render mein nahi), aur roomRef se check hota hai ki event purane room ka to nahi. Unmount par room disconnect hota hai.
import { useCallback, useEffect, useRef, useState } from "react";
import { Room, RoomEvent } from "livekit-client";
import {
  REFRESH_EVENTS,
  ROOM_OPTIONS,
  describeDisconnectReason,
  toParticipantSnapshot,
  toStatus,
} from "../utils/livekit";

const LOG_LIMIT = 30;

export default function useLivekitRoom() {
  const roomRef = useRef(null);
  const logId = useRef(0);
  const [status, setStatus] = useState("idle");
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState("");
  const [mediaError, setMediaError] = useState("");
  const [disconnectInfo, setDisconnectInfo] = useState("");
  const [log, setLog] = useState([]);

  const addLog = useCallback((message) => {
    logId.current += 1;
    const entry = { id: logId.current, time: new Date().toLocaleTimeString(), message };
    setLog((previous) => [...previous.slice(-(LOG_LIMIT - 1)), entry]);
  }, []);

  const syncParticipants = useCallback((room) => {
    const everyone = [room.localParticipant, ...room.remoteParticipants.values()];
    setParticipants(everyone.map(toParticipantSnapshot));
  }, []);

  const connect = useCallback(
    async ({ url, token }) => {
      if (roomRef.current) return;

      const room = new Room(ROOM_OPTIONS);
      roomRef.current = room;
      const isCurrent = () => roomRef.current === room;
      const onlyIfCurrent = (handler) => (...args) => {
        if (isCurrent()) handler(...args);
      };

      REFRESH_EVENTS.forEach((event) =>
        room.on(event, onlyIfCurrent(() => syncParticipants(room)))
      );
      room.on(
        RoomEvent.ParticipantConnected,
        onlyIfCurrent((participant) => addLog(`${participant.name || participant.identity} joined`))
      );
      room.on(
        RoomEvent.ParticipantDisconnected,
        onlyIfCurrent((participant) => addLog(`${participant.name || participant.identity} left`))
      );
      room.on(
        RoomEvent.ConnectionStateChanged,
        onlyIfCurrent((state) => {
          setStatus(toStatus(state));
          addLog(`connection: ${state}`);
        })
      );
      room.on(
        RoomEvent.Disconnected,
        onlyIfCurrent((reason) => {
          const message = describeDisconnectReason(reason);
          setDisconnectInfo(message);
          addLog(message);
        })
      );
      room.on(
        RoomEvent.MediaDevicesError,
        onlyIfCurrent((mediaIssue) => setMediaError(mediaIssue.message))
      );

      setError("");
      setMediaError("");
      setDisconnectInfo("");
      setLog([]);
      setStatus("connecting");

      try {
        await room.connect(url, token);
      } catch (connectError) {
        if (isCurrent()) {
          roomRef.current = null;
          setStatus("error");
          setError(connectError.message || "Could not connect to the room");
        }
        room.disconnect();
        return;
      }

      if (!isCurrent()) {
        room.disconnect();
        return;
      }

      syncParticipants(room);

      const publish = async (label, enable) => {
        try {
          await enable();
        } catch (publishError) {
          if (isCurrent()) {
            setMediaError(`${label}: ${publishError.message || "could not start"}`);
          }
        }
      };
      await publish("Microphone", () => room.localParticipant.setMicrophoneEnabled(true));
      await publish("Camera", () => room.localParticipant.setCameraEnabled(true));
      if (isCurrent()) syncParticipants(room);
    },
    [addLog, syncParticipants]
  );

  const disconnect = useCallback(async () => {
    const room = roomRef.current;
    roomRef.current = null;
    setStatus("idle");
    setParticipants([]);
    setError("");
    setMediaError("");
    setDisconnectInfo("");
    if (room) await room.disconnect();
  }, []);

  const toggle = useCallback(
    async (kind) => {
      const room = roomRef.current;
      if (!room) return;
      const local = room.localParticipant;
      try {
        if (kind === "microphone") {
          await local.setMicrophoneEnabled(!local.isMicrophoneEnabled);
        } else {
          await local.setCameraEnabled(!local.isCameraEnabled);
        }
        setMediaError("");
      } catch (toggleError) {
        setMediaError(toggleError.message || "Could not change the device");
      }
      if (roomRef.current === room) syncParticipants(room);
    },
    [syncParticipants]
  );

  useEffect(
    () => () => {
      const room = roomRef.current;
      roomRef.current = null;
      room?.disconnect();
    },
    []
  );

  return {
    status,
    participants,
    error,
    mediaError,
    disconnectInfo,
    log,
    connect,
    disconnect,
    toggle,
  };
}