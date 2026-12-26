import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { shareableHokkaido, type ShareGroup } from "@/data/shareableHokkaido"

const tabs = ["Daddy & Mummy", "Joan & Family", "Everyone"] as const
type Tab = (typeof tabs)[number]

function visible(group: ShareGroup, tab: Tab) {
  if (tab === "Everyone") return true
  if (group === "Together") return true
  return group === tab
}

export function ShareableItineraryPage() {
  const [tab, setTab] = useState<Tab>("Everyone")
  const [openDay, setOpenDay] = useState(shareableHokkaido.days[1]?.id ?? shareableHokkaido.days[0].id)
  const [openStop, setOpenStop] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const shareUrl = useMemo(
    () => `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}${shareableHokkaido.path}`,
    [],
  )

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-8">
      <p className="text-sm text-muted-foreground">readysetroam demo · Shareable itinerary · View only</p>
      <h1 className="text-4xl text-balance">{shareableHokkaido.title}</h1>
      <p>{shareableHokkaido.subtitle}</p>
      <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">
        This demo page follows the family itinerary. Booking references, confirmation numbers, and ticket QR codes are left out. Nothing here can be edited.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => void copyLink()}>
          {copied ? "Link copied" : "Copy share link"}
        </Button>
        <Button asChild variant="outline">
          <Link to="/">Back to the demo trips</Link>
        </Button>
      </div>
      <p className="break-all text-sm text-muted-foreground">{shareUrl}</p>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Who is travelling">
        {tabs.map((item) => (
          <Button key={item} type="button" size="sm" variant={tab === item ? "default" : "outline"} role="tab" aria-selected={tab === item} onClick={() => setTab(item)}>
            {item}
          </Button>
        ))}
      </div>

      {shareableHokkaido.days.map((day) => {
        const stops = day.stops.filter((stop) => visible(stop.group, tab))
        if (!stops.length) return null
        const open = openDay === day.id
        return (
          <section key={day.id} className="rounded-3xl border bg-card p-4 shadow-sm">
            <button type="button" className="w-full text-left" onClick={() => setOpenDay(open ? "" : day.id)}>
              <p className="text-xs font-medium tracking-wide text-primary uppercase">{day.dateLabel}</p>
              <h2 className="mt-1 text-2xl">{day.title}</h2>
              {day.overnight ? <p className="mt-1 text-sm text-muted-foreground">Overnight: {day.overnight}</p> : null}
            </button>
            {open ? (
              <div className="mt-4 space-y-3">
                {day.note ? <p className="rounded-2xl bg-accent px-3 py-2 text-sm">{day.note}</p> : null}
                {stops.map((stop) => {
                  const expanded = openStop === stop.id
                  return (
                    <article key={stop.id} className="rounded-2xl border bg-white/80 p-3">
                      <button type="button" className="w-full text-left" onClick={() => setOpenStop(expanded ? null : stop.id)}>
                        <p className="text-sm font-medium">{stop.time}</p>
                        <p className="mt-1">{stop.title}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{stop.group} · {stop.status}</p>
                      </button>
                      {expanded ? (
                        <div className="mt-3 space-y-2 text-sm">
                          {stop.notes ? <p>{stop.notes}</p> : null}
                          {stop.booking?.length ? (
                            <div>
                              <p className="font-medium">Booking details</p>
                              <ul className="mt-1 list-disc pl-5">
                                {stop.booking.map((line) => <li key={line}>{line}</li>)}
                              </ul>
                            </div>
                          ) : (
                            <p className="text-muted-foreground">No extra booking note on this stop.</p>
                          )}
                          {stop.mapsHref ? (
                            <a className="inline-block text-primary underline" href={stop.mapsHref} target="_blank" rel="noreferrer">
                              {stop.mapsLabel ?? "How to get there"}
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  )
                })}
              </div>
            ) : null}
          </section>
        )
      })}

      <section className="rounded-3xl border bg-card p-4">
        <h2 className="text-2xl">Accommodation</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {shareableHokkaido.stays.filter((stay) => tab === "Everyone" || stay.group === tab).map((stay) => (
            <li key={stay.label}>{stay.group} · {stay.label}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border bg-card p-4">
        <h2 className="text-2xl">To-dos</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
          {shareableHokkaido.todos.map((todo) => <li key={todo}>{todo}</li>)}
        </ul>
      </section>

      <section className="rounded-3xl border bg-card p-4 text-sm leading-6">
        <h2 className="text-2xl">Hakodate tips (13 Dec)</h2>
        <p className="mt-3">{shareableHokkaido.hakodateTips}</p>
        <a className="mt-2 inline-block text-primary underline" href={shareableHokkaido.tramMap} target="_blank" rel="noreferrer">Official tram route map</a>
        <p className="mt-3">{shareableHokkaido.japaneseNames}</p>
        <p className="mt-3">{shareableHokkaido.winter}</p>
        <p className="mt-3 text-muted-foreground">All distances, durations and fares are estimates. Please reconfirm bus times, admission prices and event schedules before travelling.</p>
      </section>
    </main>
  )
}
