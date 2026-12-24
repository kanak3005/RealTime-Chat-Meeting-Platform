//Purpose: Participants ke ek page ko responsive grid mein dikhata hai. Columns us page ke tiles ki ginti se badalte hain.
import RoomTile from "./RoomTile.jsx";

function columnsFor(count) {
  if (count <= 1) return "mx-auto max-w-3xl grid-cols-1";
  if (count === 2) return "grid-cols-1 sm:grid-cols-2";
  if (count <= 4) return "grid-cols-2";
  if (count <= 6) return "grid-cols-2 lg:grid-cols-3";
  if (count <= 9) return "grid-cols-2 md:grid-cols-3";
  return "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
}

export default function ParticipantGrid({ participants, pinnedId, onTogglePin }) {
  return (
    <div className={`grid w-full gap-3 ${columnsFor(participants.length)}`}>
      {participants.map((participant) => (
        <RoomTile
          key={participant.identity}
          participant={participant}
          pinned={participant.identity === pinnedId}
          onTogglePin={() => onTogglePin(participant.identity)}
        />
      ))}
    </div>
  );
}