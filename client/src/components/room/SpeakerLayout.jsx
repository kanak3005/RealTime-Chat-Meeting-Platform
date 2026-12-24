//Purpose: Speaker view: bada stage tile aur uske saath baaki logon ki chhoti strip (pages ke saath).
import Pager from "./Pager.jsx";
import RoomTile from "./RoomTile.jsx";

export default function SpeakerLayout({ stage, strip, pinnedId, onTogglePin, onStripPage }) {
  if (!stage) return null;

  return (
    <div className="flex flex-col gap-3 lg:flex-row">
      <div className="min-w-0 flex-1">
        <RoomTile
          participant={stage}
          pinned={stage.identity === pinnedId}
          onTogglePin={() => onTogglePin(stage.identity)}
          className="mx-auto w-full max-w-5xl"
        />
      </div>

      {strip.items.length > 0 && (
        <div className="flex flex-col gap-2 lg:w-56">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {strip.items.map((participant) => (
              <RoomTile
                key={participant.identity}
                participant={participant}
                pinned={participant.identity === pinnedId}
                onTogglePin={() => onTogglePin(participant.identity)}
                compact
              />
            ))}
          </div>
          <Pager page={strip.page} pageCount={strip.pageCount} onPage={onStripPage} />
        </div>
      )}
    </div>
  );
}