export const DEMO_TRIPS_KEY = "readysetroam.demo.trips.v2"
export const DEMO_PROFILES_KEY = "readysetroam.demo.profiles.v2"
export const DEMO_PLANNER_KEY = "readysetroam.demo.planner.v2"
export const DEMO_CONTEXT_KEY = "readysetroam.demo.context.v2"

const DEMO_KEYS = [
  DEMO_TRIPS_KEY,
  DEMO_PROFILES_KEY,
  DEMO_PLANNER_KEY,
  DEMO_CONTEXT_KEY,
  "readysetroam.demo.trips.v1",
  "readysetroam.demo.profiles.v1",
  "readysetroam.demo.snapshots.v2",
  "readysetroam.demo.feedback.v2",
]

export function resetDemoStorage() {
  for (const key of DEMO_KEYS) localStorage.removeItem(key)
}

export function demoBasePath() {
  return import.meta.env.BASE_URL || "/"
}
