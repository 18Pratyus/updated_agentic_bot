"use client";

/**
 * One tunable chunking setting, shown with its recommended value and the range
 * the user may move within.
 *
 * The bounds come from the backend's own bucket table, so the slider physically
 * cannot be dragged to a value the backend would then clamp. A control that
 * silently disagrees with the server is worse than no control — the user would
 * set 2,000, be given 900, and have no idea why.
 */
export function RagTuningSlider({
  label,
  hint,
  value,
  recommended,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  recommended: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}) {
  const isRecommended = value === recommended;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-xs font-medium text-foreground">{label}</label>
        <span className="text-xs text-muted">
          {value.toLocaleString()}
          {isRecommended && <span className="ml-1.5 text-accent">(Recommended)</span>}
        </span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-1 w-full cursor-pointer appearance-none rounded-full bg-border accent-accent"
      />

      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>{min.toLocaleString()}</span>
        <span className="text-center">{hint}</span>
        <span>{max.toLocaleString()}</span>
      </div>

      {!isRecommended && (
        <button
          type="button"
          onClick={() => onChange(recommended)}
          className="self-start text-[11px] text-muted underline underline-offset-2 hover:text-foreground"
        >
          Reset to recommended ({recommended.toLocaleString()})
        </button>
      )}
    </div>
  );
}
