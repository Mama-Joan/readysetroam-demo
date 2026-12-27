import { Link, Route, Routes } from "react-router-dom"
import { HomePage } from "@/pages/HomePage"
import { PeoplePage } from "@/pages/PeoplePage"
import { TripPage } from "@/pages/TripPage"
import { SharedTripPage } from "@/pages/SharedTripPage"
import { InstructionsPage } from "@/pages/InstructionsPage"
import { SampleDraftPage } from "@/pages/SampleDraftPage"
import { ShareableItineraryPage } from "@/pages/ShareableItineraryPage"
import { Button } from "@/components/ui/button"
import { resetDemoStorage } from "@/lib/demoStorage"

function resetDemo() {
  if (!window.confirm("Reset the demo? This clears only the demo trips and profile notes on this device.")) return
  resetDemoStorage()
  window.location.assign("/")
}

export default function App() {
  return (
    <div className="min-h-svh">
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-950">
        Demo. Changes stay on this device and do not update the family site.
      </div>
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-display text-2xl tracking-tight">
            readysetroam
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/instructions" className="text-sm text-muted-foreground hover:text-foreground">
              Instructions
            </Link>
            <Link to="/sample-draft" className="text-sm text-muted-foreground hover:text-foreground">
              Sample itinerary draft
            </Link>
            <Link to="/share/hokkaido-family" className="text-sm text-muted-foreground hover:text-foreground">
              Shareable itinerary
            </Link>
            <Link to="/guest" className="text-sm text-muted-foreground hover:text-foreground">
              Sample guest view
            </Link>
            <Link to="/people" className="text-sm text-muted-foreground hover:text-foreground">
              People
            </Link>
            <Button type="button" variant="outline" size="sm" onClick={resetDemo}>
              Reset demo
            </Button>
          </div>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/people" element={<PeoplePage />} />
        <Route path="/guest" element={<SharedTripPage />} />
        <Route path="/instructions" element={<InstructionsPage />} />
        <Route path="/sample-draft" element={<SampleDraftPage />} />
        <Route path="/share/hokkaido-family" element={<ShareableItineraryPage />} />
        <Route path="/trip/:tripId" element={<TripPage />} />
        <Route
          path="*"
          element={
            <div className="mx-auto max-w-xl px-4 py-16">
              <h1 className="text-3xl">This page is not part of a trip.</h1>
              <Button asChild className="mt-6">
                <Link to="/">Back to the trips</Link>
              </Button>
            </div>
          }
        />
      </Routes>
    </div>
  )
}
