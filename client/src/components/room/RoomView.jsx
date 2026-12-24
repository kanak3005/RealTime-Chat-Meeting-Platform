//Purpose: Room ka video area: layout switch, aur mode ke hisaab se Grid ya Speaker view dikhata hai.
import useRoomLayout from "../../hooks/useRoomLayout.js";
import Pager from "./Pager.jsx";
import ParticipantGrid from "./ParticipantGrid.jsx";
import SpeakerLayout from "./SpeakerLayout.jsx";
import ViewSwitch from "./ViewSwitch.jsx";

export default function RoomView({ participants }) {
  const layout = useRoomLayout(participants);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-end">
        <ViewSwitch mode={layout.mode} onChange={layout.setMode} />
      </div>

      {layout.mode === "grid" ? (
        <>
          <ParticipantGrid
            participants={layout.grid.items}
            pinnedId={layout.pinnedId}
            onTogglePin={layout.togglePin}
          />
          <Pager
            page={layout.grid.page}
            pageCount={layout.grid.pageCount}
            onPage={layout.setGridPage}
          />
        </>
      ) : (
        <SpeakerLayout
          stage={layout.stage}
          strip={layout.strip}
          pinnedId={layout.pinnedId}
          onTogglePin={layout.togglePin}
          onStripPage={layout.setStripPage}
        />
      )}
    </div>
  );
}