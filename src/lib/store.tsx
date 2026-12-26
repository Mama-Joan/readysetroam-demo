import { createContext, useContext, useRef, useState, type ReactNode } from "react"
import { seedTripById, seedTrips } from "@/data/seed"
import { DEMO_TRIPS_KEY } from "@/lib/demoStorage"
import type { Trip } from "@/lib/types"

const STORAGE_KEY = DEMO_TRIPS_KEY

function clone<T>(value: T): T {
  return structuredClone(value)
}

export function loadTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return clone(seedTrips)
    const parsed = JSON.parse(raw) as { trips?: Trip[]; deletedSeedIds?: unknown }
    if (!Array.isArray(parsed.trips)) return clone(seedTrips)
    const deletedIds = new Set(Array.isArray(parsed.deletedSeedIds) ? parsed.deletedSeedIds.filter((id: unknown): id is string => typeof id === "string") : [])
    const saved = new Map(parsed.trips.map((trip) => [trip.id, trip]))
    const merged = seedTrips.filter(seed => !deletedIds.has(seed.id)).map((seed) => saved.get(seed.id) ?? clone(seed))
    for (const trip of parsed.trips) {
      if (!seedTrips.some((seed) => seed.id === trip.id)) merged.push(trip)
    }
    return merged
  } catch {
    return clone(seedTrips)
  }
}

export function isPublishedTrip(id: string) {
  return seedTrips.some((trip) => trip.id === id)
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
  const [deletedSeedIds, setDeletedSeedIds] = useState<string[]>(() => {
    try { const raw = localStorage.getItem(STORAGE_KEY); const ids = raw ? JSON.parse(raw).deletedSeedIds : []; return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [] } catch { return [] }
  })
  const latestLocal = useRef(localTrips)
  const latestDeleted = useRef(deletedSeedIds)

  function persist(next: Trip[], deleted = latestDeleted.current) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ trips: next, deletedSeedIds: deleted }))
    latestDeleted.current = deleted
    latestLocal.current = next
    setDeletedSeedIds(deleted)
    setLocal(next)
  }

  async function write(kind: "add" | "update" | "delete", trip: Trip | string) {
    const id = typeof trip === "string" ? trip : trip.id
    const current = latestLocal.current
    const deletedSeedIds = latestDeleted.current
    if (kind === "add" && current.some(t => t.id === id)) throw new Error("Trip already exists")
    const deleted = kind === "delete" && isPublishedTrip(id) ? [...new Set([...deletedSeedIds, id])] : kind === "add" ? deletedSeedIds.filter(x => x !== id) : deletedSeedIds
    persist(kind === "delete" ? current.filter(t => t.id !== id) : kind === "add" ? [...current, trip as Trip] : current.map(t => t.id === id ? trip as Trip : t), deleted)
  }

  const store: TripStore = {
    trips: localTrips,
    localTrips,
    cloud: false,
    busy: false,
    status: "Demo trips stay in this browser",
    refresh: async () => {},
    updateTrip: trip => write("update", trip),
    addTrip: trip => write("add", trip),
    removeTrip: id => write("delete", id),
    resetTrip: id => { const seed = seedTripById(id); return seed ? write("update", clone(seed)) : write("delete", id) },
  }
  return <TripContext.Provider value={store}>{children}</TripContext.Provider>
}

export function useTrips() {
  const store = useContext(TripContext)
  if (!store) throw new Error("useTrips must be used inside TripsProvider")
  return store
}
