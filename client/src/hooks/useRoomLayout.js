//Purpose: Room layout ki state: grid/speaker mode, pin, last speaker aur page numbers. Participants list se sab kuch derive hota hai.
import { useState } from "react";
import {
  GRID_PAGE_SIZE,
  STRIP_PAGE_SIZE,
  pageSlice,
  pickStage,
} from "../utils/roomLayout";

export default function useRoomLayout(participants) {
  const [mode, setMode] = useState("grid");
  const [pinnedId, setPinnedId] = useState(null);
  const [lastSpeakerId, setLastSpeakerId] = useState(null);
  const [gridPage, setGridPage] = useState(0);
  const [stripPage, setStripPage] = useState(0);

  const speakingId = participants.find(
    (participant) => participant.isSpeaking && !participant.isLocal,
  )?.identity;
  if (speakingId && speakingId !== lastSpeakerId) setLastSpeakerId(speakingId);

  const activePinnedId = participants.some(
    (participant) => participant.identity === pinnedId,
  )
    ? pinnedId
    : null;

  const stage = pickStage(participants, activePinnedId, lastSpeakerId);
  const others = participants.filter(
    (participant) => participant.identity !== stage?.identity,
  );

  function togglePin(identity) {
    if (activePinnedId === identity) {
      setPinnedId(null);
      return;
    }
    setPinnedId(identity);
    setMode("speaker");
  }

  return {
    mode,
    setMode,
    pinnedId: activePinnedId,
    togglePin,
    stage,
    grid: pageSlice(participants, gridPage, GRID_PAGE_SIZE),
    strip: pageSlice(others, stripPage, STRIP_PAGE_SIZE),
    setGridPage,
    setStripPage,
  };
}