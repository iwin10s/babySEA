export function OptionButton({
  label,
  description,
  selected,
  onClick,
  disabled,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-md border px-4 py-3 text-left transition-colors ${
        selected
          ? "border-marine bg-marine/5 ring-1 ring-marine"
          : "border-hairline bg-paper-raised hover:border-marine/40"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-medium">{label}</span>
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full border ${
            selected ? "border-marine bg-marine" : "border-ink-muted/40"
          }`}
        />
      </div>
      {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
    </button>
  );
}
