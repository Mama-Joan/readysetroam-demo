import { useState } from "react"
import { Link } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { FamilyProfile, MemberId } from "@/data/demoMelbourne"
import { useFamily } from "@/lib/familyStore"
import type { ProfileEditScope } from "@/lib/familyContext"

const levelLabel = { must: "Must accommodate", prefer: "Prefer", flexible: "Flexible" } as const

export function FamilyPage() {
  const family = useFamily()
  const [editing, setEditing] = useState<MemberId | null>(null)
  const profile = family.profiles.find((item) => item.memberId === editing) ?? null

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">My family</p>
      <h1 className="mt-2 text-4xl text-balance">Every family travels differently.</h1>
      <p className="mt-3 max-w-2xl text-base text-muted-foreground">
        Help ReadySetRoam understand your family's needs so your next itinerary fits everyone, not just the destination.
      </p>

      <section className="mt-6 rounded-3xl border bg-card p-5 shadow-sm">
        <h2 className="text-2xl">{family.household.name}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Based in {family.household.homeCity} · {family.profiles.filter((item) => item.active).length} members · {family.household.summary}</p>
        <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <li>{family.household.pace}</li>
          <li>{family.household.activityStart}</li>
          <li>{family.household.lunchAround}</li>
          <li>{family.household.accommodation}</li>
          <li>{family.household.hotelChanges}</li>
          <li>{family.household.transport}</li>
        </ul>
        <p className="mt-3 text-sm text-muted-foreground">Plan in {family.household.currency}. A trip budget belongs to that trip, not to the household.</p>
      </section>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {family.profiles.filter((item) => item.active).map((item) => (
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
            <p className="mt-2 text-xs text-muted-foreground">{levelLabel[item.levels.walking]}: {item.walking}</p>
            <p className="mt-1 text-xs text-muted-foreground">Diet: {item.dietaryNeeds.trim() ? item.dietaryNeeds : "Not specified"}</p>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setEditing(item.memberId)}>Edit profile</Button>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-sm text-muted-foreground">These profiles stay in this browser. They are fictional, and blank diet notes mean not specified.</p>
      <Button asChild variant="outline" className="mt-4">
        <Link to="/plan">Plan a trip</Link>
      </Button>

      {profile ? <ProfileEditor profile={profile} onClose={() => setEditing(null)} /> : null}
    </div>
  )
}

function ProfileEditor({ profile, onClose }: { profile: FamilyProfile; onClose: () => void }) {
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

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}
