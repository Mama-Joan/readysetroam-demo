export const DEMO_TRIPS_KEY = "readysetroam.demo.trips.v1"
export const DEMO_PROFILES_KEY = "readysetroam.demo.profiles.v1"

export function resetDemoStorage() {
  localStorage.removeItem(DEMO_TRIPS_KEY)
  localStorage.removeItem(DEMO_PROFILES_KEY)
}
