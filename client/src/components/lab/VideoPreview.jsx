//Purpose: Ye MeetSphere ka React component hai. Iska main kaam hai user ke camera se aane wali video stream ko screen par preview karna.
//For example, jab tum meeting join karne se pehle camera ON karti ho, toh tumhe apna face screen par dikhai deta hai. Ye component wahi kaam karta hai.

import { useEffect, useRef } from "react";
import { cn } from "../../utils/cn";//Ye project ka utility function hai jo CSS/Tailwind classes ko combine karne mein help karta hai.

export default function VideoPreview({ stream, placeholder, mirrored = true }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;//Iske through hum actual HTML video element access kar sakte hain.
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
