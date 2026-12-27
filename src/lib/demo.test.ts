import { beforeEach, describe, expect, it } from "vitest"
import { DEMO_TRIP_ID, MEMBER_IDS, PLANNING_TARGET, PLANNING_TOTAL, cloneTrip, melbourneTrip, planningEstimates } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID, cloneHokkaidoTrip, hokkaidoTrip } from "@/data/demoHokkaido"
import { seedTrips } from "@/data/seed"
import { tripTiming } from "@/lib/format"
import { ensureSeedTrips, loadFeedback, loadSnapshots } from "@/lib/tripHistory"
import { previewRainChange, previewRestRevision, protectedItemsUnchanged, rainAlreadyApplied } from "@/lib/demoRefine"
import { DEMO_CONTEXT_KEY, DEMO_PROFILES_KEY, DEMO_TRIPS_KEY, resetDemoStorage } from "@/lib/demoStorage"
import { addFamilyMember, applyProfileEdit, knownFamilyNotes, loadFamilyState, planRationale, removeFamilyMember, saveFamilyProfiles, saveTripContext, seedFamilyState, selectedProfiles } from "@/lib/familyContext"
import { publicTripHasPrivateFields, stopVisible, toPublicTrip } from "@/lib/shareView"
import { validateTrip } from "@/lib/tripImport"
import { tripNights } from "@/lib/nights"

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => { store.set(key, value) },
      removeItem: (key: string) => { store.delete(key) },
    },
  })
})

describe("Melbourne demo data", () => {
  it("validates the canonical trip and keeps stable references", () => {
    const trip = validateTrip(cloneTrip())
    expect(trip.id).toBe(DEMO_TRIP_ID)
    expect(trip.days).toHaveLength(7)
    expect(tripNights(trip)).toHaveLength(6)
    expect(trip.people.map((person) => person.id)).toEqual([...MEMBER_IDS])
    const places = new Set(trip.places.map((place) => place.id))
    for (const day of trip.days) {
      expect(day.date >= trip.start && day.date <= trip.end).toBe(true)
      for (const stop of day.stops) {
        if (stop.placeId) expect(places.has(stop.placeId)).toBe(true)
        expect(stop.status).not.toBe("booked")
      }
    }
    expect(trip.stays[0]?.confirmation).toBe("")
    expect(trip.budget).toEqual([])
  })

  it("keeps the planning estimate separate and summing to 9800", () => {
    expect(planningEstimates.reduce((sum, line) => sum + line.amount, 0)).toBe(9800)
    expect(PLANNING_TOTAL).toBe(9800)
    expect(PLANNING_TARGET - PLANNING_TOTAL).toBe(200)
  })
})

describe("family context", () => {
  it("persists a profile edit and restores the seed on reset", () => {
    const state = seedFamilyState()
    const edited = applyProfileEdit(state, "chloe", { restRoutine: "Rest by 13:00" }, "future")
    saveFamilyProfiles(edited.household, edited.profiles)
    saveTripContext(edited.context)
    expect(loadFamilyState().profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe("Rest by 13:00")
    resetDemoStorage()
    expect(loadFamilyState().profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe("After lunch")
  })

  it("keeps trip-only and future-only edits apart", () => {
    const state = seedFamilyState()
    const tripOnly = applyProfileEdit(state, "chloe", { restRoutine: "Rest by 13:00" }, "trip")
    expect(tripOnly.profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe("After lunch")
    expect(tripOnly.context.overrides.chloe?.restRoutine).toBe("Rest by 13:00")
    const futureOnly = applyProfileEdit(state, "chloe", { restRoutine: "Rest by 13:00" }, "future")
    expect(futureOnly.profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe("Rest by 13:00")
    expect(futureOnly.context.overrides.chloe).toBeUndefined()
  })

  it("excludes unselected travellers and does not invent diet notes", () => {
    const state = seedFamilyState()
    state.context.selectedMemberIds = ["rachel", "ethan"]
    expect(selectedProfiles(state).map((profile) => profile.memberId)).toEqual(["rachel", "ethan"])
    expect(knownFamilyNotes(state).some((note) => note.text.includes("Chloe"))).toBe(false)
    expect(state.profiles.every((profile) => profile.dietaryNeeds === "")).toBe(true)
  })

  it("saves household preferences without changing the trip budget", () => {
    const state = seedFamilyState()
    state.household = { ...state.household, pace: "Easy pace", lunchAround: "Lunch at 12:30" }
    saveFamilyProfiles(state.household, state.profiles)
    expect(loadFamilyState().household.pace).toBe("Easy pace")
    expect(cloneTrip().budget).toEqual(melbourneTrip.budget)
  })

  it("adds a member and removes one without deleting saved trip people", () => {
    const added = addFamilyMember(seedFamilyState(), { displayName: "Aunt Mei", relationship: "Aunt", ageAtDemoTrip: 40 })
    expect(added.profiles.some((profile) => profile.displayName === "Aunt Mei" && profile.dietaryNeeds === "")).toBe(true)
    const removed = removeFamilyMember(added, "grandma")
    expect(removed.profiles.find((profile) => profile.memberId === "grandma")?.active).toBe(false)
    expect(removed.context.selectedMemberIds.includes("grandma")).toBe(false)
    expect(melbourneTrip.people.some((person) => person.id === "grandma")).toBe(true)
    expect(removed.profiles.some((profile) => profile.memberId === "grandma")).toBe(true)
  })
})

describe("refinements and sharing", () => {
  it("previews the rain change without touching flights or stays, and can apply it twice safely", () => {
    const original = cloneTrip()
    const preview = previewRainChange(original)
    expect(preview.changed).toBe(true)
    expect(rainAlreadyApplied(preview.trip)).toBe(true)
    expect(protectedItemsUnchanged(original, preview.trip)).toBe(true)
    expect(preview.trip.days.find((day) => day.date === "2027-06-10")?.stops.some((stop) => stop.id === "d5-aquarium")).toBe(false)
    const again = previewRainChange(preview.trip)
    expect(again.changed).toBe(false)
  })

  it("moves day 3 times for the rest revision only after the preview is built", () => {
    const original = cloneTrip()
    const preview = previewRestRevision(original)
    expect(original.days.find((day) => day.date === "2027-06-08")?.stops.find((stop) => stop.id === "d3-rest")?.time).toBe("14:00")
    expect(preview.trip.days.find((day) => day.date === "2027-06-08")?.stops.find((stop) => stop.id === "d3-rest")?.time).toBe("13:00")
    expect(protectedItemsUnchanged(original, preview.trip)).toBe(true)
  })

  it("builds a public share view without private profile fields", () => {
    const view = toPublicTrip(melbourneTrip, true)
    expect(publicTripHasPrivateFields(view)).toBe(false)
    expect(JSON.stringify(view)).not.toMatch(/Chloe needs|ageAtDemoTrip|dietaryNeeds/)
    const day6 = view.days.find((day) => day.date === "2027-06-11")
    expect(day6?.stops.some((stop) => stopVisible(stop.group, "Parents & kids") && stop.group === "Parents & kids")).toBe(true)
    expect(day6?.stops.filter((stop) => stopVisible(stop.group, "Grandparents")).every((stop) => stop.group !== "Parents & kids")).toBe(true)
    expect(planRationale(seedFamilyState(), false).some((line) => line.text.includes("Puffing Billy"))).toBe(true)
    expect(planRationale(seedFamilyState(), true).some((line) => line.text.includes("Puffing Billy"))).toBe(false)
  })

  it("uses versioned demo storage keys", () => {
    expect(DEMO_TRIPS_KEY).toBe("readysetroam.demo.trips.v2")
    expect(DEMO_PROFILES_KEY).toBe("readysetroam.demo.profiles.v2")
    expect(DEMO_CONTEXT_KEY).toBe("readysetroam.demo.context.v2")
  })
})

describe("Hokkaido history and two-trip demo", () => {
  it("validates the sanitized Hokkaido trip and keeps the same family", () => {
    const trip = validateTrip(cloneHokkaidoTrip())
    expect(trip.id).toBe(HOKKAIDO_TRIP_ID)
    expect(trip.title).toBe("A Winter Adventure in Hokkaido")
    expect(trip.start).toBe("2026-12-09")
    expect(trip.end).toBe("2026-12-18")
    expect(trip.days).toHaveLength(10)
    expect(trip.people.map((person) => person.id)).toEqual([...MEMBER_IDS])
    expect(tripTiming(trip, "2026-12-27")).toBe("past")
    expect(tripTiming(melbourneTrip, "2026-12-27")).toBe("upcoming")
    const blob = JSON.stringify(trip)
    expect(blob).not.toMatch(/Joan|Joash|Ashley|Josiah|Lawrance|SQ660|NH802|Trip.com|Expedia|Klook/)
    expect(trip.stays.every((stay) => stay.confirmation === "")).toBe(true)
    expect(trip.todos?.every((todo) => todo.done)).toBe(true)
  })

  it("seeds both trips without duplicating an existing Melbourne edit", () => {
    const edited = { ...cloneTrip(), title: "Melbourne with the Tans, edited" }
    localStorage.setItem(DEMO_TRIPS_KEY, JSON.stringify({ trips: [edited] }))
    const trips = ensureSeedTrips([edited])
    expect(trips.filter((trip) => trip.id === DEMO_TRIP_ID)).toHaveLength(1)
    expect(trips.find((trip) => trip.id === DEMO_TRIP_ID)?.title).toBe("Melbourne with the Tans, edited")
    expect(trips.some((trip) => trip.id === HOKKAIDO_TRIP_ID)).toBe(true)
    expect(seedTrips.map((trip) => trip.id)).toEqual([DEMO_TRIP_ID, HOKKAIDO_TRIP_ID])
  })

  it("keeps a Hokkaido snapshot after a later family profile edit", () => {
    ensureSeedTrips([])
    const before = loadSnapshots()[HOKKAIDO_TRIP_ID]?.profiles.find((profile) => profile.memberId === "chloe")?.restRoutine
    const state = seedFamilyState()
    const edited = applyProfileEdit(state, "chloe", { restRoutine: "Rest by 13:00" }, "future")
    saveFamilyProfiles(edited.household, edited.profiles)
    expect(loadFamilyState().profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe("Rest by 13:00")
    expect(loadSnapshots()[HOKKAIDO_TRIP_ID]?.profiles.find((profile) => profile.memberId === "chloe")?.restRoutine).toBe(before)
    expect(hokkaidoTrip.people.some((person) => person.id === "chloe")).toBe(true)
  })

  it("builds a Hokkaido share view for the completed dates without private fields", () => {
    const view = toPublicTrip(hokkaidoTrip, false)
    expect(view.title).toBe("A Winter Adventure in Hokkaido")
    expect(view.start).toBe("2026-12-09")
    expect(view.end).toBe("2026-12-18")
    expect(publicTripHasPrivateFields(view)).toBe(false)
    expect(JSON.stringify(view)).not.toMatch(/420000|confirmation|dietaryNeeds/)
    const reunion = view.days.find((day) => day.date === "2026-12-14")
    expect(reunion?.stops.some((stop) => stop.group === "Together")).toBe(true)
    const hakodate = view.days.find((day) => day.date === "2026-12-13")
    expect(hakodate?.stops.some((stop) => stopVisible(stop.group, "Grandparents") && stop.group === "Grandparents")).toBe(true)
    expect(hakodate?.stops.filter((stop) => stopVisible(stop.group, "Parents & kids")).every((stop) => stop.group !== "Grandparents")).toBe(true)
    expect(loadFeedback().items.length).toBeGreaterThan(0)
  })
})
