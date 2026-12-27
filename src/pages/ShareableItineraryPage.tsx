import { useMemo, useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { DEMO_TRIP_ID } from "@/data/demoMelbourne"
import { resolveTrip, useTrips } from "@/lib/store"
import { stopVisible, toPublicTrip, type ShareTab } from "@/lib/shareView"

const tabs: ShareTab[] = ["All travellers", "Parents & kids", "Grandparents"]

export function ShareRedirect() {
  return <Navigate to="/share/melbourne-family" replace />
}

export function ShareableItineraryPage() {
  const { tripId } = useParams()
  const { trips } = useTrips()
  const resolved = resolveTrip(!tripId || tripId === "melbourne-family" ? DEMO_TRIP_ID : tripId, trips)
  const [tab, setTab] = useState<ShareTab>("All travellers")
  const [openDay, setOpenDay] = useState("")
  const [copied, setCopied] = useState<"yes" | "no" | "">("")
  const shareUrl = useMemo(() => `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}/share/melbourne-family`, [])

  if (!resolved) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-3xl">This share link is not part of the demo.</h1>
        <Button asChild className="mt-6"><Link to="/">Back home</Link></Button>
      </main>
    )
  }

  const view = toPublicTrip(resolved.trip, resolved.example)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied("yes")
    } catch {
      setCopied("no")
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
      <p className="text-sm text-muted-foreground">ReadySetRoam demo · Shareable itinerary · View only</p>
      {view.example ? <p className="text-sm font-medium text-primary">Example itinerary</p> : null}
      <h1 className="text-4xl text-balance">{view.title}</h1>
      <p>6 to 12 June 2027 · 7 days, 6 nights</p>
      <p>{view.summary}</p>
      <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
        Demo link opens the public sample. Edits are visible only on this device. Private family notes, ages, and money stay off this page.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => void copyLink()}>{copied === "yes" ? "Link copied" : copied === "no" ? "Could not copy the link" : "Copy share link"}</Button>
        <Button asChild variant="outline"><Link to="/">Back home</Link></Button>
      </div>
      <p className="break-all text-sm text-muted-foreground">{shareUrl}</p>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Who is travelling">
        {tabs.map((item) => (
          <Button key={item} type="button" size="sm" variant={tab === item ? "default" : "outline"} role="tab" aria-selected={tab === item} onClick={() => setTab(item)}>{item}</Button>
        ))}
      </div>
      {view.days.map((day) => {
        const stops = day.stops.filter((stop) => stopVisible(stop.group, tab))
        if (!stops.length) return null
        const open = openDay === day.id || (!openDay && day.id === view.days[0].id)
        return (
          <section key={day.id} className="rounded-3xl border bg-card p-4 shadow-sm">
            <button type="button" className="w-full text-left" onClick={() => setOpenDay(open ? "closed" : day.id)}>
              <p className="text-xs font-medium tracking-wide text-primary uppercase">{day.label} · {day.date}</p>
              <h2 className="mt-1 text-2xl">{day.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{day.route}</p>
            </button>
            {open && openDay !== "closed" ? (
              <div className="mt-4 space-y-3">
                {day.warning ? <p className="rounded-2xl bg-accent px-3 py-2 text-sm">{day.warning}</p> : null}
                {(["Together", "Parents & kids", "Grandparents"] as const).map((group) => {
                  const groupStops = stops.filter((stop) => stop.group === group)
                  if (!groupStops.length) return null
                  if (tab !== "All travellers" && group !== "Together" && group !== tab) return null
                  return (
                    <div key={group}>
                      {tab === "All travellers" ? <h3 className="mb-2 text-sm font-medium">{group}</h3> : null}
                      {groupStops.map((stop) => (
                        <article key={stop.id} className="mb-2 rounded-2xl border bg-white/80 p-3">
                          <p className="text-sm font-medium">{stop.time} · {stop.title}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{stop.group} · {stop.optional ? "Optional" : stop.status}</p>
                          {stop.meetingPoint ? <p className="mt-1 text-sm">Meeting point: {stop.meetingPoint}</p> : null}
                          {stop.notes ? <p className="mt-1 text-sm text-muted-foreground">{stop.notes}</p> : null}
                        </article>
                      ))}
                    </div>
                  )
                })}
              </div>
            ) : null}
          </section>
        )
      })}
      <section className="rounded-3xl border bg-card p-4">
        <h2 className="text-2xl">Stay and flights</h2>
        {view.stays.map((stay) => <p key={stay.name} className="mt-2 text-sm">{stay.name} · {stay.checkIn} to {stay.checkOut} · {stay.who}</p>)}
        {view.flights.map((flight) => <p key={flight.from + flight.departDate} className="mt-2 text-sm">{flight.from} to {flight.to} · {flight.departDate} {flight.departTime} to {flight.arriveTime}</p>)}
      </section>
      <section className="rounded-3xl border bg-card p-4">
        <h2 className="text-2xl">Before you go</h2>
        <p className="mt-2 text-sm">{view.prepNote}</p>
      </section>
    </main>
  )
}
