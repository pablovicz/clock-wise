import { Input } from "@/components/ui/input"

interface DurationInputProps {
  id: string
  label: string
  minutes: number
  onChange: (minutes: number) => void
  error?: string
  description?: string
}

function clampInt(value: string, max: number): number {
  const parsed = Number.parseInt(value, 10)
  if (Number.isNaN(parsed)) return 0
  return Math.min(max, Math.max(0, parsed))
}

/** Hours and minutes fields for a duration stored in whole minutes. */
export function DurationInput({ id, label, minutes, onChange, error, description }: DurationInputProps) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  const errorId = `${id}-error`

  return (
    <fieldset className="space-y-2" aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium">{label}</legend>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Input
          id={`${id}-hours`}
          type="number"
          inputMode="numeric"
          min={0}
          max={24}
          aria-label={`${label}: hours`}
          aria-invalid={error ? true : undefined}
          value={String(hours).padStart(2, "0")}
          onChange={(event) => onChange(clampInt(event.target.value, 24) * 60 + rest)}
          className="w-16 font-mono tabular-nums"
        />
        <span>hours</span>
        <Input
          id={`${id}-minutes`}
          type="number"
          inputMode="numeric"
          min={0}
          max={59}
          aria-label={`${label}: minutes`}
          aria-invalid={error ? true : undefined}
          value={String(rest).padStart(2, "0")}
          onChange={(event) => onChange(hours * 60 + clampInt(event.target.value, 59))}
          className="w-16 font-mono tabular-nums"
        />
        <span>minutes</span>
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  )
}
