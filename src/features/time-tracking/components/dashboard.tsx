import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useAppState } from "@/app/providers/app-state-context"
import { toDateKey } from "../domain/workday"
import { useCounterClock, useWorkCounter } from "../hooks/use-work-counter"
import { useWorkday } from "../hooks/use-workday"
import { ClockOutCard } from "./clock-out-card"
import { TimeEntryForm } from "./time-entry-form"
import { WorkCounter } from "./work-counter"
import { WorkProgress } from "./work-progress"
import { WorkdaySummary } from "./workday-summary"

export function Dashboard() {
  const { state } = useAppState()
  const { timeFormat } = state.settings
  const now = useCounterClock()
  // The day key follows the clock, so a new workday appears at midnight.
  const todayKey = toDateKey(now)
  const { entries, settings } = useWorkday(todayKey)
  const metrics = useWorkCounter(entries, settings, now)

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-center gap-8 pt-4 sm:pt-8">
        <WorkCounter now={now} metrics={metrics} />
        <div className="w-full max-w-xl">
          <WorkProgress metrics={metrics} settings={settings} />
        </div>
      </div>

      <ClockOutCard metrics={metrics} settings={settings} timeFormat={timeFormat} now={now} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-[0.7rem] font-medium tracking-[0.2em] text-muted-foreground uppercase">
              Time entries
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TimeEntryForm key={todayKey} dateKey={todayKey} timeFormat={timeFormat} now={now} />
          </CardContent>
        </Card>
        <Card size="sm">
          <CardHeader>
            <CardTitle className="text-[0.7rem] font-medium tracking-[0.2em] text-muted-foreground uppercase">
              Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WorkdaySummary metrics={metrics} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
