//Purpose: Available cameras aur microphones ki list. devicechange event par apne aap refresh hoti hai. Permission milne se pehle browser label khali deta hai, isliye refresh() bhi return hota hai taaki permission ke baad dobara bulaya ja sake.
import { useCallback, useEffect, useState } from "react";
import { isMediaSupported } from "../utils/mediaErrors";

const EMPTY = { audioInputs: [], videoInputs: [] };

export default function useMediaDevices() {
  const [devices, setDevices] = useState(EMPTY);

  const refresh = useCallback(async () => {
    if (!isMediaSupported()) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        audioInputs: list.filter((device) => device.kind === "audioinput"),
        videoInputs: list.filter((device) => device.kind === "videoinput"),
      });
    } catch {
      setDevices(EMPTY);
    }
  }, []);

  useEffect(() => {
    if (!isMediaSupported()) return undefined;
    refresh();
    navigator.mediaDevices.addEventListener("devicechange", refresh);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", refresh);
    };
  }, [refresh]);

  return { devices, refresh };
}