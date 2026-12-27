//Purpose: Poori LiveKit room lifecycle ek hook mein. connect({url, token, micOn, cameraOn, audioInputId, videoInputId, audioOutputId}) Room banata hai, events sunta hai, mic aur camera (pre-join ki choice ke hisaab se) publish karta hai. Status: idle | connecting | connected | reconnecting | disconnected | error. Room sirf connect() mein banta hai (render mein nahi), aur roomRef se check hota hai ki event purane room ka to nahi. switchDevice() live device badalta hai. disconnectKind batata hai ki room kyun chhoota (ended | duplicate | removed | other). Unmount par room disconnect hota hai.
import { useCallback, useEffect, useRef, useState } from "react";
import { ConnectionState, Room, RoomEvent } from "livekit-client";
import {
  REFRESH_EVENTS,
  ROOM_OPTIONS,
  describeDisconnectReason,
  toParticipantSnapshot,
  toStatus,
} from "../utils/livekit";
import { DEVICE_NAMES } from "../utils/devices";
import { classifyDisconnect } from "../utils/disconnect";


const LOG_LIMIT = 30;
const NO_DEVICES = { audioinput: "", videoinput: "", audiooutput: "" };

const captureOptions = (deviceId) => (deviceId ? { deviceId } : undefined);


export default function useLivekitRoom() {
  const roomRef = useRef(null);
  const logId = useRef(0);
  const [status, setStatus] = useState("idle");
  const [participants, setParticipants] = useState([]);
  const [error, setError] = useState("");
  const [mediaError, setMediaError] = useState("");
  const [disconnectInfo, setDisconnectInfo] = useState("");
  const [disconnectKind, setDisconnectKind] = useState("");
  const [activeDevices, setActiveDevices] = useState(NO_DEVICES);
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
    async ({
      url,
      token,
      micOn = true,
      cameraOn = true,
      audioInputId = "",
      videoInputId = "",
      audioOutputId = "",
    }) => {
      const existing = roomRef.current;
      if (existing) {
        if (existing.state !== ConnectionState.Disconnected) return;
        roomRef.current = null;
      }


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
          setDisconnectKind(classifyDisconnect(reason));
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
      setDisconnectKind("");
      setActiveDevices(NO_DEVICES);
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
      if (micOn) {
        await publish("Microphone", () =>
          room.localParticipant.setMicrophoneEnabled(true, captureOptions(audioInputId))
        );
      }
      if (cameraOn) {
        await publish("Camera", () =>
          room.localParticipant.setCameraEnabled(true, captureOptions(videoInputId))
        );
      }
      if (audioOutputId) {
        await publish("Speaker", () => room.switchActiveDevice("audiooutput", audioOutputId));
      }
      if (isCurrent()) {
        setActiveDevices({
          audioinput: audioInputId,
          videoinput: videoInputId,
          audiooutput: audioOutputId,
        });
        syncParticipants(room);
      }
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
    setDisconnectKind("");
    setActiveDevices(NO_DEVICES);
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


  const switchDevice = useCallback(
    async (kind, deviceId) => {
      const room = roomRef.current;
      if (!room || !deviceId) return;
      const name = DEVICE_NAMES[kind] || "device";
      try {
        const switched = await room.switchActiveDevice(kind, deviceId);
        if (roomRef.current !== room) return;
        if (switched === false) {
          setMediaError(`Could not switch the ${name}`);
          return;
        }
        setActiveDevices((previous) => ({ ...previous, [kind]: deviceId }));
        setMediaError("");
        syncParticipants(room);
      } catch (switchError) {
        if (roomRef.current === room) {
          setMediaError(switchError.message || `Could not switch the ${name}`);
        }
      }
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
    disconnectKind,
    activeDevices,
    log,
    connect,
    disconnect,
    toggle,
    switchDevice,
  };
}