import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { sampleChatgptPrompt, sampleChatgptTrip } from "@/data/sampleChatgptTrip"
import { parseTripImport } from "@/lib/tripImport"
import { useTrips } from "@/lib/store"

const steps = [
  { id: "connect", label: "1. Connect" },
  { id: "build", label: "2. Build" },
  { id: "bring", label: "3. Bring it in" },
  { id: "try", label: "4. Try the sample" },
] as const

type StepId = (typeof steps)[number]["id"]

export function InstructionsPage() {
  const { trips, addTrip } = useTrips()
  const [step, setStep] = useState<StepId>("connect")
  const [preview, setPreview] = useState(false)
  const [error, setError] = useState("")
  const sample = useMemo(() => parseTripImport(JSON.stringify({ version: 1, trip: sampleChatgptTrip })), [])
  const alreadyAdded = trips.some((trip) => trip.id === sample.id)
  const stepIndex = steps.findIndex((item) => item.id === step)

  async function addSample() {
    setError("")
    try {
      if (alreadyAdded) return
      await addTrip(sample)
      toast.success("Sample itinerary added on this device")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to add the sample")
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Instructions</p>
      <h1 className="mt-2 text-4xl text-balance">Bring a ChatGPT itinerary into readysetroam</h1>
      <p className="mt-4 text-base text-muted-foreground">
        This demo cannot connect to ChatGPT. It does not sign in to a ChatGPT project, and it does not call ChatGPT, Supabase, or the family site. The steps below are the real steps. The sample lets you try the import here.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Instruction steps">
        {steps.map((item) => (
          <Button
            key={item.id}
            type="button"
            size="sm"
            variant={step === item.id ? "default" : "outline"}
            role="tab"
            aria-selected={step === item.id}
            onClick={() => setStep(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <section className="mt-6 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
        {step === "connect" ? (
          <div className="space-y-3">
            <h2 className="text-2xl">Connect a ChatGPT project</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-6">
              <li>In ChatGPT, create a project for the trip, for example “Penang weekend”.</li>
              <li>Add project instructions that ask for a readysetroam trip: days, stops, places with map coordinates, stays, flights, and people.</li>
              <li>Tell the project to leave confirmation numbers blank, and to mark anything that is not booked as planned.</li>
              <li>Keep the project for this trip only, so later changes stay with the same itinerary.</li>
            </ol>
            <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
              A real ChatGPT connection cannot run inside this demo. Use these steps in ChatGPT yourself when you are on the family app. Here, continue with the sample.
            </p>
          </div>
        ) : null}

        {step === "build" ? (
          <div className="space-y-3">
            <h2 className="text-2xl">Build an itinerary there</h2>
            <p className="text-sm leading-6">Ask the project for the days, who is travelling, and what is already booked. A useful first message looks like this:</p>
            <blockquote className="rounded-2xl bg-muted px-4 py-3 text-sm leading-6">{sampleChatgptPrompt}</blockquote>
            <p className="text-sm leading-6">In this demo, that request is already answered. The sample ChatGPT itinerary is a two-day Penang weekend:</p>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
              <li>13 Mar 2027: land, drop bags in George Town, visit Cheong Fatt Tze Mansion, dinner at Gurney Drive.</li>
              <li>14 Mar 2027: Penang Hill in the morning, then fly home.</li>
            </ul>
            <p className="text-sm text-muted-foreground">Nothing in the sample is booked, and the stay has no confirmation number.</p>
          </div>
        ) : null}

        {step === "bring" ? (
          <div className="space-y-3">
            <h2 className="text-2xl">Bring that itinerary into the app</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-6">
              <li>Ask ChatGPT for the trip as readysetroam import JSON, wrapped as version 1.</li>
              <li>On the family app, open Import AI trip and paste or upload that JSON. A short trip can also arrive as a link that ends in #import=.</li>
              <li>Read the preview. Nothing is saved until you choose Add to my trips.</li>
              <li>If a trip with the same id is already there, save a separate copy so the existing bookings stay as they are.</li>
            </ol>
            <p className="text-sm text-muted-foreground">
              This demo does not accept a live ChatGPT link or a pasted file. The next step uses the sample itinerary instead.
            </p>
          </div>
        ) : null}

        {step === "try" ? (
          <div className="space-y-4">
            <h2 className="text-2xl">Try the sample import</h2>
            <p className="text-sm leading-6">
              Preview the sample ChatGPT itinerary, then add it to this demo. It stays in this browser. Reset demo removes it.
            </p>
            {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
            {!preview ? (
              <Button type="button" onClick={() => setPreview(true)}>
                Preview sample itinerary
              </Button>
            ) : (
              <div className="space-y-3 rounded-2xl border bg-white/80 p-4">
                <h3 className="text-xl">{sample.title}</h3>
                <p className="text-sm">{sample.destination} · {sample.start} to {sample.end}</p>
                <p className="text-sm text-muted-foreground">{sample.party} · {sample.days.length} days · {sample.places.length} places · {sample.stays.length} stay</p>
                <ul className="list-disc pl-5 text-sm">
                  {sample.days.map((day) => (
                    <li key={day.id}>{day.date}: {day.title} ({day.stops.length} stops)</li>
                  ))}
                </ul>
                {alreadyAdded ? (
                  <p className="text-sm">This sample is already in the demo trips.</p>
                ) : (
                  <Button type="button" onClick={() => void addSample()}>
                    Add sample trip to this demo
                  </Button>
                )}
                {alreadyAdded ? (
                  <Button asChild variant="outline">
                    <Link to={`/trip/${sample.id}`}>Open the sample trip</Link>
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          <Button type="button" variant="outline" disabled={stepIndex === 0} onClick={() => setStep(steps[stepIndex - 1].id)}>
            Back
          </Button>
          <Button type="button" disabled={stepIndex === steps.length - 1} onClick={() => setStep(steps[stepIndex + 1].id)}>
            Next
          </Button>
        </div>
      </section>
    </div>
  )
}
