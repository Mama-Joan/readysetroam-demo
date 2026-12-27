import { createContext, useContext, useState, type ReactNode } from "react"
import type { FamilyProfile, HouseholdPreferences, MemberId } from "@/data/demoMelbourne"
import {
  addFamilyMember,
  applyProfileEdit,
  loadFamilyState,
  removeFamilyMember,
  restoreFamilyMember,
  saveFamilyProfiles,
  saveTripContext,
  type FamilyState,
  type ProfileEditScope,
  type TripContext,
} from "@/lib/familyContext"

type FamilyStore = FamilyState & {
  setSelected: (ids: MemberId[]) => void
  confirmContext: () => void
  saveProfile: (memberId: MemberId, patch: Partial<FamilyProfile>, scope: ProfileEditScope) => void
  saveHousehold: (household: HouseholdPreferences) => void
  addMember: (input: { displayName: string; relationship: string; ageAtDemoTrip: number }) => void
  removeMember: (memberId: string) => void
  restoreMember: (memberId: string) => void
  markRainApplied: () => void
  markRestRevision: () => void
  reload: () => void
}

const FamilyContext = createContext<FamilyStore | null>(null)

export function FamilyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(loadFamilyState)

  function persist(next: FamilyState) {
    saveFamilyProfiles(next.household, next.profiles)
    saveTripContext(next.context)
    setState(next)
  }

  const store: FamilyStore = {
    ...state,
    setSelected: (ids) => persist({ ...state, context: { ...state.context, selectedMemberIds: ids, confirmed: false } }),
    confirmContext: () => persist({ ...state, context: { ...state.context, confirmed: true } }),
    saveProfile: (memberId, patch, scope) => persist(applyProfileEdit(state, memberId, patch, scope)),
    saveHousehold: (household) => persist({ ...state, household }),
    addMember: (input) => persist(addFamilyMember(state, input)),
    removeMember: (memberId) => persist(removeFamilyMember(state, memberId)),
    restoreMember: (memberId) => persist(restoreFamilyMember(state, memberId)),
    markRainApplied: () => persist({ ...state, context: { ...state.context, rainApplied: true } }),
    markRestRevision: () => persist({ ...state, context: { ...state.context, restRevisionApplied: true } }),
    reload: () => setState(loadFamilyState()),
  }

  return <FamilyContext.Provider value={store}>{children}</FamilyContext.Provider>
}

export function useFamily() {
  const store = useContext(FamilyContext)
  if (!store) throw new Error("useFamily must be used inside FamilyProvider")
  return store
}

export type { TripContext }
