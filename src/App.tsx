import { Link, Navigate, Route, Routes } from "react-router-dom"
import { HomePage } from "@/pages/HomePage"
import { FamilyPage } from "@/pages/FamilyPage"
import { TripPage } from "@/pages/TripPage"
import { SharedTripPage } from "@/pages/SharedTripPage"
import { HowItWorksPage } from "@/pages/HowItWorksPage"
import { PlannerPage } from "@/pages/PlannerPage"
import { ShareableItineraryPage, ShareRedirect } from "@/pages/ShareableItineraryPage"
import { DemoWalkthroughBanner } from "@/components/DemoWalkthroughBanner"
import { Button } from "@/components/ui/button"
import { demoBasePath, resetDemoStorage } from "@/lib/demoStorage"

function resetDemo() {
  if (!window.confirm("Reset the demo? This clears only the demo trips, family profiles, and planner state on this device.")) return
  resetDemoStorage()
  window.location.assign(demoBasePath())
}

export default function App() {
  return (
    <div className="min-h-svh">
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-950">
        Interactive demo • Sample AI responses • No live bookings or account required.
      </div>
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-display text-2xl tracking-tight">ReadySetRoam</Link>
          <nav className="flex flex-wrap items-center gap-3" aria-label="Main">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">How it works</Link>
            <Link to="/plan" className="text-sm text-muted-foreground hover:text-foreground">Plan a trip</Link>
            <Link to="/trips" className="text-sm text-muted-foreground hover:text-foreground">My trips</Link>
            <Link to="/family" className="text-sm text-muted-foreground hover:text-foreground">My family</Link>
            <Button type="button" variant="outline" size="sm" onClick={resetDemo}>Reset demo</Button>
          </nav>
        </div>
      </header>
      <DemoWalkthroughBanner />
      <Routes>
        <Route path="/" element={<HowItWorksPage />} />
        <Route path="/trips" element={<HomePage />} />
        <Route path="/plan" element={<PlannerPage />} />
        <Route path="/sample-draft" element={<Navigate to="/plan" replace />} />
        <Route path="/family" element={<FamilyPage />} />
        <Route path="/people" element={<Navigate to="/family" replace />} />
        <Route path="/how-it-works" element={<Navigate to="/" replace />} />
        <Route path="/instructions" element={<Navigate to="/" replace />} />
        <Route path="/guest" element={<SharedTripPage />} />
        <Route path="/share/melbourne-family" element={<ShareableItineraryPage />} />
        <Route path="/share/hokkaido-family" element={<ShareRedirect />} />
        <Route path="/share/:tripId" element={<ShareableItineraryPage />} />
        <Route path="/trip/:tripId" element={<TripPage />} />
        <Route
          path="*"
          element={
            <div className="mx-auto max-w-xl px-4 py-16">
              <h1 className="text-3xl">This page is not part of the demo.</h1>
              <Button asChild className="mt-6"><Link to="/">Back home</Link></Button>
            </div>
          }
        />
      </Routes>
    </div>
  )
}
