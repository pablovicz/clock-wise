import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MAX_BALANCE_MINUTES } from "../domain/validate-settings"

interface BalanceInputProps {
  id: string
  label: string
  /** Whole minutes; negative for a debt. */
  minutes: number
  onChange: (minutes: number) => void
  description?: string
  error?: string
}

const MAX_HOURS = Math.floor(MAX_BALANCE_MINUTES / 60)

function clampInt(value: string, max: number): number {
  const parsed = Number.parseInt(value, 10)
  if (Number.isNaN(parsed)) return 0
  return Math.min(max, Math.max(0, parsed))
}

/** A signed duration: a +/− toggle, then hours and minutes. */
export function BalanceInput({ id, label, minutes, onChange, description, error }: BalanceInputProps) {
  // Kept apart from the value, so the sign can be chosen before any time is typed.
  const [negative, setNegative] = useState(minutes < 0)
  const magnitude = Math.abs(minutes)
  const hours = Math.floor(magnitude / 60)
  const rest = magnitude % 60
  const errorId = `${id}-error`

  const emit = (isNegative: boolean, total: number) => onChange(isNegative ? -total : total)

  return (
    <fieldset className="space-y-2" aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium">{label}</legend>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={negative ? "Negative balance: switch to positive" : "Positive balance: switch to negative"}
          className="font-mono text-base"
          onClick={() => {
            setNegative(!negative)
            emit(!negative, magnitude)
          }}
        >
          {negative ? "−" : "+"}
        </Button>
        <Input
          id={`${id}-hours`}
          type="number"
          inputMode="numeric"
          min={0}
          max={MAX_HOURS}
          aria-label={`${label}: hours`}
          aria-invalid={error ? true : undefined}
          value={String(hours).padStart(2, "0")}
          onChange={(event) => emit(negative, clampInt(event.target.value, MAX_HOURS) * 60 + rest)}
          className="w-20 font-mono tabular-nums"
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
          onChange={(event) => emit(negative, hours * 60 + clampInt(event.target.value, 59))}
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
