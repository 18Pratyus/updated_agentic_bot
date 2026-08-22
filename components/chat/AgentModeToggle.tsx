"use client";

export function AgentModeToggle({
  isOn,
  onChange,
}: {
  isOn: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      onClick={() => onChange(!isOn)}
      className="flex items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-hover"
    >
      <span
        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${isOn ? "bg-accent" : "bg-border"}`}
      >
        <span
          className={`h-4 w-4 rounded-full bg-background transition-transform ${isOn ? "translate-x-4" : "translate-x-0"}`}
        />
      </span>
      Agent mode {isOn ? "on" : "off"}
    </button>
  );
}
