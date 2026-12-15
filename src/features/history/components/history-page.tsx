import { addMonths, format, isSameMonth } from "date-fns"
import { ChevronLeftIcon, ChevronRightIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAppState } from "@/app/providers/app-state-context"
import { fromDateKey } from "@/features/time-tracking/domain/workday"
import { useNow } from "@/hooks/use-now"
import { cn } from "@/lib/utils"
import {
  formatBalance,
  formatClock,
  formatDuration,
  formatSignedDuration,
} from "@/lib/time-format"
import {
  hourBankBalance,
  monthRange,
  summarizeDay,
  totalize,
  weekRange,
  workdaysBetween,
} from "../domain/summary"
import { EditWorkdayDialog } from "./edit-workday-dialog"

function Stat({
  label,
  value,
  hint,
  valueClassName,
}: {
  label: string
  value: string
  hint?: string
  valueClassName?: string
}) {
  return (
    <Card size="sm">
      <CardContent className="space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("font-mono text-2xl font-medium tabular-nums", valueClassName)}>{value}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

export function HistoryPage() {
  const { state, actions } = useAppState()
  const now = useNow(15_000)
  const [month, setMonth] = useState(() => new Date())
  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const { timeFormat } = state.settings

  const days = useMemo(() => {
    const [start, end] = monthRange(month)
    return workdaysBetween(state.workdays, start, end).map((w) => summarizeDay(w, now))
  }, [state.workdays, month, now])

  const monthTotals = totalize(days)
  const weekTotals = useMemo(() => {
    const [start, end] = weekRange(now)
    return totalize(workdaysBetween(state.workdays, start, end).map((w) => summarizeDay(w, now)))
  }, [state.workdays, now])
  const bankMs = useMemo(
    () => hourBankBalance(state.workdays, state.settings, now),
    [state.workdays, state.settings, now],
  )

  const isCurrentMonth = isSameMonth(month, now)
  const clock = (iso: string | null) => (iso ? formatClock(new Date(iso), timeFormat) : "--:--")

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pt-4 sm:pt-8">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous month"
            onClick={() => setMonth((m) => addMonths(m, -1))}
          >
            <ChevronLeftIcon />
          </Button>
          <h1 className="min-w-36 text-center text-lg font-medium">{format(month, "MMMM yyyy")}</h1>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next month"
            disabled={isCurrentMonth}
            onClick={() => setMonth((m) => addMonths(m, 1))}
          >
            <ChevronRightIcon />
          </Button>
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
          <PlusIcon data-icon="inline-start" />
          Log day
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat
          label="Hour bank"
          value={formatBalance(bankMs)}
          hint={
            state.settings.initialBalanceDate
              ? `Since ${format(fromDateKey(state.settings.initialBalanceDate), "MMM d, yyyy")}`
              : "All recorded days"
          }
          valueClassName={
            bankMs >= 60_000
              ? "text-emerald-600 dark:text-emerald-400"
              : bankMs <= -60_000
                ? "text-red-600 dark:text-red-400"
                : undefined
          }
        />
        <Stat
          label="Total overtime"
          value={formatDuration(monthTotals.overtimeMs)}
          hint={format(month, "MMMM")}
        />
        <Stat
          label="Overtime this week"
          value={formatDuration(weekTotals.overtimeMs)}
          hint="Monday to Sunday"
        />
        <Stat
          label="Worked"
          value={formatDuration(monthTotals.workedMs)}
          hint={`${monthTotals.days} ${monthTotals.days === 1 ? "day" : "days"}`}
        />
      </div>

      {days.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No workdays recorded in {format(month, "MMMM yyyy")}.
        </p>
      ) : (
        <Card size="sm" className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Date</TableHead>
                <TableHead className="hidden sm:table-cell">Entries</TableHead>
                <TableHead className="text-right">Worked</TableHead>
                <TableHead className="text-right">Overtime</TableHead>
                <TableHead className="w-20 pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map(({ workday, metrics, isToday }) => (
                <TableRow key={workday.id}>
                  <TableCell className="pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{format(fromDateKey(workday.date), "EEE, MMM d")}</span>
                      {isToday && <Badge variant="secondary">Today</Badge>}
                      {metrics.isIncomplete && (
                        <Badge variant="outline" className="text-amber-700 dark:text-amber-300">
                          Incomplete
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden font-mono text-muted-foreground tabular-nums sm:table-cell">
                    {clock(workday.entries.clockIn)} – {clock(workday.entries.clockOut)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatDuration(metrics.workedMs)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-mono tabular-nums",
                      metrics.exceededOvertimeMs >= 60_000
                        ? "text-red-600 dark:text-red-400"
                        : metrics.overtimeMs >= 60_000
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground",
                    )}
                  >
                    {formatSignedDuration(metrics.overtimeMs)}
                  </TableCell>
                  <TableCell className="pr-4">
                    <div className="flex justify-end gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${workday.date}`}
                        onClick={() => setEditing(workday.date)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${workday.date}`}
                        onClick={() => setDeleting(workday.date)}
                      >
                        <Trash2Icon />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <EditWorkdayDialog target={editing} onClose={() => setEditing(null)} />

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this workday?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting && format(fromDateKey(deleting), "EEEE, MMMM d, yyyy")} and all its
              entries will be removed. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleting) {
                  actions.deleteWorkday(deleting)
                  toast.success("Workday deleted.")
                }
                setDeleting(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
