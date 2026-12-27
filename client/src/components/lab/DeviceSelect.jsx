//Purpose: Camera ya mic chunne ka dropdown. Permission se pehle deviceId khali hota hai, to unhe filter kar dete hain aur sirf "System default" dikhta hai. allowDefault={false} par "System default" tabhi dikhta hai jab koi device list mein ho hi na.
export default function DeviceSelect({
  id,
  label,
  devices,
  fallbackLabel,
  value,
  onChange,
  disabled,
  allowDefault = true,
}) {
  const options = devices.filter((device) => device.deviceId);
  const showDefault = allowDefault || options.length === 0;


  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="min-h-11 w-full rounded-xl border border-sand bg-white px-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
      >
        {showDefault && <option value="">System default</option>}
        {options.map((device, index) => (
          <option key={device.deviceId} value={device.deviceId}>
            {device.label || `${fallbackLabel} ${index + 1}`}
          </option>
        ))}
      </select>
    </div>
  );
}