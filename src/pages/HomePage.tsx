import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { DEMO_TRIP_ID } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID } from "@/data/demoHokkaido"
import { useFamily } from "@/lib/familyStore"
import { formatRange, tripTiming, type TripTiming } from "@/lib/format"
import { useTrips } from "@/lib/store"
import type { Trip } from "@/lib/types"

const prompts = [
  "Plan a school holiday with young kids",
  "Travelling with grandparents",
  "Keep the trip within our budget",
]

const tripGroups: { timing: TripTiming; title: string; empty: string }[] = [
  { timing: "upcoming", title: "Upcoming trips", empty: "No upcoming trips yet." },
  { timing: "on-trip", title: "Ongoing trips", empty: "No trip is underway today." },
  { timing: "past", title: "Past trips", empty: "No past trips yet." },
]

const statusLabel = {
  upcoming: "Planning",
  "on-trip": "Ongoing",
  past: "Completed",
} as const

export function HomePage() {
  const { trips } = useTrips()
  const family = useFamily()
  const navigate = useNavigate()
  const [idea, setIdea] = useState("")
  const selected = family.profiles.filter((profile) => family.context.selectedMemberIds.includes(profile.memberId))

  function start(example: boolean, prompt = idea) {
    const query = new URLSearchParams()
    if (example) query.set("example", "1")
    if (prompt.trim()) query.set("prompt", prompt.trim())
    navigate(`/plan?${query.toString()}`)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
      <p className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-primary-foreground uppercase">Live</p>
      <h1 className="mt-3 max-w-3xl text-4xl text-balance sm:text-5xl">My trips</h1>
      <p className="mt-4 max-w-2xl text-base text-muted-foreground">
        Upcoming, ongoing, and past trips come first. Family planning and the next trip idea sit below them.
      </p>

      <section className="mt-8" id="my-trips">
        {trips.length === 0 ? (
          <div className="rounded-3xl border border-dashed bg-card px-4 py-8">
            <p className="text-sm text-muted-foreground">No saved trips yet. Plan the Melbourne example, then save it here.</p>
            <Button type="button" className="mt-4" onClick={() => start(true)}>Try the Melbourne example</Button>
          </div>
        ) : (
          <div className="grid gap-6">
            {tripGroups.map((group) => {
              const items = trips.filter((trip) => tripTiming(trip) === group.timing)
              if (group.timing === "on-trip" && items.length === 0) return null
              return (
                <div key={group.timing}>
                  <h2 className="text-2xl">{group.title}</h2>
                  {items.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">{group.empty}</p>
                  ) : (
                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                      {items.map((trip) => <TripCard key={trip.id} trip={trip} onPlanExample={() => start(true)} />)}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="mt-8 rounded-3xl border bg-card p-5 shadow-sm">
        <p className="text-xs font-medium tracking-[0.16em] text-primary uppercase">Planning for your family</p>
        <h2 className="mt-2 text-2xl">{family.household.name} · {selected.length} travellers, 3 generations</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {selected.map((profile) => (
            <span key={profile.memberId} className="rounded-full bg-secondary px-3 py-1 text-sm">{profile.displayName}</span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {["Relaxed pace", "Afternoon rest", "Shorter walks"].map((chip) => <span key={chip} className="rounded-full border px-3 py-1">{chip}</span>)}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{family.context.confirmed ? "These travellers are confirmed for the Melbourne plan." : "These travellers are shown for the example. Confirm who is coming in the planner before a draft is made."}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="outline"><Link to="/family">View / edit family profiles</Link></Button>
          <Button asChild variant="outline"><Link to="/plan">Choose travellers</Link></Button>
        </div>
      </section>

      <section className="mt-6 rounded-3xl border bg-card p-5 shadow-sm">
        <label htmlFor="trip-idea" className="text-lg font-medium">Tell us about your next family trip</label>
        <Textarea id="trip-idea" className="mt-3 min-h-28" value={idea} onChange={(event) => setIdea(event.target.value)} placeholder="We're heading to Melbourne with two kids and their grandparents. Can you help us plan a relaxed 7-day holiday?" />
        <p className="mt-2 text-sm text-muted-foreground">Try a guided example of the future planner. Responses are pre-written for this demo.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={() => start(false)}>Plan with AI</Button>
          <Button type="button" variant="outline" onClick={() => { setIdea("We're heading to Melbourne with two kids and their grandparents. Can you help us plan a relaxed 7-day holiday?"); start(true) }}>Try the Melbourne example</Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {prompts.map((prompt) => (
            <Button key={prompt} type="button" size="sm" variant="secondary" onClick={() => { setIdea(prompt); start(true, prompt) }}>{prompt}</Button>
          ))}
        </div>
      </section>
    </div>
  )
}

function TripCard({ trip, onPlanExample }: { trip: Trip; onPlanExample: () => void }) {
  const timing = tripTiming(trip)
  const days = trip.days.length
  const melbourne = trip.id === DEMO_TRIP_ID
  const hokkaido = trip.id === HOKKAIDO_TRIP_ID
  return (
    <li className="rounded-3xl border bg-card p-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-primary uppercase">{statusLabel[timing]}</p>
      <h3 className="mt-1 text-2xl">{trip.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{formatRange(trip.start, trip.end)} · {days} days · {trip.people.length} travellers</p>
      {melbourne ? (
        <>
          <p className="mt-2 text-sm">{trip.party}</p>
          <p className="mt-2 text-sm text-muted-foreground">A relaxed winter holiday with animals, trains and time to rest.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild><Link to={`/trip/${DEMO_TRIP_ID}`}>Explore itinerary</Link></Button>
            <Button type="button" variant="outline" onClick={onPlanExample}>Try planning this trip</Button>
          </div>
        </>
      ) : null}
      {hokkaido ? (
        <div className="mt-4">
          <Button asChild variant="outline"><Link to={`/trip/${HOKKAIDO_TRIP_ID}`}>View details</Link></Button>
        </div>
      ) : null}
      {!melbourne && !hokkaido ? (
        <div className="mt-4">
          <Button asChild variant="outline"><Link to={`/trip/${trip.id}`}>Open trip</Link></Button>
        </div>
      ) : null}
    </li>
  )
}
