import { GROUP_GRANDPARENTS, GROUP_PARENTS, GROUP_TOGETHER } from "@/data/demoMelbourne"
import type { Trip } from "@/lib/types"

export type ShareTab = "All travellers" | "Parents & kids" | "Grandparents"

export type PublicStop = {
  id: string
  time: string
  title: string
  group: string
  status: string
  optional: boolean
  notes: string
  meetingPoint: string
}

export type PublicDay = {
  id: string
  date: string
  label: string
  title: string
  route: string
  warning: string
  stops: PublicStop[]
}

export type PublicTrip = {
  title: string
  destination: string
  start: string
  end: string
  summary: string
  example: boolean
  days: PublicDay[]
  stays: { name: string; checkIn: string; checkOut: string; who: string }[]
  flights: { from: string; to: string; departDate: string; departTime: string; arriveDate: string; arriveTime: string }[]
  prepNote: string
}

const PRIVATE = /chloe|grandma|grandpa|ethan|rachel|daniel|nap|allerg|age|budget|s\$|diagnos/i

function publicGroup(who?: string) {
  const value = who?.trim()
  if (!value || value === "Everyone" || value === GROUP_TOGETHER) return GROUP_TOGETHER
  if (value === GROUP_PARENTS || value === GROUP_GRANDPARENTS) return value
  return GROUP_TOGETHER
}

function publicNotes(notes?: string) {
  if (!notes) return ""
  if (/rest break at the apartment/i.test(notes) || /^rest break$/i.test(notes.trim())) return /apartment/i.test(notes) ? "Rest break at the apartment" : "Rest break"
  if (/shorter walk/i.test(notes)) return "Shorter route, with an optional café break"
  if (PRIVATE.test(notes)) return ""
  return notes
}

export function stopVisible(group: string, tab: ShareTab) {
  if (tab === "All travellers") return true
  if (group === GROUP_TOGETHER) return true
  return group === tab
}

export function toPublicTrip(trip: Trip, example: boolean): PublicTrip {
  return {
    title: trip.title,
    destination: trip.destination,
    start: trip.start,
    end: trip.end,
    summary: trip.id === "hokkaido-family-demo"
      ? "A completed winter family sample. Shared and separate group plans stay visible. Private notes, booking details, and money stay off this page."
      : "A relaxed winter family holiday. All times are proposed, local to the listed city. Reconfirm details before travelling.",
    example,
    days: trip.days.map((day) => ({
      id: day.id,
      date: day.date,
      label: day.label,
      title: day.title,
      route: day.route,
      warning: day.warning ?? "",
      stops: day.stops.map((stop) => {
        const place = trip.places.find((item) => item.id === stop.placeId)
        return {
          id: stop.id,
          time: stop.time,
          title: stop.title,
          group: publicGroup(stop.who),
          status: stop.status,
          optional: stop.status === "optional",
          notes: publicNotes(stop.notes),
          meetingPoint: place?.name ?? "",
        }
      }),
    })),
    stays: trip.stays.map((stay) => ({ name: stay.name, checkIn: stay.checkIn, checkOut: stay.checkOut, who: stay.who || "Everyone" })),
    flights: (trip.flights ?? []).map((flight) => ({
      from: flight.from,
      to: flight.to,
      departDate: flight.departDate,
      departTime: flight.departTime,
      arriveDate: flight.arriveDate,
      arriveTime: flight.arriveTime,
    })),
    prepNote: trip.id === "hokkaido-family-demo"
      ? "This is a completed sample itinerary. Winter layers and extra travel time were part of the plan."
      : "Prepare winter layers and allow extra time. Reconfirm venue hours before travelling.",
  }
}

export function publicTripHasPrivateFields(view: PublicTrip) {
  const blob = JSON.stringify(view)
  return /dietaryNeeds|ageAtDemoTrip|memberId|confirmation|paidBy|family budget/i.test(blob)
}
