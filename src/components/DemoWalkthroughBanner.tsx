import { Link, useLocation } from "react-router-dom"

const steps = [
  { label: "How it works", to: "/", match: (path: string) => path === "/" || path === "/how-it-works" },
  { label: "My family", to: "/family", match: (path: string) => path === "/family" },
  { label: "Plan a trip", to: "/plan", match: (path: string) => path === "/plan" || path === "/sample-draft" },
  { label: "My trips", to: "/trips", match: (path: string) => path === "/trips" || path.startsWith("/trip/") },
  { label: "Share", to: "/share/melbourne-family", match: (path: string) => path.startsWith("/share/") || path === "/guest", live: true },
]

export function DemoWalkthroughBanner() {
  const { pathname } = useLocation()
  const index = Math.max(0, steps.findIndex((step) => step.match(pathname)))
  const current = steps[index]
  const next = steps[index + 1]

  return (
    <div className="border-b border-primary/15 bg-secondary/70 px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">
          <span className="font-semibold text-primary">Walkthrough:</span>{" "}
          Start with How it works, then set up My family, plan the Melbourne trip, save it in My trips, and share the itinerary.
        </p>
        <p className="text-sm text-muted-foreground">
          Step {index + 1} of {steps.length}: <span className="font-semibold text-foreground">{current.label}</span>.
          {next ? <> Next: <Link className="font-semibold text-primary underline" to={next.to}>{next.label}</Link></> : <> You have reached the last step.</>}
        </p>
      </div>
      <ol className="mx-auto mt-2 flex max-w-6xl flex-wrap gap-2 text-xs">
        {steps.map((step, stepIndex) => (
          <li key={step.to}>
            <Link
              to={step.to}
              className={`rounded-full border px-2.5 py-1 ${stepIndex === index ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}
            >
              {stepIndex + 1}. {step.label}{step.live ? " · Live" : ""}
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
