import { DEMO_TRIP_ID, cloneTrip, melbourneTrip } from "@/data/demoMelbourne"
import type { Trip } from "@/lib/types"

export const seedTrips: Trip[] = []

export function seedTripById(id: string) {
  return id === DEMO_TRIP_ID ? cloneTrip(melbourneTrip) : undefined
}

export function exampleTrip() {
  return cloneTrip(melbourneTrip)
}
