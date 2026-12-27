//Purpose: Room ke andar Settings panel: mic, camera aur speaker live badalne ke liye. Panel khulte hi device list taaza hoti hai aur plug/unplug par apne aap update hoti hai.
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import useMediaDevices from "../../hooks/useMediaDevices.js";
import { supportsSpeakerSelection } from "../../utils/devices";
import DeviceSelect from "../lab/DeviceSelect.jsx";
import Button from "../ui/Button.jsx";

const FIELDS = [
  { kind: "audioinput", list: "audioInputs", label: "Microphone" },
  { kind: "videoinput", list: "videoInputs", label: "Camera" },
  { kind: "audiooutput", list: "audioOutputs", label: "Speaker" },
];

export default function DevicePicker({ activeDevices, onSwitch, onClose }) {
  const { devices } = useMediaDevices();
  const [busy, setBusy] = useState("");
  const speakerSupported = supportsSpeakerSelection() && devices.audioOutputs.length > 0;

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  async function change(kind, deviceId) {
    setBusy(kind);
    await onSwitch(kind, deviceId);
    setBusy("");
  }

  const fields = FIELDS.filter((field) => field.kind !== "audiooutput" || speakerSupported);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-charcoal/40 p-3 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Device settings"
        className="w-full max-w-md rounded-2xl border border-sand bg-ivory p-5 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-charcoal">Device settings</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          {fields.map(({ kind, list, label }) => (
            <DeviceSelect
              key={kind}
              id={`device-${kind}`}
              label={label}
              fallbackLabel={label}
              devices={devices[list]}
              allowDefault={false}
              disabled={busy === kind}
              value={activeDevices[kind] || devices[list][0]?.deviceId || ""}
              onChange={(event) => change(kind, event.target.value)}
            />
          ))}
        </div>

        {!speakerSupported && (
          <p className="mt-4 text-xs text-charcoal/60">
            Speaker selection isn't available in this browser. Sound plays through your
            system's default output.
          </p>
        )}
      </div>
    </div>
  );
}
