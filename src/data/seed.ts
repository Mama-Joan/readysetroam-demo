import { DEMO_TRIP_ID, cloneTrip, melbourneTrip } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID, cloneHokkaidoTrip, hokkaidoTrip } from "@/data/demoHokkaido"
import type { Trip } from "@/lib/types"

export const seedTrips: Trip[] = [cloneTrip(melbourneTrip), cloneHokkaidoTrip()]

export function seedTripById(id: string) {
  if (id === DEMO_TRIP_ID) return cloneTrip(melbourneTrip)
  if (id === HOKKAIDO_TRIP_ID) return cloneHokkaidoTrip()
  return undefined
}

export function exampleTrip(id = DEMO_TRIP_ID) {
  return seedTripById(id) ?? cloneTrip(melbourneTrip)
}

export { HOKKAIDO_TRIP_ID, hokkaidoTrip }
