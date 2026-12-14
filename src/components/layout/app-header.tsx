import { HistoryIcon, LayoutDashboardIcon } from "lucide-react"
import logoDark from "@/assets/logo-dark.png"
import logo from "@/assets/logo.png"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SettingsSheet } from "@/features/settings/components/settings-sheet"
import type { Route } from "@/hooks/use-hash-route"

interface AppHeaderProps {
  route: Route
  onNavigate: (route: Route) => void
}

export function AppHeader({ route, onNavigate }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-4 px-4">
        <a href="#/" className="flex shrink-0 items-center rounded-md" aria-label="Clockwise, today">
          <img src={logo} alt="Clockwise" width={124} height={30} className="h-7 w-auto dark:hidden" />
          <img
            src={logoDark}
            alt="Clockwise"
            width={124}
            height={30}
            className="hidden h-7 w-auto dark:block"
          />
        </a>
        <div className="flex items-center gap-2">
          <Tabs value={route} onValueChange={(value) => onNavigate(value as Route)}>
            <TabsList>
              <TabsTrigger value="dashboard" aria-label="Dashboard">
                <LayoutDashboardIcon />
                <span className="hidden sm:inline">Today</span>
              </TabsTrigger>
              <TabsTrigger value="history" aria-label="History">
                <HistoryIcon />
                <span className="hidden sm:inline">History</span>
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <SettingsSheet />
        </div>
      </div>
    </header>
  )
}
