//Purpose: Stream ke audio ki loudness (0-100) nikalta hai. AudioContext -> AnalyserNode se har frame raw samples padhta hai aur RMS nikalta hai. Speakers se connect nahi karta, isliye echo nahi hota. Stream badalne ya unmount par graph band ho jata hai.
import { useEffect, useState } from "react";

const SENSITIVITY = 300;

export default function useAudioLevel(stream) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return undefined;

    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);

    const samples = new Uint8Array(analyser.fftSize);
    let frame = 0;

    const tick = () => {
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) {
        const centered = (sample - 128) / 128;
        sum += centered * centered;
      }
      const rms = Math.sqrt(sum / samples.length);
      setLevel(Math.min(100, Math.round(rms * SENSITIVITY)));
      frame = requestAnimationFrame(tick);
    };

    context.resume().catch(() => {});
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      source.disconnect();
      context.close().catch(() => {});
    };
  }, [stream]);

  return stream ? level : 0;
}