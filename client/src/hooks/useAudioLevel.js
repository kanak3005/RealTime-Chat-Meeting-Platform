//Purpose: Iska kaam hai meeting mein kisi user ke microphone se aa rahi voice ki loudness measure karna.
import { useEffect, useState } from "react";

const SENSITIVITY = 300;

export default function useAudioLevel(stream) {
  const [level, setLevel] = useState(0);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return undefined;//stream.getAudioTracks() - Stream ke saare audio tracks return karta hai.

    const context = new AudioContext();//Browser ke andar audio process karne ka environment. audio processing system
    const source = context.createMediaStreamSource(stream);// createMediaStreamSource() us stream ko Web Audio API ke audio graph mein source node bana deta hai. Microphone stream ko AudioContext ke andar connect karne layak bana diy
    const analyser = context.createAnalyser();//AnalyserNode ka kaam audio signal ko analyse karna hai.
    analyser.fftSize = 512;//Yahan 512 ka matlab hai ki analyser ek time par 512 audio sample values ke basis par analysis karega.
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

// AudioContext -	Browser ka audio processing environment
// MediaStreamSource -	Microphone stream ko audio graph mein laata hai
// AnalyserNode -	Audio signal analyse karta hai
// fftSize -	Analysis ke liye sample window size
// Uint8Array -	Sample values store karne ka array
// getByteTimeDomainData() -	Audio waveform samples read karta hai
// RMS -	Audio signal ki loudness estimate
// requestAnimationFrame() -	Repeated analysis schedule karta hai
// disconnect() -	Audio graph connection hataata hai
// close() -	AudioContext close karta hai