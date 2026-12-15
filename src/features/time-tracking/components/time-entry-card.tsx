import { useState, type FormEvent } from "react"
import { CheckIcon, ClockIcon, PencilIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatClock } from "@/lib/time-format"
import type { TimeFormat } from "@/types/app-state"
import { isoToTime, isValidTimeString, timeToIso } from "../domain/workday"
import { ENTRY_LABELS, type EntryField } from "../types"

interface TimeEntryCardProps {
  field: EntryField
  dateKey: string
  value: string | null
  /** The value is later than now: a plan for the rest of the day. */
  planned: boolean
  /** `HH:mm` the editor starts from when the entry is empty. */
  defaultTime: string | null
  timeFormat: TimeFormat
  /** Timestamp the "Now" button records, or null to hide the button. */
  nowValue: string | null
  canSetNow: boolean
  onSet: (value: string | null) => string | null
}

export function TimeEntryCard({
  field,
  dateKey,
  value,
  planned,
  defaultTime,
  timeFormat,
  nowValue,
  canSetNow,
  onSet,
}: TimeEntryCardProps) {
  const label = ENTRY_LABELS[field]
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState<string | null>(null)

  function startEditing() {
    setDraft(value ? isoToTime(value) : (defaultTime ?? ""))
    setError(null)
    setEditing(true)
  }

  function apply(next: string | null) {
    const message = onSet(next)
    setError(message)
    if (!message) setEditing(false)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (draft === "") return apply(null)
    const iso = isValidTimeString(draft) ? timeToIso(dateKey, draft) : null
    if (!iso) return setError("Enter a valid time.")
    apply(iso)
  }

  const errorId = `${field}-error`

  return (
    <li className="py-2.5">
      <div className="flex min-h-9 items-center gap-3">
        <span className="flex-1 text-sm">
          {label}
          {planned && !editing && (
            <span className="block text-xs text-muted-foreground">Planned</span>
          )}
        </span>

        {editing ? (
          <form onSubmit={submit} className="flex items-center gap-1.5">
            <Input
              type="time"
              aria-label={label}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              value={draft}
              autoFocus
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setEditing(false)
              }}
              className="h-8 w-28 font-mono tabular-nums"
            />
            <Button type="submit" size="icon-sm" aria-label={`Save ${label.toLowerCase()}`}>
              <CheckIcon />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Cancel"
              onClick={() => {
                setEditing(false)
                setError(null)
              }}
            >
              <XIcon />
            </Button>
          </form>
        ) : (
          <>
            <span
              className={cn(
                "font-mono text-base tabular-nums",
                !value && "text-muted-foreground/60",
                planned && "text-muted-foreground",
              )}
            >
              {value ? formatClock(new Date(value), timeFormat) : "--:--"}
            </span>
            <div className="flex w-[8.25rem] items-center justify-end gap-1">
              {(!value || planned) && nowValue !== null && (
                <Button
                  size="sm"
                  variant={canSetNow ? "default" : "outline"}
                  disabled={!canSetNow}
                  onClick={() => apply(nowValue)}
                >
                  <ClockIcon data-icon="inline-start" />
                  Now
                </Button>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={value ? `Edit ${label.toLowerCase()}` : `Enter ${label.toLowerCase()} manually`}
                    onClick={startEditing}
                  >
                    <PencilIcon />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{value ? "Edit" : "Enter manually"}</TooltipContent>
              </Tooltip>
              {value && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove ${label.toLowerCase()}`}
                      onClick={() => apply(null)}
                    >
                      <XIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove</TooltipContent>
                </Tooltip>
              )}
            </div>
          </>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </li>
  )
}
