//Purpose: Meeting room ka poora flow ek jagah: join (seat lo) -> LiveKit token lo -> room se connect (pre-join ki choices ke saath). Leave, End aur retry bhi yahin. Page sirf UI dikhata hai.
import { useCallback, useEffect, useRef, useState } from "react";
import { meetingsApi } from "../api/meetings.api";
import useAuth from "./useAuth";
import useLivekitRoom from "./useLivekitRoom";

const textOf = (value) =>
  typeof value === "string" ? value : value?.message || "";

export default function useMeetingSession(code, prefs) {
  const { user } = useAuth();
  const room = useLivekitRoom();
  const roomRef = useRef(room);
  const [meeting, setMeeting] = useState(null);
  const [phase, setPhase] = useState("joining");
  const [joinError, setJoinError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [ending, setEnding] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    roomRef.current = room;
  });

  useEffect(() => {
    let cancelled = false;

    async function start() {
      try {
        const joined = await meetingsApi.join(code);
        if (cancelled) return;
        const access = await meetingsApi.getRoomAccess(joined.id);
        if (cancelled) return;
        setMeeting(joined);
        await roomRef.current.connect({ url: access.url, token: access.token, ...prefs });
        if (!cancelled) setPhase("in-room");
      } catch (err) {
        if (cancelled) return;
        setJoinError(err.message || "Could not join the meeting");
        setPhase("failed");
      }
    }

    start();
    return () => {
      cancelled = true;
    };
  }, [code, prefs, attempt]);

  const retry = useCallback(() => {
    setPhase("joining");
    setJoinError("");
    setLeaving(false);
    setAttempt((n) => n + 1);
  }, []);

  const leave = useCallback(async () => {
    if (!meeting) return;
    setLeaving(true);
    await roomRef.current.disconnect();
    try {
      await meetingsApi.leave(meeting.id);
    } catch {
      // webhook marks leftAt anyway
    }
  }, [meeting]);

  const end = useCallback(async () => {
    if (!meeting) return;
    setEnding(true);
    setActionError("");
    try {
      await meetingsApi.end(meeting.id);
    } catch (err) {
      setActionError(err.message || "Could not end the meeting");
    } finally {
      setEnding(false);
    }
  }, [meeting]);

  const myId = String(user?.id ?? user?._id ?? "");
  const isHost = Boolean(meeting) && String(meeting.host?.id) === myId;

  return {
    room,
    meeting,
    isHost,
    phase,
    leaving,
    ending,
    joinError,
    actionError,
    roomError: textOf(room.error),
    mediaMessage: textOf(room.mediaError),
    disconnectMessage: textOf(room.disconnectInfo),
    retry,
    leave,
    end,
  };
}