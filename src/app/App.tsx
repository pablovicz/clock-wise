import { AppHeader } from "@/components/layout/app-header"
import { StorageAlert } from "@/components/layout/storage-alert"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { HistoryPage } from "@/features/history/components/history-page"
import { Dashboard } from "@/features/time-tracking/components/dashboard"
import { useHashRoute } from "@/hooks/use-hash-route"
import { AppStateProvider } from "./providers/app-state-provider"
import { ThemeProvider } from "./providers/theme-provider"

export function App() {
  const [route, navigate] = useHashRoute()

  return (
    <AppStateProvider>
      <ThemeProvider>
        <TooltipProvider delayDuration={200}>
          <div className="min-h-svh">
            <AppHeader route={route} onNavigate={navigate} />
            <main className="space-y-4 px-4 pb-16">
              <div className="pt-4 empty:hidden">
                <StorageAlert />
              </div>
              {route === "history" ? <HistoryPage /> : <Dashboard />}
            </main>
          </div>
          <Toaster position="bottom-center" />
        </TooltipProvider>
      </ThemeProvider>
    </AppStateProvider>
  )
}
