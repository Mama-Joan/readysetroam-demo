import type { Day, Place, Stop, Trip } from "@/lib/types"

export const DEMO_TRIP_ID = "melbourne-family-demo"
export const HOUSEHOLD_ID = "tan-family"
export const MEMBER_IDS = ["daniel", "rachel", "ethan", "chloe", "grandpa", "grandma"] as const
export type MemberId = (typeof MEMBER_IDS)[number]

export const GROUP_TOGETHER = "Together"
export const GROUP_PARENTS = "Parents & kids"
export const GROUP_GRANDPARENTS = "Grandparents"
export const TRAVELLER_GROUPS = [GROUP_TOGETHER, GROUP_PARENTS, GROUP_GRANDPARENTS] as const

export type PreferenceLevel = "must" | "prefer" | "flexible"

export type FamilyProfile = {
  memberId: MemberId
  householdId: string
  displayName: string
  relationship: string
  ageAtDemoTrip: number
  interests: string
  pace: string
  restRoutine: string
  mealTiming: string
  walking: string
  transport: string
  accommodation: string
  dietaryNeeds: string
  notes: string
  levels: {
    restRoutine: PreferenceLevel
    walking: PreferenceLevel
    mealTiming: PreferenceLevel
    accommodation: PreferenceLevel
  }
  active: boolean
}

export type HouseholdPreferences = {
  householdId: string
  name: string
  homeCity: string
  summary: string
  pace: string
  activityStart: string
  lunchAround: string
  accommodation: string
  hotelChanges: string
  groupPlans: string
  transport: string
  currency: string
}

export const seedHousehold: HouseholdPreferences = {
  householdId: HOUSEHOLD_ID,
  name: "The Tan family",
  homeCity: "Singapore",
  summary: "Prefer relaxed, family-friendly holidays.",
  pace: "Relaxed pace",
  activityStart: "Most activities start at 09:00 or later",
  lunchAround: "Lunch around noon",
  accommodation: "Kitchen, laundry, and lift access preferred",
  hotelChanges: "Avoid unnecessary hotel changes",
  groupPlans: "Flexible group plans",
  transport: "Private transfer or day tour where practical",
  currency: "SGD",
}

export const seedProfiles: FamilyProfile[] = [
  {
    memberId: "daniel",
    householdId: HOUSEHOLD_ID,
    displayName: "Daniel",
    relationship: "Dad",
    ageAtDemoTrip: 38,
    interests: "Food, nature, scenic drives",
    pace: "Flexible, comfortable coordinating transport",
    restRoutine: "No special rest routine noted",
    mealTiming: "Not specified",
    walking: "Comfortable with ordinary walking",
    transport: "Happy to arrange a driver",
    accommodation: "Prefers practical logistics",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "flexible", walking: "flexible", mealTiming: "flexible", accommodation: "prefer" },
    active: true,
  },
  {
    memberId: "rachel",
    householdId: HOUSEHOLD_ID,
    displayName: "Rachel",
    relationship: "Mum",
    ageAtDemoTrip: 36,
    interests: "Local neighbourhoods, family activities, food",
    pace: "Relaxed mornings and advance planning",
    restRoutine: "No special rest routine noted",
    mealTiming: "Early lunch",
    walking: "Comfortable with ordinary walking",
    transport: "Prefers predictable logistics",
    accommodation: "Kitchen and laundry, one base, flexible plans",
    dietaryNeeds: "",
    notes: "Main planner for this household.",
    levels: { restRoutine: "flexible", walking: "flexible", mealTiming: "prefer", accommodation: "prefer" },
    active: true,
  },
  {
    memberId: "ethan",
    householdId: HOUSEHOLD_ID,
    displayName: "Ethan",
    relationship: "Child",
    ageAtDemoTrip: 7,
    interests: "Animals, trains, hands-on science",
    pace: "Active, enjoys interactive learning",
    restRoutine: "Regular meal and snack breaks",
    mealTiming: "Regular meal and snack breaks",
    walking: "Can manage moderate activity with breaks",
    transport: "Fine with planned transfers",
    accommodation: "No special accommodation note",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "prefer", walking: "flexible", mealTiming: "prefer", accommodation: "flexible" },
    active: true,
  },
  {
    memberId: "chloe",
    householdId: HOUSEHOLD_ID,
    displayName: "Chloe",
    relationship: "Child",
    ageAtDemoTrip: 4,
    interests: "Animals, playgrounds, short interactive activities",
    pace: "Shorter activity blocks",
    restRoutine: "After lunch",
    mealTiming: "Lunch near noon",
    walking: "Shorter activity blocks",
    transport: "Prefer fewer transfers",
    accommodation: "Optional late outings",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "prefer", walking: "prefer", mealTiming: "prefer", accommodation: "prefer" },
    active: true,
  },
  {
    memberId: "grandpa",
    householdId: HOUSEHOLD_ID,
    displayName: "Grandpa",
    relationship: "Grandparent",
    ageAtDemoTrip: 68,
    interests: "Gardens, local culture, scenic outings",
    pace: "Slow mornings and seated breaks",
    restRoutine: "Seated breaks",
    mealTiming: "Not specified",
    walking: "Prefers a slower outing",
    transport: "Flexible",
    accommodation: "Can choose a quieter alternative",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "prefer", walking: "prefer", mealTiming: "flexible", accommodation: "flexible" },
    active: true,
  },
  {
    memberId: "grandma",
    householdId: HOUSEHOLD_ID,
    displayName: "Grandma",
    relationship: "Grandparent",
    ageAtDemoTrip: 66,
    interests: "Cafés, gardens, local culture",
    pace: "Shorter walks and seated breaks",
    restRoutine: "Seated breaks",
    mealTiming: "Not specified",
    walking: "Shorter walks and fewer stairs",
    transport: "Short walking distances",
    accommodation: "Lift access and step-free routes where available",
    dietaryNeeds: "",
    notes: "",
    levels: { restRoutine: "prefer", walking: "must", mealTiming: "flexible", accommodation: "prefer" },
    active: true,
  },
]

export const planningEstimates = [
  { id: "est-flights", label: "Flights", amount: 4200 },
  { id: "est-stay", label: "Accommodation", amount: 2400 },
  { id: "est-transport", label: "Transport and day tours", amount: 1200 },
  { id: "est-food", label: "Food", amount: 1000 },
  { id: "est-activities", label: "Activities and tickets", amount: 700 },
  { id: "est-other", label: "Other and contingency", amount: 300 },
] as const

export const PLANNING_TARGET = 10000
export const PLANNING_TOTAL = planningEstimates.reduce((sum, line) => sum + line.amount, 0)

const places: Place[] = [
  { id: "place-sin", name: "Singapore Changi Airport", lat: 1.35109, lng: 103.98941, address: "Singapore", plot: false },
  { id: "place-mel-airport", name: "Melbourne Airport", lat: -37.66676, lng: 144.82885, address: "Tullamarine, Victoria", plot: false },
  { id: "place-southbank", name: "Southbank", lat: -37.81965, lng: 144.97075, address: "Southbank Promenade, Melbourne" },
  { id: "place-fed-square", name: "Federation Square", lat: -37.81774, lng: 144.96916, address: "Federation Square, Melbourne" },
  { id: "place-museum", name: "Melbourne Museum", lat: -37.80323, lng: 144.97235, address: "11 Nicholson Street, Carlton" },
  { id: "place-zoo", name: "Melbourne Zoo", lat: -37.7848, lng: 144.95154, address: "Elliott Avenue, Parkville" },
  { id: "place-belgrave", name: "Belgrave station", lat: -37.90768, lng: 145.35657, address: "Belgrave, Victoria" },
  { id: "place-lakeside", name: "Puffing Billy Lakeside", lat: -37.92944, lng: 145.45994, address: "Lakeside Visitor Centre, Emerald" },
  { id: "place-scienceworks", name: "Scienceworks", lat: -37.83145, lng: 144.89391, address: "2 Booker Street, Spotswood" },
  { id: "place-aquarium", name: "SEA LIFE Melbourne Aquarium", lat: -37.82065, lng: 144.95835, address: "King Street, Melbourne" },
  { id: "place-gardens", name: "Royal Botanic Gardens Melbourne", lat: -37.82946, lng: 144.98132, address: "Birdwood Avenue, Melbourne" },
  { id: "place-penguins", name: "Penguin Parade", lat: -38.50897, lng: 145.14877, address: "Ventnor Road, Summerlands, Phillip Island" },
]

function stop(partial: Stop): Stop {
  return partial
}

const days: Day[] = [
  {
    id: "day-1",
    date: "2027-06-06",
    label: "Day 1",
    title: "Arrive and settle in",
    route: "Singapore → Melbourne Airport → Southbank",
    stops: [
      stop({ id: "d1-depart", time: "09:00", title: "Illustrative flight departs Singapore", kind: "flight", status: "planned", placeId: "place-sin", notes: "Proposed window. Not a reservation. Singapore time." }),
      stop({ id: "d1-arrive", time: "18:30", title: "Illustrative arrival in Melbourne", kind: "flight", status: "planned", placeId: "place-mel-airport", notes: "Proposed window. Melbourne time." }),
      stop({ id: "d1-transfer", time: "19:15", title: "Airport transfer to Southbank", kind: "drive", status: "planned", placeId: "place-southbank", notes: "Private transfer. Not booked." }),
      stop({ id: "d1-checkin", time: "20:15", title: "Apartment check-in", kind: "stay", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d1-dinner", time: "20:45", title: "Simple nearby dinner or takeaway", kind: "meal", status: "planned", placeId: "place-southbank", notes: "Keep the evening unstructured." }),
    ],
  },
  {
    id: "day-2",
    date: "2027-06-07",
    label: "Day 2",
    title: "City discoveries",
    route: "Southbank → Federation Square → Melbourne Museum → Southbank",
    stops: [
      stop({ id: "d2-breakfast", time: "09:30", title: "Breakfast near the apartment", kind: "meal", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d2-fed", time: "10:30", title: "Federation Square and a short riverside walk", kind: "activity", status: "planned", placeId: "place-fed-square", notes: "Shorter walk" }),
      stop({ id: "d2-lunch", time: "12:00", title: "Family lunch", kind: "meal", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d2-museum", time: "13:30", title: "Melbourne Museum", kind: "activity", status: "optional", who: GROUP_PARENTS, placeId: "place-museum", notes: "Indoor option if the weather turns." }),
      stop({ id: "d2-coffee", time: "13:30", title: "Coffee and rest back at the apartment", kind: "note", status: "optional", who: GROUP_GRANDPARENTS, placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d2-reunite", time: "15:30", title: "Reunite at the apartment and rest", kind: "note", status: "planned", placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d2-dinner", time: "18:00", title: "Dinner", kind: "meal", status: "planned", placeId: "place-southbank" }),
    ],
  },
  {
    id: "day-3",
    date: "2027-06-08",
    label: "Day 3",
    title: "Animal adventure",
    route: "Southbank → Melbourne Zoo → Southbank",
    stops: [
      stop({ id: "d3-depart", time: "09:30", title: "Depart for the zoo", kind: "drive", status: "planned", placeId: "place-zoo" }),
      stop({ id: "d3-zoo", time: "10:15", title: "Melbourne Zoo", kind: "activity", status: "planned", placeId: "place-zoo", notes: "Take breaks and choose a few exhibits rather than cover everything." }),
      stop({ id: "d3-lunch", time: "12:15", title: "Lunch at or near the zoo", kind: "meal", status: "planned", placeId: "place-zoo" }),
      stop({ id: "d3-return", time: "13:15", title: "Return to the apartment", kind: "drive", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d3-rest", time: "14:00", title: "Rest at the apartment", kind: "note", status: "planned", placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d3-stroll", time: "17:30", title: "Optional Southbank stroll", kind: "activity", status: "optional", placeId: "place-southbank" }),
      stop({ id: "d3-dinner", time: "18:30", title: "Dinner", kind: "meal", status: "planned", placeId: "place-southbank" }),
    ],
  },
  {
    id: "day-4",
    date: "2027-06-09",
    label: "Day 4",
    title: "A train adventure",
    route: "Southbank → Belgrave → Lakeside → Southbank",
    warning: "If the train is unavailable, choose a short accessible Dandenong outing instead.",
    stops: [
      stop({ id: "d4-driver", time: "09:00", title: "Private driver to Belgrave", kind: "drive", status: "planned", placeId: "place-belgrave" }),
      stop({ id: "d4-train", time: "10:30", title: "Puffing Billy Railway", kind: "activity", status: "planned", placeId: "place-belgrave", notes: "Proposed time. Reserve a suitable departure and check boarding access. Arrange the driver meeting point." }),
      stop({ id: "d4-lunch", time: "12:00", title: "Lunch near Lakeside", kind: "meal", status: "planned", placeId: "place-lakeside" }),
      stop({ id: "d4-lakeside", time: "13:00", title: "Short lakeside exploration", kind: "activity", status: "optional", who: GROUP_PARENTS, placeId: "place-lakeside" }),
      stop({ id: "d4-cafe", time: "13:00", title: "Seated café break", kind: "note", status: "planned", who: GROUP_GRANDPARENTS, placeId: "place-lakeside", notes: "Rest break" }),
      stop({ id: "d4-return", time: "14:00", title: "Regroup and return to the apartment", kind: "drive", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d4-rest", time: "15:30", title: "Rest", kind: "note", status: "planned", placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d4-dinner", time: "18:00", title: "Easy dinner", kind: "meal", status: "planned", placeId: "place-southbank" }),
    ],
  },
  {
    id: "day-5",
    date: "2027-06-10",
    label: "Day 5",
    title: "Hands-on family day",
    route: "Southbank → Scienceworks → Southbank",
    stops: [
      stop({ id: "d5-depart", time: "09:30", title: "Depart for Scienceworks", kind: "drive", status: "planned", placeId: "place-scienceworks" }),
      stop({ id: "d5-science", time: "10:15", title: "Scienceworks", kind: "activity", status: "planned", placeId: "place-scienceworks", notes: "Hands-on science. Confirm exhibits and hours." }),
      stop({ id: "d5-lunch", time: "12:00", title: "Lunch", kind: "meal", status: "planned", placeId: "place-scienceworks" }),
      stop({ id: "d5-rest", time: "13:30", title: "Apartment rest", kind: "note", status: "planned", placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d5-aquarium", time: "16:00", title: "Optional SEA LIFE Melbourne Aquarium", kind: "activity", status: "optional", placeId: "place-aquarium", notes: "Tickets not booked. Skip if tired." }),
      stop({ id: "d5-dinner", time: "18:00", title: "Dinner", kind: "meal", status: "planned", placeId: "place-southbank" }),
    ],
  },
  {
    id: "day-6",
    date: "2027-06-11",
    label: "Day 6",
    title: "Flexible day and optional penguins",
    route: "Southbank → Phillip Island or the city",
    warning: "The Phillip Island outing is optional. It is a long travel day and a late return for a four-year-old. Everyone can stay in the city instead.",
    stops: [
      stop({ id: "d6-breakfast", time: "09:30", title: "Leisurely family breakfast", kind: "meal", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d6-gardens", time: "10:30", title: "Short Royal Botanic Gardens visit", kind: "activity", status: "optional", placeId: "place-gardens", notes: "Choose an accessible route." }),
      stop({ id: "d6-lunch", time: "12:00", title: "Early lunch", kind: "meal", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d6-depart", time: "13:30", title: "Depart for Phillip Island", kind: "drive", status: "optional", who: GROUP_PARENTS, placeId: "place-penguins" }),
      stop({ id: "d6-snack", time: "15:45", title: "Snack and sheltered rest", kind: "meal", status: "optional", who: GROUP_PARENTS, placeId: "place-penguins", notes: "Rest break" }),
      stop({ id: "d6-penguins", time: "17:00", title: "Suggested window for the Penguin Parade", kind: "activity", status: "optional", who: GROUP_PARENTS, placeId: "place-penguins", notes: "Arrival depends on a confirmed session. Warm layers. Plan an exit with the driver." }),
      stop({ id: "d6-return", time: "18:30", title: "Return toward Melbourne", kind: "drive", status: "optional", who: GROUP_PARENTS, placeId: "place-southbank" }),
      stop({ id: "d6-late-meal", time: "20:30", title: "Approximate return and light meal", kind: "meal", status: "optional", who: GROUP_PARENTS, placeId: "place-southbank" }),
      stop({ id: "d6-gp-rest", time: "13:30", title: "Rest at the apartment", kind: "note", status: "planned", who: GROUP_GRANDPARENTS, placeId: "place-southbank", notes: "Rest break" }),
      stop({ id: "d6-gp-cafe", time: "16:30", title: "Nearby café or short riverside walk", kind: "activity", status: "optional", who: GROUP_GRANDPARENTS, placeId: "place-southbank", notes: "Shorter walk" }),
      stop({ id: "d6-gp-dinner", time: "18:00", title: "Early dinner", kind: "meal", status: "planned", who: GROUP_GRANDPARENTS, placeId: "place-southbank" }),
    ],
  },
  {
    id: "day-7",
    date: "2027-06-12",
    label: "Day 7",
    title: "Homeward bound",
    route: "Southbank → Melbourne Airport → Singapore",
    stops: [
      stop({ id: "d7-breakfast", time: "08:00", title: "Breakfast and pack", kind: "meal", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d7-checkout", time: "09:00", title: "Check out", kind: "stay", status: "planned", placeId: "place-southbank" }),
      stop({ id: "d7-transfer", time: "09:15", title: "Airport transfer", kind: "drive", status: "planned", placeId: "place-mel-airport" }),
      stop({ id: "d7-depart", time: "13:00", title: "Illustrative flight departs Melbourne", kind: "flight", status: "planned", placeId: "place-mel-airport", notes: "Proposed window. Melbourne time." }),
      stop({ id: "d7-arrive", time: "19:00", title: "Illustrative arrival in Singapore", kind: "flight", status: "planned", placeId: "place-sin", notes: "Proposed window. Singapore time." }),
    ],
  },
]

export function peopleFromProfiles(profiles: FamilyProfile[], selectedIds: string[]) {
  return profiles
    .filter((profile) => profile.active && selectedIds.includes(profile.memberId))
    .map((profile) => ({
      id: profile.memberId,
      name: profile.displayName,
      note: "Selected traveller",
    }))
}

export const melbourneTrip: Trip = {
  id: DEMO_TRIP_ID,
  title: "Melbourne with the Tans",
  destination: "Melbourne, Victoria, Australia",
  summary: "A relaxed winter family holiday with animals, trains, hands-on experiences and time to rest. All names are fictional.",
  start: "2027-06-06",
  end: "2027-06-12",
  party: "2 adults, 2 children and 2 grandparents",
  currency: "SGD",
  links: [],
  people: peopleFromProfiles(seedProfiles, [...MEMBER_IDS]),
  places,
  days,
  stays: [
    {
      id: "melbourne-southbank-stay",
      name: "Southbank serviced apartment (shortlist)",
      placeId: "place-southbank",
      checkIn: "2027-06-06",
      checkOut: "2027-06-12",
      who: "Everyone",
      notes: "Two-bedroom or adjacent family apartments for six, subject to occupancy limits. Kitchen, laundry, lift, and nearby dining. Compare cancellation terms and step-free access. A Melbourne CBD shortlist near the free tram zone is an alternative area, not a second stay.",
      confirmation: "",
    },
  ],
  budget: [],
  flights: [
    {
      id: "flight-out",
      group: "Everyone",
      from: "Singapore (SIN)",
      to: "Melbourne (MEL)",
      departDate: "2027-06-06",
      departTime: "09:00",
      arriveDate: "2027-06-06",
      arriveTime: "18:30",
      number: "TBC",
      notes: "Fictional schedule. Departure is Singapore time, arrival is Melbourne time. Compare nonstop options, baggage, seating, and child fares. Not booked.",
    },
    {
      id: "flight-home",
      group: "Everyone",
      from: "Melbourne (MEL)",
      to: "Singapore (SIN)",
      departDate: "2027-06-12",
      departTime: "13:00",
      arriveDate: "2027-06-12",
      arriveTime: "19:00",
      number: "TBC",
      notes: "Fictional schedule. Departure is Melbourne time, arrival is Singapore time. Not booked.",
    },
  ],
  todos: [
    { id: "compare-flights", title: "Compare nonstop Singapore to Melbourne flights for six, including seat selection and baggage", done: false, category: "Flights", who: "Rachel", due: "2027-01-31" },
    { id: "book-apartment", title: "Compare and shortlist a 6-night lift-accessible apartment with kitchen, laundry, and enough beds", done: false, category: "Accommodation", who: "Daniel", due: "2027-02-15" },
    { id: "reserve-train", title: "Check Puffing Billy dates, available seats, and boarding accessibility", done: false, category: "Activities", who: "Rachel", due: "2027-03-15" },
    { id: "compare-driver", title: "Compare child-seat-equipped drivers or day tours for Belgrave and Phillip Island, including meeting points and the return plan", done: false, category: "Transport", who: "Daniel", due: "2027-04-15" },
    { id: "penguins", title: "Check the Penguin Parade session and whether a late evening is manageable; keep the city alternative", done: false, category: "Activities", who: "Rachel", due: "2027-04-30" },
    { id: "museum-zoo", title: "Check zoo, Scienceworks, and museum hours, family tickets, and accessibility", done: false, category: "Activities", who: "Daniel", due: "2027-05-15" },
    { id: "pack", title: "Prepare winter layers, a stroller plan, and wet-weather alternatives", done: false, category: "Preparation", who: "Rachel", due: "2027-06-01" },
  ],
}

export const scriptedPlanner = {
  opening: "I'm planning a relaxed 7-day Melbourne holiday during the June school holidays. Can you help us?",
  reply1: "Yes, all six of us, 6 to 12 June 2027. Those preferences are still right. Puffing Billy is a must, and the children would love to see penguins if they can manage the late evening.",
  reply2: "Melbourne CBD or Southbank is good. We'd rather use a couple of day tours or private drivers than rent a car. Around S$10,000 for all six of us including flights, and nothing is booked yet.",
  rainRequest: "It's looking like rain on our zoo day, and Chloe is getting tired. Can we do fewer outdoor activities and let my parents rest?",
  rainReply: "Let's make Tuesday easier. I'll swap the zoo outing for an indoor aquarium visit, bring lunch forward, and return to the apartment for a longer rest. Your parents can choose to skip the aquarium. To avoid visiting the aquarium twice, I'll remove Thursday's optional aquarium stop. Your accommodation, flights and Puffing Billy plan stay as they are.",
}

export function cloneTrip(trip: Trip = melbourneTrip): Trip {
  return structuredClone(trip)
}
