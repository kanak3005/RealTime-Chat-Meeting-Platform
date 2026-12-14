//Purpose: 0-100 ka level bar. role="meter" se screen reader ko bhi value milti hai.
export default function LevelMeter({ level, label = "Microphone level" }) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={level}
      className="h-2.5 w-full overflow-hidden rounded-full bg-sand"
    >
      <div
        className="h-full rounded-full bg-lagoon transition-[width] duration-75"
        style={{ width: `${level}%` }}
      />
    </div>
  );
}