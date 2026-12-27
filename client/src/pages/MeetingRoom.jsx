//Purpose: Room page (/room/:code) ka gate. Pehle PreJoin dikhata hai; "Join now" ke baad choices (prefs) ke saath RoomSession dikhata hai.
import { useState } from "react";
import { useParams } from "react-router-dom";
import PreJoin from "../components/room/PreJoin.jsx";
import RoomSession from "../components/room/RoomSession.jsx";

export default function MeetingRoom() {
  const { code } = useParams();
  const [prefs, setPrefs] = useState(null);

  if (!prefs) return <PreJoin code={code} onJoin={setPrefs} />;
  return <RoomSession code={code} prefs={prefs} />;
}