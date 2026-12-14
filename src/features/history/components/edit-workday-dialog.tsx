import { format } from "date-fns"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppState } from "@/app/providers/app-state-context"
import { TimeEntryForm } from "@/features/time-tracking/components/time-entry-form"
import { fromDateKey, isValidDateKey, toDateKey } from "@/features/time-tracking/domain/workday"
import { useNow } from "@/hooks/use-now"

interface EditWorkdayDialogProps {
  /** The day to edit, or `"new"` to pick one first. */
  target: string | "new" | null
  onClose: () => void
}

export function EditWorkdayDialog({ target, onClose }: EditWorkdayDialogProps) {
  return (
    <Dialog open={target !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {target !== null && <EditWorkdayBody key={target} target={target} />}
      </DialogContent>
    </Dialog>
  )
}

function EditWorkdayBody({ target }: { target: string }) {
  const { state } = useAppState()
  const now = useNow(1000)
  const todayKey = toDateKey(now)
  const [dateKey, setDateKey] = useState(target === "new" ? "" : target)
  const valid = isValidDateKey(dateKey) && dateKey <= todayKey

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {target === "new"
            ? "Log a workday"
            : format(fromDateKey(target), "EEEE, MMMM d, yyyy")}
        </DialogTitle>
        <DialogDescription>
          Entries are saved as soon as you confirm each one.
        </DialogDescription>
      </DialogHeader>

      {target === "new" && (
        <div className="space-y-2">
          <Label htmlFor="workday-date">Date</Label>
          <Input
            id="workday-date"
            type="date"
            max={todayKey}
            value={dateKey}
            onChange={(event) => setDateKey(event.target.value)}
          />
          {dateKey !== "" && state.workdays[dateKey] && (
            <p className="text-xs text-muted-foreground">This day already has entries: you are editing them.</p>
          )}
        </div>
      )}

      {valid && (
        <TimeEntryForm
          key={dateKey}
          dateKey={dateKey}
          timeFormat={state.settings.timeFormat}
          now={dateKey === todayKey ? now : null}
        />
      )}
    </>
  )
}
