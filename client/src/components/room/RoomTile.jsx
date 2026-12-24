//Purpose: Room mein ek participant ka tile: video (ya naam ka pehla akshar), naam, mic off icon, speaking ring aur pin button. Audio yahan nahi chalti (AudioRenderer chalata hai).
import { useEffect, useRef } from "react";
import { MicOff, Pin, PinOff } from "lucide-react";

export default function RoomTile({
  participant,
  pinned = false,
  onTogglePin,
  compact = false,
  className = "",
}) {
  const videoRef = useRef(null);
  const { videoTrack, cameraOn, micOn, isLocal, isSpeaking } = participant;
  const showVideo = Boolean(videoTrack) && Boolean(cameraOn);
  const baseName = participant.name || "Participant";
  const label = isLocal ? `${baseName} (You)` : baseName;

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !videoTrack) return;
    videoTrack.attach(element);
    return () => {
      videoTrack.detach(element);
    };
  }, [videoTrack]);

  const ring = isSpeaking ? "ring-4 ring-lagoon" : "ring-1 ring-sand";
  const pinVisibility = pinned
    ? "opacity-100"
    : "opacity-100 md:opacity-0 md:group-hover:opacity-100";

  return (
    <div
      className={`group relative aspect-video overflow-hidden rounded-2xl bg-sand ${ring} ${className}`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`size-full object-cover ${isLocal ? "-scale-x-100" : ""} ${showVideo ? "" : "hidden"}`}
      />

      {!showVideo && (
        <div className="flex size-full items-center justify-center">
          <span
            className={`flex items-center justify-center rounded-full bg-terracotta font-semibold text-ivory ${compact ? "size-10 text-base" : "size-16 text-2xl"}`}
          >
            {baseName.trim().charAt(0).toUpperCase() || "?"}
          </span>
        </div>
      )}

      {onTogglePin && (
        <button
          type="button"
          onClick={onTogglePin}
          aria-pressed={pinned}
          aria-label={pinned ? `Unpin ${baseName}` : `Pin ${baseName}`}
          className={`absolute right-2 top-2 rounded-full bg-charcoal/70 p-2 text-ivory transition-opacity focus-visible:opacity-100 ${pinVisibility}`}
        >
          {pinned ? <PinOff size={compact ? 14 : 16} /> : <Pin size={compact ? 14 : 16} />}
        </button>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-charcoal/70 px-3 py-1.5 text-ivory">
        <span className={`truncate ${compact ? "text-xs" : "text-sm"}`}>{label}</span>
        {!micOn && <MicOff size={compact ? 12 : 14} className="ml-auto shrink-0 text-coral" />}
      </div>
    </div>
  );
}