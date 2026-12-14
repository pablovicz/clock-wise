import { TriangleAlertIcon, XIcon } from "lucide-react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useAppState } from "@/app/providers/app-state-context"

const MESSAGES = {
  unavailable: {
    title: "Local storage is unavailable",
    description:
      "This browser is blocking local storage (private mode or site settings). Your entries will be lost when you close the tab.",
  },
  corrupted: {
    title: "Saved data could not be read",
    description:
      "Clockwise started fresh. A copy of the unreadable data was kept in local storage, under a key starting with overclock:corrupted.",
  },
  "write-failed": {
    title: "Changes could not be saved",
    description:
      "The browser refused to store the latest changes, possibly because storage is full. Export a backup from Settings.",
  },
} as const

export function StorageAlert() {
  const { storageIssue, dismissStorageIssue } = useAppState()
  if (!storageIssue) return null
  const message = MESSAGES[storageIssue]

  return (
    <Alert variant="destructive" className="mx-auto max-w-3xl">
      <TriangleAlertIcon />
      <AlertTitle>{message.title}</AlertTitle>
      <AlertDescription>{message.description}</AlertDescription>
      <AlertAction>
        <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={dismissStorageIssue}>
          <XIcon />
        </Button>
      </AlertAction>
    </Alert>
  )
}
