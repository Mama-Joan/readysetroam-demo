import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { FamilyProfile, HouseholdPreferences, MemberId } from "@/data/demoMelbourne"
import { HOKKAIDO_TRIP_ID } from "@/data/demoHokkaido"
import { useFamily } from "@/lib/familyStore"
import type { ProfileEditScope } from "@/lib/familyContext"
import { formatRange, tripTiming } from "@/lib/format"
import { useTrips } from "@/lib/store"
import { loadFeedback, loadSnapshots } from "@/lib/tripHistory"

const levelLabel = { must: "Must accommodate", prefer: "Prefer", flexible: "Flexible" } as const

export function FamilyPage() {
  const family = useFamily()
  const { trips } = useTrips()
  const feedback = loadFeedback()
  const snapshots = loadSnapshots()
  const [editing, setEditing] = useState<MemberId | null>(null)
  const [householdOpen, setHouseholdOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<FamilyProfile | null>(null)
  const [restPrompt, setRestPrompt] = useState(false)
  const profile = family.profiles.find((item) => item.memberId === editing) ?? null
  const active = family.profiles.filter((item) => item.active)
  const removed = family.profiles.filter((item) => !item.active)

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <p className="inline-flex rounded-full bg-primary px-3 py-1 text-xs font-semibold tracking-wide text-primary-foreground uppercase">Live</p>
      <p className="mt-3 text-xs font-medium tracking-[0.18em] text-primary uppercase">My family</p>
      <h1 className="mt-2 text-4xl text-balance">Every family travels differently.</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Help ReadySetRoam understand your family's needs so your next itinerary fits everyone, not just the destination.
      </p>

      <section className="mt-6 rounded-3xl border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl">{family.household.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground">Based in {family.household.homeCity} · {active.length} members · {family.household.summary}</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setHouseholdOpen(true)}>Edit household</Button>
        </div>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <li>{family.household.pace}</li>
          <li>{family.household.activityStart}</li>
          <li>{family.household.lunchAround}</li>
          <li>{family.household.accommodation}</li>
          <li>{family.household.hotelChanges}</li>
          <li>{family.household.groupPlans}</li>
          <li>{family.household.transport}</li>
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">Plan in {family.household.currency}. A trip budget belongs to that trip, not to the household.</p>
      </section>

      {restPrompt ? (
        <div className="mt-4 rounded-3xl border bg-secondary p-4 text-sm">
          <p>Chloe's rest time is now a trip preference. The saved itinerary has not changed yet.</p>
          <Button asChild className="mt-3" size="sm"><Link to="/plan?rest=1">Preview the Day 3 times</Link></Button>
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button type="button" onClick={() => setAdding(true)}>Add a family member</Button>
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {active.map((item) => (
          <li key={item.memberId} className="rounded-3xl border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-secondary text-sm font-medium">{item.displayName.slice(0, 1)}</span>
              <div>
                <h2 className="text-xl">{item.displayName}</h2>
                <p className="text-sm text-muted-foreground">{item.relationship} · {item.ageAtDemoTrip} at this trip</p>
              </div>
            </div>
            <p className="mt-3 text-sm">{item.interests}</p>
            <p className="mt-2 text-sm text-muted-foreground">{item.pace}</p>
            <ul className="mt-3 grid gap-1 text-xs text-muted-foreground">
              <li>{levelLabel[item.levels.restRoutine]}: {item.restRoutine}</li>
              <li>{levelLabel[item.levels.mealTiming]}: {item.mealTiming}</li>
              <li>{levelLabel[item.levels.walking]}: {item.walking}</li>
              <li>{levelLabel[item.levels.accommodation]}: {item.accommodation}</li>
            </ul>
            <p className="mt-2 text-xs text-muted-foreground">Diet: {item.dietaryNeeds.trim() ? item.dietaryNeeds : "Not specified"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(item.memberId)}>Edit profile</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setRemoving(item)}>Remove</Button>
            </div>
          </li>
        ))}
      </ul>

      {removed.length ? (
        <section className="mt-6 rounded-3xl border p-4">
          <h2 className="text-xl">Removed from future trips</h2>
          <p className="mt-1 text-sm text-muted-foreground">These profiles are hidden from new planning. Saved trip people and itinerary stops stay as they were.</p>
          <ul className="mt-3 grid gap-2">
            {removed.map((item) => (
              <li key={item.memberId} className="flex items-center justify-between gap-3 text-sm">
                <span>{item.displayName}</span>
                <Button type="button" size="sm" variant="outline" onClick={() => { family.restoreMember(item.memberId); toast.success(`${item.displayName} is available for future trips again`) }}>Restore</Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8 rounded-3xl border bg-card p-5 shadow-sm">
        <h2 className="text-2xl">Travel history</h2>
        <p className="mt-2 text-sm text-muted-foreground">Past and upcoming trips for this household. Each trip keeps its own family snapshot, so later profile edits do not rewrite a completed holiday.</p>
        <ul className="mt-4 grid gap-3">
          {trips.map((trip) => {
            const timing = tripTiming(trip)
            const snapshot = snapshots[trip.id]
            return (
              <li key={trip.id} className="rounded-2xl border p-4">
                <p className="text-xs font-medium tracking-wide text-primary uppercase">{timing === "past" ? "Completed" : timing === "on-trip" ? "Ongoing" : "Planning"}</p>
                <h3 className="mt-1 text-xl">{trip.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{formatRange(trip.start, trip.end)} · {trip.days.length} days · {trip.people.length} travellers</p>
                {snapshot ? <p className="mt-2 text-sm">Snapshot: {snapshot.profiles.map((profile) => `${profile.displayName} (${profile.restRoutine})`).join(", ")}</p> : null}
                <Button asChild variant="outline" size="sm" className="mt-3"><Link to={`/trip/${trip.id}`}>Open trip</Link></Button>
              </li>
            )
          })}
        </ul>
        <div className="mt-5">
          <h3 className="text-lg">Seeded Hokkaido feedback</h3>
          <p className="mt-1 text-sm text-muted-foreground">Fictional sample notes from the completed Hokkaido trip. They can inform Melbourne planning only after you confirm they still apply.</p>
          <ul className="mt-3 grid gap-2 text-sm">
            {feedback.items.map((item) => <li key={item} className="rounded-2xl border px-3 py-2">{item} <span className="text-muted-foreground">· Previous-trip feedback</span></li>)}
          </ul>
          {trips.some((trip) => trip.id === HOKKAIDO_TRIP_ID) ? <p className="mt-3 text-sm text-muted-foreground">These notes belong to A Winter Adventure in Hokkaido.</p> : null}
        </div>
      </section>

      <p className="mt-6 text-sm text-muted-foreground">These profiles stay in this browser. They are fictional, and blank diet notes mean not specified.</p>
      <Button asChild variant="outline" className="mt-4">
        <Link to="/plan">Plan a trip</Link>
      </Button>

      {profile ? (
        <ProfileEditor
          profile={profile}
          onClose={() => setEditing(null)}
          onSaved={(scope, draft) => {
            if (profile.memberId === "chloe" && draft.restRoutine.trim().toLowerCase() === "rest by 13:00" && (scope === "trip" || scope === "both")) setRestPrompt(true)
          }}
        />
      ) : null}
      {householdOpen ? <HouseholdEditor household={family.household} onClose={() => setHouseholdOpen(false)} /> : null}
      {adding ? <AddMember onClose={() => setAdding(false)} /> : null}
      {removing ? (
        <ConfirmRemove
          profile={removing}
          onClose={() => setRemoving(null)}
          onConfirm={() => {
            family.removeMember(removing.memberId)
            toast.success(`${removing.displayName} was removed from future trips. Saved trip details were kept.`)
            setRemoving(null)
          }}
        />
      ) : null}
    </div>
  )
}

function ProfileEditor({ profile, onClose, onSaved }: { profile: FamilyProfile; onClose: () => void; onSaved: (scope: ProfileEditScope, draft: FamilyProfile) => void }) {
  const family = useFamily()
  const [draft, setDraft] = useState(profile)
  const [scope, setScope] = useState<ProfileEditScope | "">("")

  function save() {
    if (!scope) {
      toast.error("Choose whether this change is for this trip, future trips, or both.")
      return
    }
    family.saveProfile(profile.memberId, draft, scope)
    toast.success("Profile saved on this device")
    onSaved(scope, draft)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/30 p-4 sm:place-items-center">
      <div role="dialog" aria-labelledby="profile-editor-title" className="max-h-[90svh] w-full max-w-lg overflow-auto rounded-3xl border bg-card p-5 shadow-lg">
        <h2 id="profile-editor-title" className="text-2xl">{profile.displayName}</h2>
        <div className="mt-4 grid gap-3">
          <Field label="Interests" value={draft.interests} onChange={(interests) => setDraft({ ...draft, interests })} />
          <Field label="Pace" value={draft.pace} onChange={(pace) => setDraft({ ...draft, pace })} />
          <Field label="Rest routine" value={draft.restRoutine} onChange={(restRoutine) => setDraft({ ...draft, restRoutine })} />
          <Field label="Meal timing" value={draft.mealTiming} onChange={(mealTiming) => setDraft({ ...draft, mealTiming })} />
          <Field label="Walking and stairs" value={draft.walking} onChange={(walking) => setDraft({ ...draft, walking })} />
          <Field label="Preferred transport" value={draft.transport} onChange={(transport) => setDraft({ ...draft, transport })} />
          <Field label="Accommodation" value={draft.accommodation} onChange={(accommodation) => setDraft({ ...draft, accommodation })} />
          <Field label="Food notes, only if you want to add them" value={draft.dietaryNeeds} onChange={(dietaryNeeds) => setDraft({ ...draft, dietaryNeeds })} />
          <Field label="Notes" value={draft.notes} onChange={(notes) => setDraft({ ...draft, notes })} />
        </div>
        <fieldset className="mt-4 grid gap-2 text-sm">
          <legend className="font-medium">Use this change for</legend>
          <label className="flex gap-2"><input type="radio" name="scope" checked={scope === "trip"} onChange={() => setScope("trip")} /> This trip only</label>
          <label className="flex gap-2"><input type="radio" name="scope" checked={scope === "future"} onChange={() => setScope("future")} /> Future trips only</label>
          <label className="flex gap-2"><input type="radio" name="scope" checked={scope === "both"} onChange={() => setScope("both")} /> This trip and future trips</label>
        </fieldset>
        <p className="mt-3 text-sm text-muted-foreground">Saving a profile does not rewrite a saved itinerary. A trip change is offered separately.</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={save}>Save profile</Button>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

function HouseholdEditor({ household, onClose }: { household: HouseholdPreferences; onClose: () => void }) {
  const family = useFamily()
  const [draft, setDraft] = useState(household)
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/30 p-4 sm:place-items-center">
      <div role="dialog" aria-labelledby="household-editor-title" className="max-h-[90svh] w-full max-w-lg overflow-auto rounded-3xl border bg-card p-5 shadow-lg">
        <h2 id="household-editor-title" className="text-2xl">Household preferences</h2>
        <div className="mt-4 grid gap-3">
          <Field label="Household name" value={draft.name} onChange={(name) => setDraft({ ...draft, name })} />
          <Field label="Departure city" value={draft.homeCity} onChange={(homeCity) => setDraft({ ...draft, homeCity })} />
          <Field label="Summary" value={draft.summary} onChange={(summary) => setDraft({ ...draft, summary })} />
          <Field label="Pace" value={draft.pace} onChange={(pace) => setDraft({ ...draft, pace })} />
          <Field label="Activity start" value={draft.activityStart} onChange={(activityStart) => setDraft({ ...draft, activityStart })} />
          <Field label="Lunch" value={draft.lunchAround} onChange={(lunchAround) => setDraft({ ...draft, lunchAround })} />
          <Field label="Accommodation" value={draft.accommodation} onChange={(accommodation) => setDraft({ ...draft, accommodation })} />
          <Field label="Hotel changes" value={draft.hotelChanges} onChange={(hotelChanges) => setDraft({ ...draft, hotelChanges })} />
          <Field label="Group plans" value={draft.groupPlans} onChange={(groupPlans) => setDraft({ ...draft, groupPlans })} />
          <Field label="Transport" value={draft.transport} onChange={(transport) => setDraft({ ...draft, transport })} />
          <Field label="Currency" value={draft.currency} onChange={(currency) => setDraft({ ...draft, currency })} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">The Melbourne trip target stays on that trip. Saving household preferences does not change a saved budget.</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={() => { family.saveHousehold(draft); toast.success("Household preferences saved on this device"); onClose() }}>Save household</Button>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

function AddMember({ onClose }: { onClose: () => void }) {
  const family = useFamily()
  const [displayName, setDisplayName] = useState("")
  const [relationship, setRelationship] = useState("")
  const [age, setAge] = useState("")
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/30 p-4 sm:place-items-center">
      <div role="dialog" aria-labelledby="add-member-title" className="w-full max-w-lg rounded-3xl border bg-card p-5 shadow-lg">
        <h2 id="add-member-title" className="text-2xl">Add a family member</h2>
        <div className="mt-4 grid gap-3">
          <Field label="Name" value={displayName} onChange={setDisplayName} />
          <Field label="Relationship" value={relationship} onChange={setRelationship} />
          <Field label="Age at this trip" value={age} onChange={setAge} />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Diet stays not specified until someone adds a note. The Melbourne walkthrough still uses the original six travellers.</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={() => {
            const ageAtDemoTrip = Number(age)
            if (!displayName.trim() || !Number.isFinite(ageAtDemoTrip) || ageAtDemoTrip < 0) {
              toast.error("Add a name and an age for this trip.")
              return
            }
            family.addMember({ displayName, relationship, ageAtDemoTrip })
            toast.success(`${displayName.trim()} was added on this device`)
            onClose()
          }}>Add member</Button>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

function ConfirmRemove({ profile, onClose, onConfirm }: { profile: FamilyProfile; onClose: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-black/30 p-4 sm:place-items-center">
      <div role="dialog" aria-labelledby="remove-member-title" className="w-full max-w-lg rounded-3xl border bg-card p-5 shadow-lg">
        <h2 id="remove-member-title" className="text-2xl">Remove {profile.displayName}?</h2>
        <p className="mt-3 text-sm text-muted-foreground">This hides the reusable profile from future trip selection. It does not delete saved trip people, stops, or other historic trip details.</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" onClick={onConfirm}>Remove from future trips</Button>
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}
