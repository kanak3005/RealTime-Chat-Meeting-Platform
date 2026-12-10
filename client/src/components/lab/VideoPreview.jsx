//Purpose: MediaStream ko <video> mein chalata hai (srcObject JSX se set nahi hota, isliye effect). Hamesha muted hai taaki apni awaaz echo na ho. mirrored sirf CSS hai, doosre log aapko seedha dekhte hain. placeholder diya ho to video ke upar dikhta hai.
import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn";

export default function VideoPreview({ stream, placeholder, mirrored = true }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.srcObject = stream;
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl border border-sand bg-sand">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={cn(
          "absolute inset-0 h-full w-full object-cover",
          mirrored && "-scale-x-100"
        )}
      />
      {placeholder && (
        <div className="absolute inset-0 flex items-center justify-center bg-sand p-4 text-center text-sm text-charcoal/70">
          {placeholder}
        </div>
      )}
    </div>
  );
}
