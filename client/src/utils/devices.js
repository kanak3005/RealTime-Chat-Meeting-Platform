//Purpose: Device picker ke chhote helpers: speaker select support check, getUserMedia constraint, aur preview errors ki simple language.
export const DEVICE_NAMES = {
  audioinput: "microphone",
  videoinput: "camera",
  audiooutput: "speaker",
};

export function supportsSpeakerSelection() {
  return (
    typeof HTMLMediaElement !== "undefined" &&
    "setSinkId" in HTMLMediaElement.prototype
  );
}

export function deviceConstraint(deviceId) {
  return deviceId ? { deviceId: { ideal: deviceId } } : true;
}

const PREVIEW_ERRORS = {
  NotAllowedError:
    "Permission is blocked. Allow it from the lock icon in the address bar, then reload.",
  NotFoundError: "No device was found.",
  NotReadableError: "Another app or tab is using it.",
  OverconstrainedError: "The chosen device isn't available any more.",
};

export function describePreviewError(err, name) {
  const reason = PREVIEW_ERRORS[err?.name] || err?.message || "could not start";
  return `${name}: ${reason}`;
}