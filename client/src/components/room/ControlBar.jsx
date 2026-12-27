//Purpose: Room ki neeche wali control bar: mic, camera, Settings, Leave aur (sirf host ke liye) End meeting. Koi logic nahi, sirf buttons.
import { Mic, MicOff, PhoneOff, Settings, Square, Video, VideoOff } from "lucide-react";
import Button from "../ui/Button.jsx";

export default function ControlBar({
  micOn,
  cameraOn,
  canControl,
  isHost,
  ending,
  onToggleMic,
  onToggleCamera,
  onOpenSettings,
  onLeave,
  onEnd,
}) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-2 rounded-2xl border border-sand bg-cream p-3">
      <Button
        variant={micOn ? "secondary" : "outline"}
        disabled={!canControl}
        onClick={onToggleMic}
        aria-label={micOn ? "Mute microphone" : "Unmute microphone"}
      >
        {micOn ? <Mic size={18} /> : <MicOff size={18} className="text-terracotta" />}
        <span className="hidden sm:inline">{micOn ? "Mute" : "Unmute"}</span>
      </Button>

      <Button
        variant={cameraOn ? "secondary" : "outline"}
        disabled={!canControl}
        onClick={onToggleCamera}
        aria-label={cameraOn ? "Turn camera off" : "Turn camera on"}
      >
        {cameraOn ? (
          <Video size={18} />
        ) : (
          <VideoOff size={18} className="text-terracotta" />
        )}
        <span className="hidden sm:inline">{cameraOn ? "Camera off" : "Camera on"}</span>
      </Button>

      <Button
        variant="outline"
        disabled={!canControl}
        onClick={onOpenSettings}
        aria-label="Device settings"
      >
        <Settings size={18} />
        <span className="hidden sm:inline">Settings</span>
      </Button>

      <Button variant="danger" onClick={onLeave} aria-label="Leave meeting">
        <PhoneOff size={18} />
        <span className="hidden sm:inline">Leave</span>
      </Button>

      {isHost && (
        <Button
          variant="outline"
          loading={ending}
          onClick={onEnd}
          aria-label="End meeting for everyone"
        >
          <Square size={18} />
          <span className="hidden sm:inline">End meeting</span>
        </Button>
      )}
    </div>
  );
}