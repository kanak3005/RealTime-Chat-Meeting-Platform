//Purpose: LiveKit ke disconnect reason code ko simple kind mein badalta hai: ended | duplicate | removed | other. Naam installed livekit-client mein na mile to "other" milta hai.
import { DisconnectReason } from "livekit-client";

const KINDS = [
  ["ROOM_DELETED", "ended"],
  ["DUPLICATE_IDENTITY", "duplicate"],
  ["PARTICIPANT_REMOVED", "removed"],
];

export function classifyDisconnect(reason) {
  if (reason === undefined || reason === null) return "other";
  const match = KINDS.find(
    ([name]) => DisconnectReason?.[name] !== undefined && DisconnectReason[name] === reason,
  );
  return match ? match[1] : "other";
}