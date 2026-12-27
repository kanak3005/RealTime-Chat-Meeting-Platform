//Purpose: Room mein jaane se pehle ka screen: camera preview, mic/camera on-off aur device selection. "Join now" dabane par hi seat li jaati hai aur choices room ko milti hain.
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import useMediaDevices from "../../hooks/useMediaDevices.js";
import usePreviewMedia from "../../hooks/usePreviewMedia.js";
import { supportsSpeakerSelection } from "../../utils/devices";
import { isMediaSupported } from "../../utils/mediaErrors";
import DeviceSelect from "../lab/DeviceSelect.jsx";
import Button from "../ui/Button.jsx";

const INITIAL_CHOICE = {
  micOn: true,
  cameraOn: true,
  audioInputId: "",
  videoInputId: "",
  audioOutputId: "",
};

export default function PreJoin({ code, onJoin }) {
  const { devices, refresh } = useMediaDevices();
  const [choice, setChoice] = useState(INITIAL_CHOICE);
  const videoRef = useRef(null);

  const { videoStream, audioError, videoError } = usePreviewMedia({
    micOn: choice.micOn,
    cameraOn: choice.cameraOn,
    audioInputId: choice.audioInputId,
    videoInputId: choice.videoInputId,
    onOpened: refresh,
  });

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = videoStream;
  }, [videoStream]);

  const update = (patch) => setChoice((previous) => ({ ...previous, ...patch }));
  const showSpeaker = supportsSpeakerSelection() && devices.audioOutputs.length > 0;
  const errors = [videoError, audioError].filter(Boolean);

  function join() {
    onJoin({
      ...choice,
      micOn: choice.micOn && !audioError,
      cameraOn: choice.cameraOn && !videoError,
    });
  }

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-6 py-4 md:grid-cols-2 md:items-center">
      <div>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-sand ring-1 ring-sand">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`size-full -scale-x-100 object-cover ${videoStream ? "" : "hidden"}`}
          />
          {!videoStream && (
            <div className="flex size-full items-center justify-center px-4 text-center text-sm text-charcoal/70">
              {choice.cameraOn ? "Starting camera..." : "Camera is off"}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            <Button
              variant={choice.micOn ? "secondary" : "outline"}
              onClick={() => update({ micOn: !choice.micOn })}
              aria-label={choice.micOn ? "Turn microphone off" : "Turn microphone on"}
            >
              {choice.micOn ? (
                <Mic size={18} />
              ) : (
                <MicOff size={18} className="text-terracotta" />
              )}
            </Button>
            <Button
              variant={choice.cameraOn ? "secondary" : "outline"}
              onClick={() => update({ cameraOn: !choice.cameraOn })}
              aria-label={choice.cameraOn ? "Turn camera off" : "Turn camera on"}
            >
              {choice.cameraOn ? (
                <Video size={18} />
              ) : (
                <VideoOff size={18} className="text-terracotta" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-charcoal">Ready to join?</h1>
          <p className="mt-1 text-sm text-charcoal/70">
            Meeting code <span className="font-mono">{code}</span>
          </p>
        </div>

        {!isMediaSupported() && (
          <p role="alert" className="rounded-xl bg-marigold/20 px-4 py-2 text-sm text-charcoal">
            This page can't reach your camera or microphone. Use http://localhost or HTTPS.
          </p>
        )}
        {errors.map((message) => (
          <p
            key={message}
            role="alert"
            className="rounded-xl bg-marigold/20 px-4 py-2 text-sm text-charcoal"
          >
            {message}
          </p>
        ))}

        <DeviceSelect
          id="prejoin-mic"
          label="Microphone"
          fallbackLabel="Microphone"
          devices={devices.audioInputs}
          value={choice.audioInputId}
          onChange={(event) => update({ audioInputId: event.target.value })}
        />
        <DeviceSelect
          id="prejoin-camera"
          label="Camera"
          fallbackLabel="Camera"
          devices={devices.videoInputs}
          value={choice.videoInputId}
          onChange={(event) => update({ videoInputId: event.target.value })}
        />
        {showSpeaker && (
          <DeviceSelect
            id="prejoin-speaker"
            label="Speaker"
            fallbackLabel="Speaker"
            devices={devices.audioOutputs}
            value={choice.audioOutputId}
            onChange={(event) => update({ audioOutputId: event.target.value })}
          />
        )}

        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={join}>
            Join now
          </Button>
          <Button size="lg" variant="outline" to="/dashboard">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}