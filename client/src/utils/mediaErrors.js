//Purpose: Browser ke media errors (DOMException ke naam) ko user-friendly message mein badalta hai, aur check karta hai ki browser camera/mic access de bhi sakta hai ya nahi.
const MESSAGES = {
  NotAllowedError:
    "Permission was blocked. Allow camera and microphone for this site in your browser settings, then try again.",
  NotFoundError: "No camera or microphone was found on this device.",
  NotReadableError:
    "Your camera or microphone is being used by another app. Close it and try again.",
  OverconstrainedError:
    "That device is no longer available. Pick another one.",
  AbortError: "The device could not be started. Please try again.",
};

export const isMediaSupported = () =>
  Boolean(navigator.mediaDevices?.getUserMedia);

export function describeMediaError(error) {
  if (!isMediaSupported()) {
    return "This browser cannot access the camera here. Use HTTPS or localhost in a current browser.";
  }
  return MESSAGES[error?.name] ?? "Could not access the camera or microphone.";
}