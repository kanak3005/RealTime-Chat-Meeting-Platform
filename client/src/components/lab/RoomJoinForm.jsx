//Purpose: Lab page ka join form. Code likho aur Join dabao, ya "Create test meeting" se naya meeting banao (code khud bhar jata hai). Dono buttons busy ke dauran disable rehte hain.
import Button from "../ui/Button.jsx";

export default function RoomJoinForm({ code, onCodeChange, onJoin, onCreate, busy, error }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (code.trim()) onJoin();
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4 rounded-2xl border border-sand bg-white p-5">
      <div>
        <label htmlFor="room-code" className="mb-1 block text-sm font-medium text-charcoal">
          Meeting code
        </label>
        <input
          id="room-code"
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          placeholder="abc-defg-hij"
          autoComplete="off"
          className="min-h-11 w-full rounded-xl border border-sand bg-ivory px-3 text-charcoal"
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-terracotta-dark">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={busy} disabled={!code.trim()}>
          Join and connect
        </Button>
        <Button variant="outline" onClick={onCreate} disabled={busy}>
          Create test meeting
        </Button>
      </div>
    </form>
  );
}