import { hokkaidoTrip } from "@/data/hokkaido"

type Item = Record<string, unknown>

export type SampleGuestTrip = {
  title: string
  destination: string
  start: string
  end: string
  days: Item[]
  stays: Item[]
  flights: Item[]
  todos: Item[]
  places: Item[]
  budget: Item[]
  people: Item[]
}

/** Guest sample built from the bundled Hokkaido trip. Confirmation numbers and the budget stay off this view. */
export function sampleGuestTrip(): SampleGuestTrip {
  return {
    title: hokkaidoTrip.title,
    destination: hokkaidoTrip.destination,
    start: hokkaidoTrip.start,
    end: hokkaidoTrip.end,
    days: hokkaidoTrip.days.map((day) => ({
      id: day.id,
      date: day.date,
      title: day.title,
      stops: day.stops.map((stop) => ({
        id: stop.id,
        time: stop.time,
        title: stop.title,
        kind: stop.kind,
        status: stop.status,
        who: stop.who,
        notes: stop.notes,
      })),
    })),
    stays: hokkaidoTrip.stays.map((stay) => ({
      id: stay.id,
      name: stay.name,
      who: stay.who,
      checkIn: stay.checkIn,
      checkOut: stay.checkOut,
    })),
    flights: (hokkaidoTrip.flights ?? []).map((flight) => ({
      id: flight.id,
      group: flight.group,
      number: flight.number,
      from: flight.from,
      to: flight.to,
      departDate: flight.departDate,
      departTime: flight.departTime,
      arriveDate: flight.arriveDate,
      arriveTime: flight.arriveTime,
    })),
    todos: (hokkaidoTrip.todos ?? []).map((todo) => ({
      id: todo.id,
      title: todo.title,
      due: todo.due,
      done: todo.done,
    })),
    places: hokkaidoTrip.places.map((place) => ({
      id: place.id,
      name: place.name,
      address: place.address,
    })),
    budget: [],
    people: hokkaidoTrip.people.map((person) => ({
      id: person.id,
      name: person.name,
    })),
  }
}
