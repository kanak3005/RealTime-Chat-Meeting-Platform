//Purpose: Ek participant ka tile. Video track <video> mein attach hota hai, remote audio track alag hidden <audio> mein (local audio kabhi attach nahi karte, warna apni awaaz echo hogi). Camera band ho to naam ka pehla akshar dikhta hai. Bolne wale par lagoon ring aata hai.
import { useEffect, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "../../utils/cn";

function AttachedTrack({ track, kind, mirrored = false }) {
  const elementRef = useRef(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !track) return undefined;
    track.attach(element);
    return () => {
      track.detach(element);
    };
  }, [track]);

  if (kind === "audio") return <audio ref={elementRef} autoPlay />;

  return (
    <video
      ref={elementRef}
      autoPlay
      playsInline
      muted
      className={cn("h-full w-full object-cover", mirrored && "-scale-x-100")}
    />
  );
}

export default function ParticipantTile({ participant }) {
  const { name, isLocal, isSpeaking, videoTrack, audioTrack, micOn, cameraOn } = participant;
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const MicIcon = micOn ? Mic : MicOff;

  return (
    <div
      className={cn(
        "relative aspect-video overflow-hidden rounded-2xl bg-sand",
        isSpeaking && "ring-4 ring-lagoon"
      )}
    >
      {videoTrack && cameraOn ? (
        <AttachedTrack track={videoTrack} kind="video" mirrored={isLocal} />
      ) : (
        <div className="grid h-full place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-terracotta text-2xl font-semibold text-white">
            {initial}
          </span>
        </div>
      )}
      {audioTrack && <AttachedTrack track={audioTrack} kind="audio" />}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-charcoal/70 px-3 py-1.5 text-sm text-white">
        <span className="truncate">
          {name}
          {isLocal && " (You)"}
        </span>
        <MicIcon size={16} aria-label={micOn ? "Microphone on" : "Muted"} />
      </div>
    </div>
  );
}