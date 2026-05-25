import { cn } from "@/lib/utils";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}

export function Toggle({ checked, onChange, label, disabled }: ToggleProps) {
  return (
    <label className={cn("flex cursor-pointer items-center justify-between gap-3 text-sm", disabled && "opacity-50")}>
      <span className="text-cork-100">{label}</span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span
        className={cn(
          "relative h-6 w-11 rounded-full border transition",
          checked ? "border-cork-300 bg-cork-300/80" : "border-cork-300/25 bg-ink-950"
        )}
      >
        <span
          className={cn(
            "absolute top-1 h-4 w-4 rounded-full bg-cork-50 transition",
            checked ? "left-6" : "left-1"
          )}
        />
      </span>
    </label>
  );
}
