import { DEMO_TRIP_ID } from "@/data/demoMelbourne"
import { previewPatch, type TripPatch } from "@/lib/tripPatch"
import { validateTrip } from "@/lib/tripImport"
import type { Day, Stop, Todo, Trip } from "@/lib/types"

function dayByDate(trip: Trip, date: string) {
  const day = trip.days.find((item) => item.date === date)
  if (!day) throw new Error("Missing day " + date)
  return day
}

function stopById(day: Day, id: string) {
  return day.stops.find((stop) => stop.id === id)
}

export function rainAlreadyApplied(trip: Trip) {
  const day = trip.days.find((item) => item.date === "2027-06-08")
  return Boolean(day?.stops.some((stop) => stop.id === "d3-zoo" && stop.title.includes("Aquarium")))
}

export function buildRainPatch(trip: Trip): TripPatch {
  const day3 = dayByDate(trip, "2027-06-08")
  const day5 = dayByDate(trip, "2027-06-10")
  const changes: TripPatch["changes"] = []
  const update = (date: string, id: string, next: Partial<Stop>) => {
    const day = dayByDate(trip, date)
    const before = stopById(day, id)
    if (!before) return
    changes.push({ action: "updateStop", date, stopId: id, before, stop: { ...before, ...next } })
  }
  update("2027-06-08", "d3-depart", { title: "Short transfer toward the aquarium", placeId: "place-aquarium" })
  update("2027-06-08", "d3-zoo", {
    title: "SEA LIFE Melbourne Aquarium",
    who: "Parents & kids",
    status: "planned",
    placeId: "place-aquarium",
    notes: "Indoor visit. Take breaks.",
  })
  update("2027-06-08", "d3-lunch", { time: "12:00", title: "Lunch brought forward", placeId: "place-aquarium" })
  update("2027-06-08", "d3-return", { time: "13:00", title: "Return to the apartment" })
  update("2027-06-08", "d3-rest", { time: "13:30", title: "Longer rest at the apartment" })
  const stroll = stopById(day3, "d3-stroll")
  if (stroll) changes.push({ action: "removeStop", date: "2027-06-08", stopId: "d3-stroll", before: stroll })
  if (!stopById(day3, "d3-parents-rest")) {
    changes.push({
      action: "addStop",
      date: "2027-06-08",
      stop: {
        id: "d3-parents-rest",
        time: "10:15",
        title: "Coffee and rest near Southbank",
        kind: "note",
        status: "optional",
        who: "Grandparents",
        placeId: "place-southbank",
        notes: "Rest break",
      },
    })
  }
  const aquarium = stopById(day5, "d5-aquarium")
  if (aquarium) changes.push({ action: "removeStop", date: "2027-06-10", stopId: "d5-aquarium", before: aquarium })
  const zooTodo = (trip.todos ?? []).find((todo) => todo.id === "museum-zoo")
  if (zooTodo && !zooTodo.title.includes("aquarium")) {
    const todo: Todo = { ...zooTodo, title: "Check museum, Scienceworks, and aquarium hours, family tickets, and accessibility" }
    changes.push({ action: "updateTodo", todoId: zooTodo.id, before: zooTodo, todo })
  }
  if (!(trip.todos ?? []).some((todo) => todo.id === "check-aquarium")) {
    changes.push({
      action: "addTodo",
      todo: { id: "check-aquarium", title: "Check aquarium availability and family ticket options", done: false, category: "Activities", who: "Rachel", due: "2027-05-20" },
    })
  }
  return { version: 2, operation: "update", tripId: DEMO_TRIP_ID, changes }
}

export function previewRainChange(trip: Trip) {
  if (rainAlreadyApplied(trip)) {
    return { trip, messages: ["The rain plan is already applied."], changed: false, dayTitle: trip.days.find((day) => day.date === "2027-06-08")?.title ?? "" }
  }
  const preview = previewPatch(trip, buildRainPatch(trip))
  const next = structuredClone(preview.trip)
  const day = next.days.find((item) => item.date === "2027-06-08")
  if (day) {
    day.title = "Indoor animal day"
    day.route = "Southbank → SEA LIFE Melbourne Aquarium → Southbank"
  }
  return { trip: validateTrip(next), messages: preview.messages, changed: true, dayTitle: "Indoor animal day" }
}

export function restRevisionAlreadyApplied(trip: Trip) {
  const lunch = trip.days.find((day) => day.date === "2027-06-08")?.stops.find((stop) => stop.id === "d3-lunch")
  return lunch?.time === "11:45"
}

export function previewRestRevision(trip: Trip) {
  if (restRevisionAlreadyApplied(trip)) return { trip, messages: ["The earlier rest time is already on this itinerary."], changed: false }
  const next = structuredClone(trip)
  const day = next.days.find((item) => item.date === "2027-06-08")
  if (!day) throw new Error("Missing zoo day")
  const rain = rainAlreadyApplied(trip)
  const updates = rain
    ? [["d3-lunch", "11:45"], ["d3-return", "12:30"], ["d3-rest", "13:00"]]
    : [["d3-lunch", "11:45"], ["d3-return", "12:30"], ["d3-rest", "13:00"]]
  const messages: string[] = []
  for (const [id, time] of updates) {
    const stop = day.stops.find((item) => item.id === id)
    if (!stop) throw new Error("Missing stop " + id)
    if (stop.status === "booked" || stop.kind === "flight" || stop.kind === "stay") throw new Error("Protected booking")
    messages.push(`${stop.title}: ${stop.time} to ${time}`)
    stop.time = time
  }
  return { trip: validateTrip(next), messages, changed: true }
}

export function protectedItemsUnchanged(before: Trip, after: Trip) {
  return JSON.stringify(before.flights) === JSON.stringify(after.flights)
    && JSON.stringify(before.stays) === JSON.stringify(after.stays)
    && before.start === after.start
    && before.end === after.end
    && JSON.stringify(before.budget) === JSON.stringify(after.budget)
}
