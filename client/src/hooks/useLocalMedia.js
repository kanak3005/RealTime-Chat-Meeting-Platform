//Purpose: Local camera+mic stream ka poora lifecycle. start() getUserMedia bulata hai, stop() har track band karta hai, toggle() track.enabled badalta hai (device chalu rehta hai). requestId purane/der se aaye permission result ko ignore karta hai, aur unmount par tracks apne aap band ho jate hain.
import { useCallback, useEffect, useRef, useState } from "react";
import { describeMediaError, isMediaSupported } from "../utils/mediaErrors";

const exactDevice = (deviceId) => ({ deviceId: { exact: deviceId } });

export default function useLocalMedia() {
  const [stream, setStream] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [enabled, setEnabled] = useState({ audio: true, video: true });
  const streamRef = useRef(null);
  const requestId = useRef(0);

  const release = useCallback(() => {
    requestId.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const start = useCallback(
    async ({ audioDeviceId, videoDeviceId } = {}) => {
      release();
      setStream(null);
      setError("");

      if (!isMediaSupported()) {
        setStatus("error");
        setError(describeMediaError());
        return false;
      }

      const id = ++requestId.current;
      setStatus("requesting");
      try {
        const next = await navigator.mediaDevices.getUserMedia({
          audio: audioDeviceId ? exactDevice(audioDeviceId) : true,
          video: videoDeviceId
            ? exactDevice(videoDeviceId)
            : { width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (id !== requestId.current) {
          next.getTracks().forEach((track) => track.stop());
          return false;
        }
        streamRef.current = next;
        setStream(next);
        setEnabled({ audio: true, video: true });
        setStatus("live");
        return true;
      } catch (err) {
        if (id !== requestId.current) return false;
        setStatus("error");
        setError(describeMediaError(err));
        return false;
      }
    },
    [release]
  );

  const stop = useCallback(() => {
    release();
    setStream(null);
    setStatus("idle");
  }, [release]);

  const toggle = useCallback((kind) => {
    const current = streamRef.current;
    const tracks =
      kind === "audio" ? current?.getAudioTracks() : current?.getVideoTracks();
    if (!tracks?.length) return;
    const next = !tracks[0].enabled;
    tracks.forEach((track) => {
      track.enabled = next;
    });
    setEnabled((value) => ({ ...value, [kind]: next }));
  }, []);

  useEffect(() => release, [release]);

  return { stream, status, error, enabled, start, stop, toggle };
}