import { DEMO_TRIP_ID, seedHousehold, seedProfiles } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID, hokkaidoFeedback } from "@/data/demoHokkaido"
import { seedTrips } from "@/data/seed"
import { DEMO_TRIPS_KEY } from "@/lib/demoStorage"
import type { FamilyProfile, HouseholdPreferences } from "@/data/demoMelbourne"
import type { Trip } from "@/lib/types"

export const DEMO_SNAPSHOT_KEY = "readysetroam.demo.snapshots.v2"
export const DEMO_FEEDBACK_KEY = "readysetroam.demo.feedback.v2"

export type TripSnapshot = {
  tripId: string
  household: HouseholdPreferences
  profiles: FamilyProfile[]
}

export type FeedbackState = {
  items: string[]
  appliesToMelbourne: boolean | null
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : null
  } catch {
    return null
  }
}

export function seedSnapshots(): Record<string, TripSnapshot> {
  const snapshot = { household: structuredClone(seedHousehold), profiles: structuredClone(seedProfiles) }
  return {
    [DEMO_TRIP_ID]: { tripId: DEMO_TRIP_ID, ...structuredClone(snapshot) },
    [HOKKAIDO_TRIP_ID]: { tripId: HOKKAIDO_TRIP_ID, ...structuredClone(snapshot) },
  }
}

export function loadSnapshots(): Record<string, TripSnapshot> {
  return readJson<Record<string, TripSnapshot>>(DEMO_SNAPSHOT_KEY) ?? seedSnapshots()
}

export function saveSnapshots(snapshots: Record<string, TripSnapshot>) {
  localStorage.setItem(DEMO_SNAPSHOT_KEY, JSON.stringify(snapshots))
}

export function ensureSnapshots() {
  const current = readJson<Record<string, TripSnapshot>>(DEMO_SNAPSHOT_KEY)
  if (current?.[DEMO_TRIP_ID] && current?.[HOKKAIDO_TRIP_ID]) return current
  const next = { ...seedSnapshots(), ...current }
  saveSnapshots(next)
  return next
}

export function loadFeedback(): FeedbackState {
  return readJson<FeedbackState>(DEMO_FEEDBACK_KEY) ?? { items: [...hokkaidoFeedback], appliesToMelbourne: null }
}

export function saveFeedback(feedback: FeedbackState) {
  localStorage.setItem(DEMO_FEEDBACK_KEY, JSON.stringify(feedback))
}

export function ensureSeedTrips(existing: Trip[]): Trip[] {
  const next = [...existing]
  for (const seed of seedTrips) {
    if (!next.some((trip) => trip.id === seed.id)) next.push(structuredClone(seed))
  }
  localStorage.setItem(DEMO_TRIPS_KEY, JSON.stringify({ trips: next }))
  ensureSnapshots()
  if (!localStorage.getItem(DEMO_FEEDBACK_KEY)) saveFeedback({ items: [...hokkaidoFeedback], appliesToMelbourne: null })
  return next
}

export function resetTripHistory() {
  localStorage.removeItem(DEMO_SNAPSHOT_KEY)
  localStorage.removeItem(DEMO_FEEDBACK_KEY)
}
