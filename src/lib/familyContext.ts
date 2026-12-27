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
  overrides: Partial<Record<MemberId, Partial<FamilyProfile>>>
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
  const notes: { memberId: string; text: string; source: "Family profile" | "Trip request"; group: "Preferences to reuse" | "Constraints to check" | "Trip-specific questions" }[] = []
  for (const profile of selected) {
    const current = effectiveProfile(state, profile.memberId) ?? profile
    if (profile.memberId === "chloe") notes.push({ memberId: profile.memberId, text: `Chloe: rest ${current.restRoutine.toLowerCase()}`, source: state.context.overrides.chloe?.restRoutine ? "Trip request" : "Family profile", group: "Constraints to check" })
    if (profile.memberId === "grandma") notes.push({ memberId: profile.memberId, text: "Grandma: shorter walks and fewer stairs", source: "Family profile", group: "Constraints to check" })
    if (profile.memberId === "ethan") notes.push({ memberId: profile.memberId, text: "Ethan: trains and animals", source: "Family profile", group: "Preferences to reuse" })
  }
  if (selected.length) notes.push({ memberId: "household", text: `Family: ${state.household.pace.toLowerCase()}, ${state.household.lunchAround.toLowerCase()}, and one accommodation base`, source: "Family profile", group: "Preferences to reuse" })
  if (selected.length) notes.push({ memberId: "household", text: "Diet is not specified for the selected travellers. Leave it unknown unless someone adds a note.", source: "Trip request", group: "Trip-specific questions" })
  return notes
}

export function addFamilyMember(state: FamilyState, input: { displayName: string; relationship: string; ageAtDemoTrip: number }): FamilyState {
  const next = clone(state)
  const base = input.displayName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "member"
  let memberId = base
  let n = 2
  while (next.profiles.some((profile) => profile.memberId === memberId)) {
    memberId = `${base}-${n}`
    n += 1
  }
  next.profiles.push({
    memberId,
    householdId: next.household.householdId,
    displayName: input.displayName.trim(),
    relationship: input.relationship.trim() || "Family member",
    ageAtDemoTrip: input.ageAtDemoTrip,
    interests: "Not specified",
    pace: "Not specified",
    restRoutine: "Not specified",
    mealTiming: "Not specified",
    walking: "Not specified",
    transport: "Not specified",
    accommodation: "Not specified",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "flexible", walking: "flexible", mealTiming: "flexible", accommodation: "flexible" },
    active: true,
  })
  return next
}

export function removeFamilyMember(state: FamilyState, memberId: string): FamilyState {
  const next = clone(state)
  next.profiles = next.profiles.map((profile) => profile.memberId === memberId ? { ...profile, active: false } : profile)
  next.context.selectedMemberIds = next.context.selectedMemberIds.filter((id) => id !== memberId)
  next.context.confirmed = false
  return next
}

export function restoreFamilyMember(state: FamilyState, memberId: string): FamilyState {
  const next = clone(state)
  next.profiles = next.profiles.map((profile) => profile.memberId === memberId ? { ...profile, active: true } : profile)
  return next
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
  if (scope === "trip" || scope === "both") {
    const { memberId: _memberId, householdId: _householdId, active: _active, ...fields } = patch
    next.context.overrides[memberId] = { ...next.context.overrides[memberId], ...fields }
  }
  return next
}
