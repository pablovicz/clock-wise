import { format } from "date-fns"
import { DownloadIcon, Trash2Icon, UploadIcon } from "lucide-react"
import { useRef, useState, type ChangeEvent } from "react"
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
import { Button } from "@/components/ui/button"
import { useAppState } from "@/app/providers/app-state-context"
import { deserializeState } from "@/infrastructure/storage/local-storage"
import type { AppState } from "@/types/app-state"

export function DataManagement() {
  const { state, actions } = useAppState()
  const fileInput = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<AppState | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `clockwise-backup-${format(new Date(), "yyyy-MM-dd")}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  async function readImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return
    try {
      setPendingImport(deserializeState(await file.text()))
    } catch (error) {
      const reason =
        error instanceof SyntaxError
          ? "The file is not valid JSON."
          : error instanceof Error
            ? error.message
            : "The file could not be read."
      toast.error("Import failed", { description: reason })
    }
  }

  const importCount = pendingImport ? Object.keys(pendingImport.workdays).length : 0

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-medium">Data</h3>
        <p className="text-xs text-muted-foreground">
          Everything stays in this browser. Export a backup to move it elsewhere.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={exportData}>
          <DownloadIcon data-icon="inline-start" />
          Export JSON
        </Button>
        <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
          <UploadIcon data-icon="inline-start" />
          Import JSON
        </Button>
        <Button variant="destructive" size="sm" onClick={() => setConfirmClear(true)}>
          <Trash2Icon data-icon="inline-start" />
          Clear all data
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={readImport}
        />
      </div>

      <AlertDialog open={pendingImport !== null} onOpenChange={(open) => !open && setPendingImport(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace all data?</AlertDialogTitle>
            <AlertDialogDescription>
              The backup holds {importCount} {importCount === 1 ? "workday" : "workdays"} and its own
              settings. They will replace everything currently stored in this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingImport) {
                  actions.replaceState(pendingImport)
                  toast.success("Backup imported.")
                }
                setPendingImport(null)
              }}
            >
              Replace data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all local data?</AlertDialogTitle>
            <AlertDialogDescription>
              Every workday and your settings will be deleted from this browser. Export a backup
              first if you may need them. This can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => actions.resetState()}>
              Clear data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
