import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import { DEMO_TRIP_ID } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID } from "@/data/demoHokkaido"
import { exampleTrip, seedTripById } from "@/data/seed"
import { DEMO_TRIPS_KEY } from "@/lib/demoStorage"
import { ensureSeedTrips } from "@/lib/tripHistory"
import type { Trip } from "@/lib/types"

const STORAGE_KEY = DEMO_TRIPS_KEY

function clone<T>(value: T): T {
  return structuredClone(value)
}

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return ensureSeedTrips([])
    const parsed = JSON.parse(raw) as { trips?: Trip[] }
    if (!Array.isArray(parsed.trips)) return ensureSeedTrips([])
    return ensureSeedTrips(parsed.trips)
  } catch {
    return ensureSeedTrips([])
  }
}

export function isPublishedTrip(id: string) {
  return id === DEMO_TRIP_ID || id === HOKKAIDO_TRIP_ID
}

export function resolveTrip(tripId: string | undefined, trips: Trip[]) {
  if (!tripId) return null
  const saved = trips.find((trip) => trip.id === tripId)
  if (saved) return { trip: saved, example: false }
  if (tripId === DEMO_TRIP_ID || tripId === HOKKAIDO_TRIP_ID) return { trip: exampleTrip(tripId), example: true }
  return null
}

type TripStore = {
  trips: Trip[]
  localTrips: Trip[]
  cloud: boolean
  busy: boolean
  status: string
  refresh: () => Promise<void>
  updateTrip: (trip: Trip) => Promise<void>
  addTrip: (trip: Trip) => Promise<void>
  removeTrip: (id: string) => Promise<void>
  resetTrip: (id: string) => Promise<void>
}

const TripContext = createContext<TripStore | null>(null)

export function TripsProvider({ children }: { children: ReactNode }) {
  const [localTrips, setLocal] = useState(loadTrips)
  const latestLocal = useRef(localTrips)

  function persist(next: Trip[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ trips: next }))
    latestLocal.current = next
    setLocal(next)
  }

  async function write(kind: "add" | "update" | "delete", trip: Trip | string) {
    const id = typeof trip === "string" ? trip : trip.id
    const current = latestLocal.current
    if (kind === "add" && current.some((item) => item.id === id)) throw new Error("This itinerary is already in My trips.")
    persist(kind === "delete" ? current.filter((item) => item.id !== id) : kind === "add" ? [...current, trip as Trip] : current.map((item) => item.id === id ? trip as Trip : item))
  }

  const store: TripStore = {
    trips: localTrips,
    localTrips,
    cloud: false,
    busy: false,
    status: "Demo trips stay in this browser",
    refresh: async () => {},
    updateTrip: (trip) => write("update", trip),
    addTrip: (trip) => write("add", trip),
    removeTrip: (id) => write("delete", id),
    resetTrip: (id) => {
      const seed = seedTripById(id)
      return seed ? write("update", clone(seed)) : write("delete", id)
    },
  }
  return <TripContext.Provider value={store}>{children}</TripContext.Provider>
}

export function useTrips() {
  const store = useContext(TripContext)
  if (!store) throw new Error("useTrips must be used inside TripsProvider")
  return store
}
