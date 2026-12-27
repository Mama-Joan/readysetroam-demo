import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  DEMO_TRIP_ID,
  GROUP_GRANDPARENTS,
  GROUP_PARENTS,
  MEMBER_IDS,
  PLANNING_TARGET,
  PLANNING_TOTAL,
  cloneTrip,
  peopleFromProfiles,
  planningEstimates,
  scriptedPlanner,
  type MemberId,
} from "@/data/demoMelbourne"
import { knownFamilyNotes, planRationale } from "@/lib/familyContext"
import { useFamily } from "@/lib/familyStore"
import { previewRainChange, previewRestRevision } from "@/lib/demoRefine"
import { resolveTrip, useTrips } from "@/lib/store"
import { loadFeedback, saveFeedback } from "@/lib/tripHistory"
import { validateTrip } from "@/lib/tripImport"
import type { Trip } from "@/lib/types"

type Stage = "who" | "context" | "feedback" | "talk" | "review"

const presets: { label: string; ids: MemberId[] }[] = [
  { label: "All six", ids: [...MEMBER_IDS] },
  { label: "Parents & kids", ids: ["daniel", "rachel", "ethan", "chloe"] },
  { label: "Grandparents", ids: ["grandpa", "grandma"] },
]

export function PlannerPage() {
  const family = useFamily()
  const { trips, addTrip, updateTrip } = useTrips()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [stage, setStage] = useState<Stage>("who")
  const [turn, setTurn] = useState(0)
  const [draftText, setDraftText] = useState(params.get("example") ? scriptedPlanner.opening : "")
  const [notice, setNotice] = useState("")
  const [draft, setDraft] = useState<Trip>(() => cloneTrip())
  const [preview, setPreview] = useState<{ title: string; messages: string[]; trip: Trip; kind: "rain" | "rest" } | null>(null)
  const [feedbackChoice, setFeedbackChoice] = useState<boolean | null>(() => loadFeedback().appliesToMelbourne)
  const savedTrip = trips.find((trip) => trip.id === DEMO_TRIP_ID)
  const saved = Boolean(savedTrip)
  const feedback = loadFeedback()
  const allSix = MEMBER_IDS.every((id) => family.context.selectedMemberIds.includes(id)) && family.context.selectedMemberIds.length === MEMBER_IDS.length
  const notes = knownFamilyNotes(family)
  const rationale = planRationale(family, family.context.rainApplied)
  const chloeRest = family.context.overrides.chloe?.restRoutine ?? family.profiles.find((profile) => profile.memberId === "chloe")?.restRoutine

  useEffect(() => {
    if (params.get("rest") !== "1") return
    const current = resolveTrip(DEMO_TRIP_ID, trips)?.trip ?? cloneTrip()
    const next = previewRestRevision(current)
    setDraft(current)
    setStage("review")
    setPreview({
      title: chloeRest?.toLowerCase() === "rest by 13:00"
        ? "Chloe's rest preference is now rest by 13:00. Lunch would move to 11:45, the return to 12:30, and rest to 13:00."
        : "Chloe's current rest preference is still after lunch, so this Day 3 change is not offered yet.",
      messages: chloeRest?.toLowerCase() === "rest by 13:00" ? next.messages : ["Edit Chloe's rest routine for this trip first."],
      trip: chloeRest?.toLowerCase() === "rest by 13:00" ? next.trip : current,
      kind: "rest",
    })
  }, [params, trips, chloeRest])

  const conversation = useMemo(() => {
    const historyLine = feedbackChoice
      ? " From the completed Hokkaido trip, previous-trip feedback said separate group activities helped the grandparents, the children enjoyed hands-on snow play, long outings needed rest breaks, and private transfers helped with three generations. I'll use those notes only because you confirmed they still apply."
      : " I will not treat the Hokkaido notes as a permanent requirement for Melbourne."
    const lines = [
      { role: "You", text: scriptedPlanner.opening },
      { role: "AI-assisted planner", text: `Of course, Rachel. Are Daniel, Ethan, Chloe, Grandpa and Grandma coming with you? Family profiles say Ethan loves trains and animals, Chloe needs a rest after lunch, and Grandma prefers shorter walks and fewer stairs.${historyLine} I'll use those preferences if they still fit. What dates are you travelling, and are there any must-dos for this trip?` },
      { role: "You", text: scriptedPlanner.reply1 },
      { role: "AI-assisted planner", text: "I'll keep your usual relaxed mornings, one-base preference, kitchen, laundry and lift access in mind. I'll include a proper lunch and rest break and quieter options for your parents. Is there a particular area you prefer, what's your budget for this trip, and are any bookings already confirmed? Will you be driving or using transfers or day tours?" },
      { role: "You", text: scriptedPlanner.reply2 },
      { role: "AI-assisted planner", text: feedbackChoice
        ? "Here's a relaxed 7-day Melbourne plan. Family profiles kept one accommodation base, a lunch and rest break, and quieter options for your parents. Previous-trip feedback from Hokkaido also supports separate group time, hands-on activities for the children, rest breaks on longer days, and private transfers. The illustrative estimate is S$9,800 for six people, before any actual quotes. Let's review it together."
        : "Here's a relaxed 7-day Melbourne plan. I've kept one accommodation base, paired activities within the same area, and placed your longer day trips on separate days. There are shorter options for your parents, an indoor wet-weather alternative, and flexibility to skip the penguin outing if the children are too tired. The illustrative estimate is S$9,800 for six people, before any actual quotes. Let's review it together." },
    ]
    return lines.slice(0, Math.max(1, turn))
  }, [turn, feedbackChoice])

  function unsupported(text: string) {
    const value = text.toLowerCase()
    return !value.includes("melbourne") && !value.includes("all six") && !value.includes("southbank") && !value.includes("puffing billy")
  }

  function continueTalk(text: string) {
    setNotice("")
    if (turn === 0) {
      if (unsupported(text) && !text.toLowerCase().includes("school holiday")) {
        setNotice("This demo can only walk through the Melbourne family example. Load that example to continue. It will not invent a plan for another destination.")
        return
      }
      setTurn(2)
      setDraftText(scriptedPlanner.reply1)
      return
    }
    if (turn === 2) {
      setTurn(4)
      setDraftText(scriptedPlanner.reply2)
      return
    }
    if (turn === 4) {
      setTurn(6)
      setDraft(savedTrip ? structuredClone(savedTrip) : cloneTrip())
      setStage("review")
    }
  }

  async function saveDraft() {
    const trip = validateTrip({ ...draft, id: DEMO_TRIP_ID, people: peopleFromProfiles(family.profiles, family.context.selectedMemberIds) })
    if (saved) {
      await updateTrip(trip)
      toast.success("Saved Melbourne itinerary updated")
      navigate(`/trip/${DEMO_TRIP_ID}`)
      return
    }
    await addTrip(trip)
    toast.success("Itinerary saved in My trips")
    navigate(`/trip/${DEMO_TRIP_ID}`)
  }

  function confirmFeedback(applies: boolean) {
    saveFeedback({ items: feedback.items, appliesToMelbourne: applies })
    setFeedbackChoice(applies)
    family.confirmContext()
    setStage("talk")
    setTurn(0)
    setDraftText(scriptedPlanner.opening)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="inline-flex rounded-full border border-primary/30 bg-secondary px-3 py-1 text-xs font-semibold tracking-wide text-primary uppercase">In Planning</p>
          <p className="mt-3 text-xs font-medium tracking-[0.18em] text-primary uppercase">Plan a trip</p>
          <h1 className="mt-2 text-4xl">Melbourne family planner</h1>
        </div>
        <Button type="button" variant="outline" onClick={() => stage === "who" ? navigate("/") : setStage(stage === "review" ? "talk" : stage === "talk" ? "feedback" : stage === "feedback" ? "context" : "who")}>Back</Button>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Interactive demo. Sample planner responses. No live bookings or account required.</p>
      <ol className="mt-4 flex flex-wrap gap-2 text-sm">
        {["Discover", "Review draft", "Save"].map((label, index) => (
          <li key={label} className={`rounded-full border px-3 py-1 ${((stage === "review" && index === 1) || (stage !== "review" && index === 0)) ? "bg-primary text-primary-foreground" : ""}`}>{label}</li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border bg-card p-5 shadow-sm">
          {stage === "who" ? (
            <div className="grid gap-4">
              <h2 className="text-2xl">Who's coming on this trip?</h2>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <Button key={preset.label} type="button" size="sm" variant="outline" onClick={() => family.setSelected(preset.ids)}>{preset.label}</Button>
                ))}
              </div>
              <ul className="grid gap-2">
                {family.profiles.filter((profile) => profile.active).map((profile) => {
                  const on = family.context.selectedMemberIds.includes(profile.memberId)
                  return (
                    <li key={profile.memberId}>
                      <button type="button" className={`w-full rounded-2xl border px-3 py-2 text-left ${on ? "border-primary bg-secondary" : ""}`} onClick={() => family.setSelected(on ? family.context.selectedMemberIds.filter((id) => id !== profile.memberId) : [...family.context.selectedMemberIds, profile.memberId])}>
                        <span className="font-medium">{profile.displayName}</span>
                        <span className="mt-1 block text-sm text-muted-foreground">{profile.interests}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <p className="text-sm">{family.context.selectedMemberIds.length} travellers selected</p>
              {!allSix ? <p className="rounded-2xl bg-amber-50 px-3 py-2 text-sm text-amber-950">This scripted walkthrough is the full family of six. Other combinations can be selected, but the demo will not invent a different itinerary. Choose all six to continue.</p> : null}
              <Button type="button" disabled={!allSix} onClick={() => setStage("context")}>Continue with all six</Button>
            </div>
          ) : null}

          {stage === "context" ? (
            <div className="grid gap-3">
              <h2 className="text-2xl">What I know about your family</h2>
              {(["Preferences to reuse", "Constraints to check", "Trip-specific questions"] as const).map((group) => (
                <div key={group}>
                  <h3 className="text-lg">{group}</h3>
                  <ul className="mt-2 grid gap-2 text-sm">
                    {notes.filter((note) => note.group === group).map((note) => (
                      <li key={note.text} className="rounded-2xl border px-3 py-2">{note.text} <span className="text-muted-foreground">· {note.source}</span></li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="text-sm text-muted-foreground">Diet is not specified for anyone, so the planner does not assume a restriction. <Link className="text-primary underline" to="/family">Edit family profiles</Link></p>
              <Button type="button" onClick={() => setStage("feedback")}>Confirm family context</Button>
            </div>
          ) : null}

          {stage === "feedback" ? (
            <div className="grid gap-3">
              <h2 className="text-2xl">Do the Hokkaido preferences still apply?</h2>
              <p className="text-sm text-muted-foreground">Family profiles are the current household notes. Previous-trip feedback comes from the completed Hokkaido sample and is not a permanent requirement.</p>
              <div>
                <h3 className="text-lg">Family profile</h3>
                <ul className="mt-2 grid gap-2 text-sm">
                  {notes.filter((note) => note.source === "Family profile").map((note) => (
                    <li key={note.text} className="rounded-2xl border px-3 py-2">{note.text} <span className="text-muted-foreground">· Family profile</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg">Previous-trip feedback</h3>
                <ul className="mt-2 grid gap-2 text-sm">
                  {feedback.items.map((item) => <li key={item} className="rounded-2xl border px-3 py-2">{item} <span className="text-muted-foreground">· Previous-trip feedback</span></li>)}
                </ul>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => confirmFeedback(true)}>Yes, these still apply</Button>
                <Button type="button" variant="outline" onClick={() => confirmFeedback(false)}>No, plan Melbourne without them</Button>
              </div>
            </div>
          ) : null}

          {stage === "talk" || stage === "review" ? (
            <div className="grid gap-3">
              <h2 className="text-2xl">Trip conversation</h2>
              {conversation.map((line, index) => (
                <p key={index} className={`rounded-2xl px-3 py-2 text-sm ${line.role === "AI-assisted planner" ? "bg-secondary" : "bg-muted"}`}><span className="text-base font-bold text-foreground">{line.role === "You" ? "You" : "AI-assisted planner"}: </span>{line.text}</p>
              ))}
              {notice ? <p role="alert" className="text-sm text-destructive">{notice}</p> : null}
              {stage === "talk" ? (
                <>
                  <Textarea value={draftText} onChange={(event) => setDraftText(event.target.value)} aria-label="Your reply" />
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={() => continueTalk(draftText)}>Send</Button>
                    <Button type="button" variant="outline" onClick={() => continueTalk(turn === 0 ? scriptedPlanner.opening : turn === 2 ? scriptedPlanner.reply1 : scriptedPlanner.reply2)}>Use example</Button>
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="rounded-3xl border bg-card p-5 shadow-sm">
          <h2 className="text-2xl">{stage === "review" ? "Review the draft" : "Trip summary"}</h2>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {["6 travellers", "7 days / 6 nights", "One accommodation base", "S$10,000 target", "No bookings yet"].map((chip) => <span key={chip} className="rounded-full bg-secondary px-3 py-1">{chip}</span>)}
          </div>
          {stage === "review" ? (
            <div className="mt-4 grid gap-4">
              <details className="rounded-2xl border p-3" open>
                <summary className="cursor-pointer font-medium">Why this works for your family</summary>
                <ul className="mt-2 grid gap-1 text-sm">{rationale.map((line) => <li key={line.text}>{line.text}</li>)}</ul>
              </details>
              {draft.days.map((day) => (
                <div key={day.id} className="rounded-2xl border p-3">
                  <h3 className="text-lg">{day.label} · {day.title}</h3>
                  <p className="text-sm text-muted-foreground">{day.date} · {day.route}</p>
                  <ul className="mt-2 grid gap-2">
                    {day.stops.map((stop) => (
                      <li key={stop.id} className="grid gap-1 sm:grid-cols-[5rem_1fr]">
                        <input className="rounded-lg border px-2 py-1 text-sm" value={stop.time} aria-label={`Time for ${stop.title}`} onChange={(event) => setDraft({ ...draft, days: draft.days.map((item) => item.id !== day.id ? item : { ...item, stops: item.stops.map((entry) => entry.id === stop.id ? { ...entry, time: event.target.value } : entry) }) })} />
                        <input className="rounded-lg border px-2 py-1 text-sm" value={stop.title} aria-label={`Title for ${stop.title}`} onChange={(event) => setDraft({ ...draft, days: draft.days.map((item) => item.id !== day.id ? item : { ...item, stops: item.stops.map((entry) => entry.id === stop.id ? { ...entry, title: event.target.value } : entry) }) })} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div>
                <h3 className="text-lg">Planning estimate</h3>
                <p className="text-sm text-muted-foreground">Illustrative only. Target S${PLANNING_TARGET.toLocaleString("en-SG")}. Estimate S${PLANNING_TOTAL.toLocaleString("en-SG")}. Not a quote.</p>
                <ul className="mt-2 text-sm">{planningEstimates.map((line) => <li key={line.id}>{line.label}: S${line.amount.toLocaleString("en-SG")}</li>)}</ul>
              </div>
              <p className="text-sm text-muted-foreground">Stays, flights, and open to-dos are on the saved itinerary. Nothing here is booked.</p>
              {preview ? (
                <div className="rounded-2xl border p-3 text-sm">
                  <p className="font-medium">{preview.title}</p>
                  <ul className="mt-2 grid gap-1">{preview.messages.map((message) => <li key={message}>{message}</li>)}</ul>
                  <div className="mt-3 flex gap-2">
                    <Button type="button" onClick={() => { setDraft(preview.trip); if (preview.kind === "rain") family.markRainApplied(); if (preview.kind === "rest") family.markRestRevision(); setPreview(null) }}>Apply</Button>
                    <Button type="button" variant="outline" onClick={() => setPreview(null)}>Cancel</Button>
                  </div>
                </div>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={() => void saveDraft()}>{saved ? "Update saved itinerary" : "Save itinerary"}</Button>
                {saved ? <Button type="button" variant="outline" onClick={() => navigate(`/trip/${DEMO_TRIP_ID}`)}>Open saved itinerary</Button> : null}
                <Button type="button" variant="outline" onClick={() => { const next = previewRainChange(draft); setPreview({ title: scriptedPlanner.rainReply, messages: next.messages, trip: next.trip, kind: "rain" }) }}>Refine with the rain example</Button>
                <Button type="button" variant="outline" onClick={() => {
                  if (chloeRest?.toLowerCase() !== "rest by 13:00") {
                    setNotice("Edit Chloe's rest routine to Rest by 13:00 for this trip, then preview the Day 3 times.")
                    return
                  }
                  const next = previewRestRevision(draft)
                  setPreview({ title: "Chloe's rest preference for this trip is now rest by 13:00. Lunch would move to 11:45, the return to 12:30, and rest to 13:00.", messages: next.messages, trip: next.trip, kind: "rest" })
                }}>Preview Chloe rest by 13:00</Button>
                <Button type="button" variant="ghost" onClick={() => { setDraft(cloneTrip()); setStage("who"); setTurn(0); toast.success("Draft discarded") }}>Discard draft</Button>
              </div>
              <p className="text-xs text-muted-foreground">{GROUP_PARENTS} and {GROUP_GRANDPARENTS} plans stay separate on split days.</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">The structured Melbourne draft appears here after the short conversation. Responses are pre-written for this demo.</p>
          )}
        </section>
      </div>
    </div>
  )
}
