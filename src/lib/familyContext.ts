import {
  DEMO_TRIP_ID,
  MEMBER_IDS,
  seedHousehold,
  seedProfiles,
  type FamilyProfile,
  type HouseholdPreferences,
  type MemberId,
} from "@/data/demoMelbourne"
import { DEMO_CONTEXT_KEY, DEMO_PROFILES_KEY } from "@/lib/demoStorage"

export type ProfileEditScope = "trip" | "future" | "both"

export type TripContext = {
  tripId: string
  selectedMemberIds: MemberId[]
  confirmed: boolean
  overrides: Partial<Record<MemberId, Partial<Pick<FamilyProfile, "restRoutine">>>>
  rainApplied: boolean
  restRevisionApplied: boolean
}

export type FamilyState = {
  household: HouseholdPreferences
  profiles: FamilyProfile[]
  context: TripContext
}

function clone<T>(value: T): T {
  return structuredClone(value)
}

export function defaultContext(): TripContext {
  return {
    tripId: DEMO_TRIP_ID,
    selectedMemberIds: [...MEMBER_IDS],
    confirmed: false,
    overrides: {},
    rainApplied: false,
    restRevisionApplied: false,
  }
}

export function seedFamilyState(): FamilyState {
  return {
    household: clone(seedHousehold),
    profiles: clone(seedProfiles),
    context: defaultContext(),
  }
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) as T : null
  } catch {
    return null
  }
}

export function loadFamilyState(): FamilyState {
  const seed = seedFamilyState()
  const saved = readJson<{ household?: HouseholdPreferences; profiles?: FamilyProfile[] }>(DEMO_PROFILES_KEY)
  const context = readJson<TripContext>(DEMO_CONTEXT_KEY)
  const profiles = seed.profiles.map((profile) => {
    const match = saved?.profiles?.find((item) => item.memberId === profile.memberId)
    return match ? { ...profile, ...match, memberId: profile.memberId, householdId: profile.householdId } : profile
  })
  for (const extra of saved?.profiles ?? []) {
    if (!profiles.some((profile) => profile.memberId === extra.memberId)) profiles.push(extra)
  }
  return {
    household: saved?.household ? { ...seed.household, ...saved.household } : seed.household,
    profiles,
    context: context && context.tripId === DEMO_TRIP_ID ? { ...defaultContext(), ...context } : seed.context,
  }
}

export function saveFamilyProfiles(household: HouseholdPreferences, profiles: FamilyProfile[]) {
  localStorage.setItem(DEMO_PROFILES_KEY, JSON.stringify({ household, profiles }))
}

export function saveTripContext(context: TripContext) {
  localStorage.setItem(DEMO_CONTEXT_KEY, JSON.stringify(context))
}

export function selectedProfiles(state: FamilyState) {
  return state.profiles.filter((profile) => profile.active && state.context.selectedMemberIds.includes(profile.memberId))
}

export function effectiveProfile(state: FamilyState, memberId: MemberId) {
  const profile = state.profiles.find((item) => item.memberId === memberId)
  if (!profile) return null
  return { ...profile, ...state.context.overrides[memberId] }
}

export function knownFamilyNotes(state: FamilyState) {
  const selected = selectedProfiles(state)
  const notes: { memberId: string; text: string; source: "Family profile" | "Trip request" }[] = []
  for (const profile of selected) {
    const current = effectiveProfile(state, profile.memberId) ?? profile
    if (profile.memberId === "chloe") notes.push({ memberId: profile.memberId, text: `Chloe: rest ${current.restRoutine.toLowerCase()}`, source: state.context.overrides.chloe?.restRoutine ? "Trip request" : "Family profile" })
    if (profile.memberId === "grandma") notes.push({ memberId: profile.memberId, text: "Grandma: shorter walks and fewer stairs", source: "Family profile" })
    if (profile.memberId === "ethan") notes.push({ memberId: profile.memberId, text: "Ethan: trains and animals", source: "Family profile" })
  }
  if (selected.length) notes.push({ memberId: "household", text: "Family: relaxed mornings and one accommodation base", source: "Family profile" })
  return notes
}

export function planRationale(state: FamilyState, rainApplied: boolean) {
  const selected = new Set(selectedProfiles(state).map((profile) => profile.memberId))
  const chloe = effectiveProfile(state, "chloe")
  const lines: { memberId: string; text: string }[] = []
  if (selected.has("ethan")) lines.push({ memberId: "ethan", text: rainApplied ? "Aquarium visit kept as an indoor animal outing for Ethan" : "Puffing Billy and the zoo for Ethan" })
  if (selected.has("chloe") && chloe) lines.push({ memberId: "chloe", text: `Rest ${chloe.restRoutine.toLowerCase()} for Chloe` })
  if (selected.has("grandma")) lines.push({ memberId: "grandma", text: "Shorter walking and a café option for Grandma" })
  if (selected.has("rachel")) lines.push({ memberId: "rachel", text: "One apartment with kitchen and laundry for Rachel" })
  if (selected.has("daniel")) lines.push({ memberId: "daniel", text: "Private driver for Daniel" })
  if (selected.has("grandpa")) lines.push({ memberId: "grandpa", text: "Gardens and flexible alternatives for Grandpa" })
  return lines
}

export function applyProfileEdit(state: FamilyState, memberId: MemberId, patch: Partial<FamilyProfile>, scope: ProfileEditScope): FamilyState {
  const next = clone(state)
  if (scope === "future" || scope === "both") {
    next.profiles = next.profiles.map((profile) => profile.memberId === memberId ? { ...profile, ...patch, memberId } : profile)
  }
  if ((scope === "trip" || scope === "both") && patch.restRoutine) {
    next.context.overrides[memberId] = { ...next.context.overrides[memberId], restRoutine: patch.restRoutine }
  }
  return next
}
