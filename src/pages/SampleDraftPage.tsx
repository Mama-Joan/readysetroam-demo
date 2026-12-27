import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SAMPLE_DRAFT_ID, buildSampleDraft } from "@/data/sampleDraft"
import { validateTrip } from "@/lib/tripImport"
import { useTrips } from "@/lib/store"
import type { Trip } from "@/lib/types"

const steps = [
  { id: "details", label: "1. Enter the trip" },
  { id: "review", label: "2. Review the sample" },
  { id: "save", label: "3. Save or discard" },
] as const

type StepId = (typeof steps)[number]["id"]

export function SampleDraftPage() {
  const { trips, addTrip } = useTrips()
  const [step, setStep] = useState<StepId>("details")
  const [destination, setDestination] = useState("Cedar Bay")
  const [start, setStart] = useState("2027-04-16")
  const [end, setEnd] = useState("2027-04-18")
  const [travellers, setTravellers] = useState("Alex, Sam")
  const [draft, setDraft] = useState<Trip | null>(null)
  const [error, setError] = useState("")
  const alreadySaved = trips.some((trip) => trip.id === SAMPLE_DRAFT_ID)
  const [saved, setSaved] = useState(false)

  function showSample() {
    setError("")
    if (!destination.trim() || !start || !end) {
      setError("Add a destination and both dates.")
      return
    }
    if (end < start) {
      setError("The last day needs to be on or after the first day.")
      return
    }
    try {
      setDraft(validateTrip(buildSampleDraft({ destination, start, end, travellers })))
      setStep("review")
    } catch (err) {
      setError(err instanceof Error ? err.message : "The sample draft could not be prepared.")
    }
  }

  function updateStop(dayId: string, stopId: string, field: "time" | "title", value: string) {
    setDraft((current) => {
      if (!current) return current
      return {
        ...current,
        days: current.days.map((day) => day.id !== dayId ? day : {
          ...day,
          stops: day.stops.map((stop) => stop.id === stopId ? { ...stop, [field]: value } : stop),
        }),
      }
    })
  }

  function removeStop(dayId: string, stopId: string) {
    setDraft((current) => {
      if (!current) return current
      return {
        ...current,
        days: current.days.map((day) => day.id !== dayId ? day : {
          ...day,
          stops: day.stops.filter((stop) => stop.id !== stopId),
        }),
      }
    })
  }

  function discard() {
    setDraft(null)
    setStep("details")
    toast.success("Sample draft discarded")
  }

  async function save() {
    if (!draft) return
    setError("")
    try {
      if (alreadySaved) throw new Error("This sample draft is already in the demo trips.")
      await addTrip(validateTrip(draft))
      setSaved(true)
      setStep("save")
      toast.success("Sample draft saved in this demo")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save the sample draft")
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Sample itinerary draft</p>
      <h1 className="mt-2 text-4xl text-balance">Try a recommended itinerary</h1>
      <p className="mt-4 text-base text-muted-foreground">
        This walkthrough shows the planned draft experience. It does not call an AI model, and it does not ask for a key. The itinerary is a labelled sample.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Sample draft steps">
        {steps.map((item) => (
          <Button key={item.id} type="button" size="sm" variant={step === item.id ? "default" : "outline"} onClick={() => { if (item.id === "details" || (item.id === "review" && draft) || (item.id === "save" && (saved || alreadySaved))) setStep(item.id) }}>
            {item.label}
          </Button>
        ))}
      </div>

      <section className="mt-6 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        {step === "details" && (
          <div className="grid gap-3">
            <h2 className="text-2xl">Enter destination, dates, and travellers</h2>
            <p className="text-sm text-muted-foreground">The form starts with sample values. Change them if you want. The next screen still shows a sample plan, not a live recommendation.</p>
            <div className="grid gap-1.5">
              <Label htmlFor="draft-destination">Destination</Label>
              <Input id="draft-destination" value={destination} onChange={(event) => setDestination(event.target.value)} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="draft-start">First day</Label>
                <Input id="draft-start" type="date" value={start} onChange={(event) => setStart(event.target.value)} />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="draft-end">Last day</Label>
                <Input id="draft-end" type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="draft-travellers">Travellers, separated by commas</Label>
              <Input id="draft-travellers" value={travellers} onChange={(event) => setTravellers(event.target.value)} />
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <Button type="button" onClick={showSample}>Show the sample itinerary</Button>
          </div>
        )}

        {step === "review" && draft && (
          <div className="space-y-4">
            <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">Sample recommended itinerary. No AI ran. Nothing here is booked.</p>
            <h2 className="text-2xl">{draft.title}</h2>
            <p className="text-sm">{draft.destination} · {draft.start} to {draft.end}</p>
            <p className="text-sm text-muted-foreground">{draft.party}</p>
            {draft.days.map((day) => (
              <div key={day.id} className="rounded-2xl border p-4">
                <h3 className="text-lg">{day.label} · {day.title}</h3>
                <p className="text-sm text-muted-foreground">{day.date}</p>
                <div className="mt-3 grid gap-3">
                  {day.stops.map((stop) => (
                    <div key={stop.id} className="grid gap-2 sm:grid-cols-[7rem_1fr_auto]">
                      <Input aria-label={`Time for ${stop.title}`} value={stop.time} onChange={(event) => updateStop(day.id, stop.id, "time", event.target.value)} />
                      <Input aria-label={`Title for ${stop.title}`} value={stop.title} onChange={(event) => updateStop(day.id, stop.id, "title", event.target.value)} />
                      <Button type="button" variant="ghost" onClick={() => removeStop(day.id, stop.id)}>Remove</Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => void save()}>Save sample into this demo</Button>
              <Button type="button" variant="outline" onClick={discard}>Discard sample</Button>
            </div>
          </div>
        )}

        {step === "save" && (saved || alreadySaved) && (
          <div className="space-y-3">
            <h2 className="text-2xl">Saved in this demo</h2>
            <p className="text-sm leading-6">The sample itinerary is now in the demo trips on this device. You can open it and keep editing. Reset demo removes it. The family site is unchanged.</p>
            <Button asChild>
              <Link to={`/trip/${SAMPLE_DRAFT_ID}`}>Open the saved sample trip</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}
