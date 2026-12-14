//Purpose: Phase 4 ka camera/mic test page. Start par getUserMedia, preview, mic meter, device pickers, mute/camera toggles aur track details. Sab kuch browser ke andar rehta hai, server ko kuch nahi jata. Device badalne par stream naye device se dobara start hoti hai.
import { Mic, MicOff, Play, Square, Video, VideoOff } from "lucide-react";
import { useState } from "react";
import DeviceSelect from "../../components/lab/DeviceSelect.jsx";
import LevelMeter from "../../components/lab/LevelMeter.jsx";
import TrackInfo from "../../components/lab/TrackInfo.jsx";
import VideoPreview from "../../components/lab/VideoPreview.jsx";
import Button from "../../components/ui/Button.jsx";
import useAudioLevel from "../../hooks/useAudioLevel.js";
import useLocalMedia from "../../hooks/useLocalMedia.js";
import useMediaDevices from "../../hooks/useMediaDevices.js";

export default function MediaTest() {
  const { stream, status, error, enabled, start, stop, toggle } =
    useLocalMedia();
  const { devices, refresh } = useMediaDevices();
  const level = useAudioLevel(stream);
  const [selected, setSelected] = useState({ audio: "", video: "" });

  const live = status === "live";
  const busy = status === "requesting";

  const begin = async (ids) => {
    const started = await start({
      audioDeviceId: ids.audio,
      videoDeviceId: ids.video,
    });
    if (started) refresh();
  };

  const handleSelect = (kind) => (event) => {
    const next = { ...selected, [kind]: event.target.value };
    setSelected(next);
    if (live) begin(next);
  };

  let placeholder = null;
  if (busy) placeholder = "Waiting for camera permission...";
  else if (!live) placeholder = "Press Start to preview your camera";
  else if (!enabled.video) placeholder = "Camera is off";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          Camera and microphone test
        </h1>
        <p className="mt-1 text-charcoal/70">
          Phase 4 lab page. Everything stays in your browser. Nothing is sent to
          the server.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section className="space-y-4">
          <VideoPreview stream={stream} placeholder={placeholder} />

          <div className="flex flex-wrap gap-2">
            {live ? (
              <Button variant="outline" icon={Square} onClick={stop}>
                Stop
              </Button>
            ) : (
              <Button
                icon={Play}
                loading={busy}
                onClick={() => begin(selected)}
              >
                Start
              </Button>
            )}
            <Button
              variant="outline"
              icon={enabled.audio ? Mic : MicOff}
              disabled={!live}
              onClick={() => toggle("audio")}
            >
              {enabled.audio ? "Mute" : "Unmute"}
            </Button>
            <Button
              variant="outline"
              icon={enabled.video ? Video : VideoOff}
              disabled={!live}
              onClick={() => toggle("video")}
            >
              {enabled.video ? "Turn camera off" : "Turn camera on"}
            </Button>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-terracotta/10 px-3 py-2 text-sm text-terracotta-dark"
            >
              {error}
            </p>
          )}
        </section>

        <section className="space-y-5 rounded-2xl border border-sand bg-white p-5 shadow-card">
          <DeviceSelect
            id="camera-select"
            label="Camera"
            fallbackLabel="Camera"
            devices={devices.videoInputs}
            value={selected.video}
            onChange={handleSelect("video")}
            disabled={busy}
          />
          <DeviceSelect
            id="mic-select"
            label="Microphone"
            fallbackLabel="Microphone"
            devices={devices.audioInputs}
            value={selected.audio}
            onChange={handleSelect("audio")}
            disabled={busy}
          />
          {!live && (
            <p className="text-xs text-charcoal/60">
              Device names appear after you allow camera access.
            </p>
          )}

          <div>
            <p className="mb-1.5 text-sm font-medium">Microphone level</p>
            <LevelMeter level={level} />
          </div>

          <div>
            <h2 className="mb-2 text-sm font-medium">Track details</h2>
            <TrackInfo stream={stream} />
          </div>
        </section>
      </div>
    </div>
  );
}