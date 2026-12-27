import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"

const steps = [
  ["Create your family profiles", "Tell ReadySetRoam once about each family member's interests, preferred pace, dietary needs, mobility, sleep and rest routines, and other relevant preferences. Update anytime."],
  ["Tell us about this trip", "Select who is coming, confirm the family context, and share destination, dates, must-dos, budget, and any trip-specific needs. The planner remembers what you already told it."],
  ["Build a trip that fits", "Review a suggested itinerary with realistic pacing, travel time, meal breaks, optional activities, and different plans for different groups. Approve or edit it before saving."],
  ["Make it yours", "Organise accommodation, flights, expenses, places, and booking to-dos in one itinerary. Nothing is booked automatically."],
  ["Adapt on the go", "Ask for plan changes if the kids get tired, the weather turns, or grandparents prefer a quieter day. Review proposed changes before applying, and keep booked items in place."],
  ["Keep everyone in the loop", "Share a readable itinerary with family or a driver, including only the relevant activities. Sensitive booking details and finances stay private."],
] as const

export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">How it works</p>
      <h1 className="mt-2 text-4xl text-balance">A travel companion for the whole family</h1>
      <p className="mt-4 text-base text-muted-foreground">
        Every family travels differently. ReadySetRoam helps you understand the family, plan an upcoming trip, manage it, complete it, and reuse relevant feedback for the next holiday.
      </p>
      <ol className="mt-8 grid gap-4">
        {steps.map(([title, body], index) => (
          <li key={title} className="rounded-3xl border bg-card p-5 shadow-sm">
            <p className="text-xs font-medium tracking-wide text-primary uppercase">Step {index + 1}</p>
            <h2 className="mt-1 text-2xl">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/plan?example=1">Try planning our Melbourne example</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/trips">Open My trips</Link>
        </Button>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        This demo uses pre-written planner responses and local data. The steps above are the intended live product journey. No live model runs here, and nothing is booked.
      </p>
    </div>
  )
}
