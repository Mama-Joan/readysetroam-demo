import { eachDate } from "@/lib/format"
import type { Day, Trip } from "@/lib/types"

export const SAMPLE_DRAFT_ID = "demo-sample-draft"

export type DraftRequest = {
  destination: string
  start: string
  end: string
  travellers: string
}

const dayTemplates = [
  {
    title: "Arrive and settle in",
    route: "Station to the inn",
    stops: [
      { time: "10:00", title: "Arrive and drop bags", kind: "drive" as const, status: "planned" as const },
      { time: "12:30", title: "Lunch near the harbour", kind: "meal" as const, status: "planned" as const },
      { time: "15:00", title: "Check in and rest", kind: "stay" as const, status: "planned" as const },
    ],
  },
  {
    title: "Easy day out",
    route: "Inn to the lookout",
    stops: [
      { time: "09:30", title: "Short morning walk", kind: "activity" as const, status: "planned" as const },
      { time: "13:00", title: "Long lunch", kind: "meal" as const, status: "optional" as const },
      { time: "16:00", title: "Free time", kind: "note" as const, status: "optional" as const },
    ],
  },
  {
    title: "Leave without rushing",
    route: "Inn to the station",
    stops: [
      { time: "10:00", title: "Slow breakfast", kind: "meal" as const, status: "planned" as const },
      { time: "12:00", title: "Leave for the station", kind: "drive" as const, status: "planned" as const },
    ],
  },
]

export function buildSampleDraft(request: DraftRequest): Trip {
  const destination = request.destination.trim()
  const names = request.travellers.split(",").map((name) => name.trim()).filter(Boolean)
  const dates = eachDate(request.start, request.end)
  const days: Day[] = dates.map((date, index) => {
    const template = dayTemplates[Math.min(index, dayTemplates.length - 1)]
    return {
      id: `draft-day-${index + 1}`,
      date,
      label: `Day ${index + 1}`,
      title: index < dayTemplates.length ? template.title : "Open sample day",
      route: template.route,
      stops: template.stops.map((stop, stopIndex) => ({
        id: `draft-stop-${index + 1}-${stopIndex + 1}`,
        time: stop.time,
        title: stop.title,
        kind: stop.kind,
        status: stop.status,
        notes: "Sample suggestion. Not booked.",
      })),
    }
  })

  return {
    id: SAMPLE_DRAFT_ID,
    title: `${destination} sample plan`,
    destination,
    summary: "Sample recommended itinerary for the demo. No AI ran, and nothing here is booked.",
    start: dates[0],
    end: dates[dates.length - 1],
    party: names.join(", ") || "Travellers to be added",
    currency: "SGD",
    links: [],
    people: names.map((name, index) => ({ id: `draft-person-${index + 1}`, name, note: "Sample traveller" })),
    places: [
      { id: "draft-station", name: `${destination} station`, lat: 1.3, lng: 103.8, address: `${destination} station` },
      { id: "draft-inn", name: "Sample inn", lat: 1.302, lng: 103.799, address: `Sample inn, ${destination}` },
    ],
    days,
    stays: [
      {
        id: "draft-stay",
        name: "Sample inn",
        placeId: "draft-inn",
        checkIn: dates[0],
        checkOut: dates[dates.length - 1],
        who: "Everyone",
        notes: "Sample stay. No confirmation number.",
        confirmation: "",
      },
    ],
    budget: [],
    todos: [
      { id: "draft-todo", title: "Check the sample times before treating them as a plan", done: false },
    ],
  }
}
