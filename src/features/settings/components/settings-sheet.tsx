import { SettingsIcon } from "lucide-react"
import { useState, type FormEvent } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useAppState } from "@/app/providers/app-state-context"
import { ENTRY_FIELDS, ENTRY_LABELS } from "@/features/time-tracking/types"
import type { Theme, TimeFormat, UserSettings } from "@/types/app-state"
import { hasSettingsErrors, validateUserSettings } from "../domain/validate-settings"
import { BalanceInput } from "./balance-input"
import { DataManagement } from "./data-management"
import { DurationInput } from "./duration-input"

function Choice<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
}: {
  name: string
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <RadioGroup value={value} onValueChange={(next) => onChange(next as T)} className="flex flex-wrap gap-4">
        {options.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem id={`${name}-${option.value}`} value={option.value} />
            <Label htmlFor={`${name}-${option.value}`} className="font-normal">
              {option.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </fieldset>
  )
}

function SettingsForm({ onSaved }: { onSaved: () => void }) {
  const { state, actions } = useAppState()
  const [draft, setDraft] = useState<UserSettings>(state.settings)
  const [submitted, setSubmitted] = useState(false)
  const errors = validateUserSettings(draft)
  const shownErrors = submitted ? errors : {}

  const update = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitted(true)
    if (hasSettingsErrors(errors)) return
    actions.updateSettings(draft)
    toast.success("Settings saved.")
    onSaved()
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
        <DurationInput
          id="daily"
          label="Daily working hours"
          minutes={draft.dailyWorkingMinutes}
          onChange={(minutes) => update("dailyWorkingMinutes", minutes)}
          error={shownErrors.dailyWorkingMinutes}
        />
        <DurationInput
          id="max-overtime"
          label="Maximum daily overtime"
          minutes={draft.maximumOvertimeMinutes}
          onChange={(minutes) => update("maximumOvertimeMinutes", minutes)}
          error={shownErrors.maximumOvertimeMinutes}
        />
        <DurationInput
          id="overtime-goal"
          label="Overtime goal"
          description="Optional. Shown as a marker on the progress bar."
          minutes={draft.overtimeGoalMinutes}
          onChange={(minutes) => update("overtimeGoalMinutes", minutes)}
          error={shownErrors.overtimeGoalMinutes}
        />

        <p className="text-xs text-muted-foreground">
          Changes apply to today and the days ahead. Past workdays keep the settings they were
          recorded with.
        </p>

        <Separator />

        <fieldset
          className="space-y-2"
          aria-describedby={shownErrors.defaultTimes ? "default-times-error" : undefined}
        >
          <legend className="text-sm font-medium">Default times</legend>
          <p className="text-xs text-muted-foreground">
            Your usual schedule. Used to start a manual entry and to fill in a day at once. Leave a
            time empty for no default.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {ENTRY_FIELDS.map((field) => (
              <div key={field} className="space-y-1.5">
                <Label htmlFor={`default-${field}`} className="font-normal text-muted-foreground">
                  {ENTRY_LABELS[field]}
                </Label>
                <Input
                  id={`default-${field}`}
                  type="time"
                  aria-invalid={shownErrors.defaultTimes ? true : undefined}
                  value={draft.defaultTimes[field] ?? ""}
                  onChange={(event) =>
                    update("defaultTimes", {
                      ...draft.defaultTimes,
                      [field]: event.target.value === "" ? null : event.target.value,
                    })
                  }
                  className="font-mono tabular-nums"
                />
              </div>
            ))}
          </div>
          {shownErrors.defaultTimes && (
            <p id="default-times-error" role="alert" className="text-xs text-destructive">
              {shownErrors.defaultTimes}
            </p>
          )}
        </fieldset>

        <Separator />

        <BalanceInput
          id="initial-balance"
          label="Initial hour bank balance"
          description="Hours you already had in the bank, or owed (negative), before using Clockwise."
          minutes={draft.initialBalanceMinutes}
          onChange={(minutes) => update("initialBalanceMinutes", minutes)}
          error={shownErrors.initialBalanceMinutes}
        />
        <div className="space-y-2">
          <Label htmlFor="initial-balance-date">Count days from</Label>
          <p className="text-xs text-muted-foreground">
            Optional. The date of that balance: recorded days before it are not added again.
          </p>
          <Input
            id="initial-balance-date"
            type="date"
            aria-invalid={shownErrors.initialBalanceDate ? true : undefined}
            value={draft.initialBalanceDate ?? ""}
            onChange={(event) =>
              update("initialBalanceDate", event.target.value === "" ? null : event.target.value)
            }
            className="w-44"
          />
          {shownErrors.initialBalanceDate && (
            <p role="alert" className="text-xs text-destructive">
              {shownErrors.initialBalanceDate}
            </p>
          )}
        </div>

        <Separator />

        <Choice<Theme>
          name="theme"
          label="Appearance"
          value={draft.theme}
          onChange={(value) => update("theme", value)}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ]}
        />
        <Choice<TimeFormat>
          name="time-format"
          label="Time format"
          value={draft.timeFormat}
          onChange={(value) => update("timeFormat", value)}
          options={[
            { value: "24h", label: "24-hour" },
            { value: "12h", label: "12-hour" },
          ]}
        />

        <Separator />

        <DataManagement />
      </div>
      <SheetFooter className="border-t">
        <Button type="submit">Save settings</Button>
      </SheetFooter>
    </form>
  )
}

export function SettingsSheet() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Settings">
          <SettingsIcon />
        </Button>
      </SheetTrigger>
      <SheetContent
        className="w-full gap-0 sm:max-w-md"
        onOpenAutoFocus={(event) => {
          // Focus the panel, not the first field: no keyboard popping up on phones.
          event.preventDefault()
          ;(event.currentTarget as HTMLElement).focus()
        }}
      >
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
          <SheetDescription>Your workday, overtime limit and preferences.</SheetDescription>
        </SheetHeader>
        {open && <SettingsForm onSaved={() => setOpen(false)} />}
      </SheetContent>
    </Sheet>
  )
}
