export function formatGroupedAmount(value) {
  if (value === "" || value == null) return "";
  const digits = String(value).replace(/[^\d]/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("en-US").format(Number(digits));
}

export default function PriceInput({
  name,
  value,
  onChange,
  className,
  min = "0",
  disabled = false,
  placeholder,
}) {
  const formatted = formatGroupedAmount(value);

  return (
    <div>
      <input
        type="number"
        name={name}
        min={min}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={className}
      />
      {formatted && (
        <p className="mt-1.5 text-right text-xs text-slate-500">
          {formatted} تومان
        </p>
      )}
    </div>
  );
}
