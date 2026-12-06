//Purpose: "Join with code" popup. Pehle code ka format check (abc-defg-hij, abcdefghij type karo to dashes khud lagte hain), phir asli join call. Server ke errors (404, ended, full, host ne start nahi kiya) input ke neeche inline dikhte hain. Success par onJoined se parent list refresh kar sakta hai. Video room Phase 5/6 mein aayega.
import { useState } from "react";
import { meetingsApi } from "../../api/meetings.api";
import useToast from "../../hooks/useToast.js";
import {
  isValidMeetingCode,
  normalizeMeetingCode,
} from "../../utils/meetingCode";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";

function JoinMeetingForm({ onClose, onJoined }) {
  const toast = useToast();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setCode(event.target.value);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!code.trim()) {
      setError("Meeting code is required");
      return;
    }
    const normalized = normalizeMeetingCode(code);
    if (!isValidMeetingCode(normalized)) {
      setError("Enter a code like abc-defg-hij");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const meeting = await meetingsApi.join(normalized);
      onJoined?.(meeting);
      onClose();
      toast.success(
        `You joined "${meeting.title}". The video room arrives in a later phase.`
      );
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input
        label="Meeting code"
        name="code"
        value={code}
        onChange={handleChange}
        error={error}
        hint="Format: abc-defg-hij"
        placeholder="abc-defg-hij"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        data-autofocus
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="secondary" loading={submitting}>
          Join meeting
        </Button>
      </div>
    </form>
  );
}

export default function JoinMeetingModal({ open, onClose, onJoined }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Join with a code"
      description="Enter the meeting code someone shared with you."
    >
      <JoinMeetingForm onClose={onClose} onJoined={onJoined} />
    </Modal>
  );
}