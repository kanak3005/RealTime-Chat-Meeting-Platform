//Purpose: Sab remote participants ki audio chalata hai, chahe unka tile screen par ho ya na ho. Browser autoplay rok de to "Enable sound" button dikhata hai.
import { useCallback, useEffect, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import Button from "../ui/Button.jsx";

function RemoteAudio({ track, unlockKey, onBlocked }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    track.attach(element);
    const playing = element.play();
    if (playing && typeof playing.catch === "function") {
      playing.catch((err) => {
        if (err?.name === "NotAllowedError") onBlocked();
      });
    }
    return () => {
      track.detach(element);
    };
  }, [track, unlockKey, onBlocked]);

  return <audio ref={ref} autoPlay />;
}

export default function AudioRenderer({ participants }) {
  const [blocked, setBlocked] = useState(false);
  const [unlockKey, setUnlockKey] = useState(0);
  const onBlocked = useCallback(() => setBlocked(true), []);

  const remotes = participants.filter(
    (participant) => !participant.isLocal && participant.audioTrack,
  );

  function enableSound() {
    setBlocked(false);
    setUnlockKey((key) => key + 1);
  }

  return (
    <>
      {remotes.map((participant) => (
        <RemoteAudio
          key={participant.identity}
          track={participant.audioTrack}
          unlockKey={unlockKey}
          onBlocked={onBlocked}
        />
      ))}
      {blocked && (
        <div
          role="alert"
          className="fixed left-1/2 top-4 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-sand bg-cream px-4 py-3 shadow-lg"
        >
          <span className="text-sm text-charcoal">Your browser blocked sound.</span>
          <Button size="sm" onClick={enableSound}>
            <Volume2 size={16} />
            Enable sound
          </Button>
        </div>
      )}
    </>
  );
}