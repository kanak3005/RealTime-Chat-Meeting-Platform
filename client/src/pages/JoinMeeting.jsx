//Purpose: Join by code page (/dashboard/join). Code ya link paste karo, Join dabao, aur seedha room ke pre-join screen par pahuncho. Seat yahan nahi leti, wo pre-join ke "Join now" par hoti hai.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button.jsx";
import { extractMeetingCode, isValidMeetingCode } from "../utils/meetingCode";

export default function JoinMeeting() {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function submit() {
    const code = extractMeetingCode(value);
    if (!code) {
      setError("Enter a meeting code.");
      return;
    }
    if (!isValidMeetingCode(code)) {
      setError("A meeting code looks like abc-defg-hij.");
      return;
    }
    navigate(`/room/${code}`);
  }

  return (
    <section className="mx-auto w-full max-w-md py-6">
      <h1 className="text-2xl font-semibold text-charcoal">Join a meeting</h1>
      <p className="mt-1 text-sm text-charcoal/70">
        Enter the meeting code, or paste the invite link.
      </p>

      <div className="mt-6 flex flex-col gap-3">
        <label htmlFor="join-code" className="text-sm font-medium">
          Meeting code
        </label>
        <input
          id="join-code"
          value={value}
          autoFocus
          autoComplete="off"
          placeholder="abc-defg-hij"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "join-code-error" : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") submit();
          }}
          className="min-h-11 w-full rounded-xl border border-sand bg-white px-3 font-mono text-sm"
        />
        {error && (
          <p id="join-code-error" role="alert" className="text-sm text-terracotta-dark">
            {error}
          </p>
        )}
        <Button size="lg" onClick={submit}>
          Join
        </Button>
      </div>
    </section>
  );
}