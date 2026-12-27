//Purpose: Pre-join screen ka preview. Camera aur mic alag-alag streams mein khulte hain taaki ek toggle doosre ko restart na kare. Band karne par ya unmount par tracks stop hote hain (camera light bujh jaati hai).
import { useEffect, useState } from "react";
import { deviceConstraint, describePreviewError } from "../utils/devices";
import { isMediaSupported } from "../utils/mediaErrors";

function useDeviceStream({ enabled, kind, name, deviceId, onOpened }) {
  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled || !isMediaSupported()) return undefined;
    let cancelled = false;
    let opened = null;

    navigator.mediaDevices
      .getUserMedia({ [kind]: deviceConstraint(deviceId) })
      .then((next) => {
        if (cancelled) {
          next.getTracks().forEach((track) => track.stop());
          return;
        }
        opened = next;
        setStream(next);
        setError("");
        onOpened();
      })
      .catch((err) => {
        if (!cancelled) setError(describePreviewError(err, name));
      });

    return () => {
      cancelled = true;
      opened?.getTracks().forEach((track) => track.stop());
    };
  }, [enabled, kind, name, deviceId, onOpened]);

  return { stream: enabled ? stream : null, error: enabled ? error : "" };
}

export default function usePreviewMedia({
  micOn,
  cameraOn,
  audioInputId,
  videoInputId,
  onOpened,
}) {
  const video = useDeviceStream({
    enabled: cameraOn,
    kind: "video",
    name: "Camera",
    deviceId: videoInputId,
    onOpened,
  });
  const audio = useDeviceStream({
    enabled: micOn,
    kind: "audio",
    name: "Microphone",
    deviceId: audioInputId,
    onOpened,
  });

  return {
    videoStream: video.stream,
    videoError: video.error,
    audioError: audio.error,
  };
}