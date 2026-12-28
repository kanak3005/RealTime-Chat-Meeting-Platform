//Purpose: "Join with code" popup. Code ka format check karta hai (abc-defg-hij; abcdefghij type karo to dashes khud lagte hain; poora invite link paste karo to code nikal leta hai), phir /room/<code> (pre-join screen) par bhej deta hai. Seat yahan nahi leti; wo pre-join ke "Join now" par hoti hai, aur server ke errors (404, ended, full, host ne start nahi kiya) wahin "Couldn't join" card par dikhte hain.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  extractMeetingCode,
  isValidMeetingCode,
} from "../../utils/meetingCode";
import Button from "../ui/Button.jsx";
import Input from "../ui/Input.jsx";
import Modal from "../ui/Modal.jsx";
function JoinMeetingForm({ onClose }) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const handleChange = (event) => {
    setCode(event.target.value);
    setError("");
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    if (!code.trim()) {
      setError("Meeting code is required");
      return;
    }
    const normalized = extractMeetingCode(code);
    if (!isValidMeetingCode(normalized)) {
      setError("Enter a code like abc-defg-hij");
      return;
    }
    onClose();
    navigate(`/room/${normalized}`);
  };
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input
        label="Meeting code"
        name="code"
        value={code}
        onChange={handleChange}
        error={error}
        hint="Format: abc-defg-hij, or paste the invite link"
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
        <Button type="submit" variant="secondary">
          Continue
        </Button>
      </div>
    </form>
  );
}
export default function JoinMeetingModal({ open, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Join with a code"
      description="Enter the meeting code someone shared with you."
    >
      <JoinMeetingForm onClose={onClose} />
    </Modal>
  );
}