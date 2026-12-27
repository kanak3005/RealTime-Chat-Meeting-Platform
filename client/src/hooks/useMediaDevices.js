// Purpose: Available cameras, microphones aur speakers ki list. devicechange event par apne aap refresh hoti hai. Permission milne se pehle browser label khali deta hai, isliye refresh() bhi return hota hai taaki permission ke baad dobara bulaya ja sake.
// 1. Available cameras, microphones aur speakers ki list lana.
// 2. Jab koi device connect/disconnect ho, list refresh karna.
// 3. Permission milne ke baad device names/labels dobara load karne ke liye refresh() provide karna.



import { useCallback, useEffect, useState } from "react";
import { isMediaSupported } from "../utils/mediaErrors";


const EMPTY = { audioInputs: [], videoInputs: [], audioOutputs: [] };


export default function useMediaDevices() {
  const [devices, setDevices] = useState(EMPTY);
//Jab browser se device list mil jayegi, setDevices() state update karega aur React component re-render hoga.
  const refresh = useCallback(async () => {
    if (!isMediaSupported()) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices(); // enumerateDevices() - Mere system mein kaun-kaun se audio aur video input devices available hain?
      setDevices({
        audioInputs: list.filter((device) => device.kind === "audioinput"),//Ye har device ko check karta hai aur sirf un devices ko naye array mein rakhta hai jinki kind value "audioinput" hai.
        videoInputs: list.filter((device) => device.kind === "videoinput"),//Is baar sirf un devices ko select karenge jinki kind "videoinput" hai.
        audioOutputs: list.filter((device) => device.kind === "audiooutput"),//Speakers/headphones. Firefox aur Safari mein ye list khali ho sakti hai.
      });
    } catch {
      setDevices(EMPTY);
    }
  }, []);


  useEffect(() => {//Component load hone par devices fetch karna
    if (!isMediaSupported()) return undefined;
    refresh();//Browser se available devices ki list aayegi aur devices state update ho jayegi.
    navigator.mediaDevices.addEventListener("devicechange", refresh);
    return () => {
      navigator.mediaDevices.removeEventListener("devicechange", refresh);
    };
  }, [refresh]);


  return { devices, refresh };
// devices  - Available cameras, microphones aur speakers ki list
// refresh  - Devices ki list manually dobara fetch karna
}