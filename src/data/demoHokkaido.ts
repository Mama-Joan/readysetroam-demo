import { GROUP_GRANDPARENTS, GROUP_PARENTS, GROUP_TOGETHER, MEMBER_IDS, peopleFromProfiles, seedProfiles } from "@/data/demoMelbourne"
import type { Day, Place, Stop, Trip } from "@/lib/types"

export const HOKKAIDO_TRIP_ID = "hokkaido-family-demo"

function stop(partial: Stop): Stop {
  return partial
}

const places: Place[] = [
  { id: "hk-sin", name: "Singapore Changi Airport", lat: 1.3644, lng: 103.9915, address: "Singapore", plot: false },
  { id: "hk-cts", name: "New Chitose Airport", lat: 42.78679, lng: 141.68296, address: "Chitose, Hokkaido" },
  { id: "hk-airport-hotel", name: "Air Terminal Hotel", lat: 42.7948, lng: 141.6812, address: "New Chitose Airport" },
  { id: "hk-sapporo-station", name: "Sapporo Station", lat: 43.06866, lng: 141.35076, address: "Sapporo" },
  { id: "hk-nikko", name: "JR Tower Hotel Nikko Sapporo", lat: 43.06822, lng: 141.35238, address: "Sapporo Station" },
  { id: "hk-kiroro", name: "Club Med Kiroro Grand", lat: 43.06741, lng: 140.98903, address: "Akaigawa, Kiroro" },
  { id: "hk-biei", name: "Biei", lat: 43.5883, lng: 142.4671, address: "Biei, Hokkaido" },
  { id: "hk-hakodate-station", name: "Hakodate Station", lat: 41.7737, lng: 140.7264, address: "Hakodate" },
  { id: "hk-hakodate-hotel", name: "Premier Hotel CABIN PRESIDENT Hakodate", lat: 41.77271, lng: 140.72666, address: "Hakodate Station" },
  { id: "hk-morning-market", name: "Hakodate Morning Market", lat: 41.7733, lng: 140.7261, address: "Hakodate" },
  { id: "hk-goryokaku", name: "Goryokaku Tower", lat: 41.7969, lng: 140.7569, address: "Hakodate" },
  { id: "hk-red-brick", name: "Kanemori Red Brick Warehouses", lat: 41.7674, lng: 140.7156, address: "Hakodate" },
  { id: "hk-ropeway", name: "Mount Hakodate Ropeway", lat: 41.7594, lng: 140.7045, address: "Hakodate" },
  { id: "hk-tokyu", name: "Tokyu Stay Sapporo", lat: 43.0645, lng: 141.3532, address: "Sapporo" },
  { id: "hk-lagent", name: "La Gent Stay Sapporo Odori", lat: 43.05775, lng: 141.35067, address: "Sapporo" },
  { id: "hk-shiroi", name: "Shiroi Koibito Park", lat: 43.08869, lng: 141.27168, address: "Sapporo" },
  { id: "hk-beer", name: "Sapporo Beer Garden", lat: 43.07084, lng: 141.36841, address: "Sapporo" },
  { id: "hk-canal", name: "Otaru Canal", lat: 43.20202, lng: 141.0006, address: "Otaru" },
  { id: "hk-tanuki", name: "Tanukikoji Shopping Arcade", lat: 43.05698, lng: 141.35058, address: "Sapporo" },
  { id: "hk-nobori", name: "Noboribetsu Hell Valley", lat: 42.4975, lng: 141.14645, address: "Noboribetsu" },
  { id: "hk-toya", name: "Lake Toya", lat: 42.56359, lng: 140.81779, address: "Toyako" },
  { id: "hk-odori", name: "Odori Park", lat: 43.0599, lng: 141.34751, address: "Sapporo" },
  { id: "hk-nijo", name: "Nijo Market", lat: 43.05825, lng: 141.35846, address: "Sapporo" },
  { id: "hk-nrt", name: "Narita Airport", lat: 35.77587, lng: 140.39331, address: "Narita", plot: false },
]

const days: Day[] = [
  {
    id: "hk-d9",
    date: "2026-12-09",
    label: "Day 1",
    title: "Grandparents depart overnight",
    route: "Singapore → New Chitose",
    stops: [
      stop({ id: "hk-d9-flight", time: "22:55", title: "Illustrative overnight flight to New Chitose", kind: "flight", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-sin", notes: "Illustrative sample time. No flight number or booking reference." }),
    ],
  },
  {
    id: "hk-d10",
    date: "2026-12-10",
    label: "Day 2",
    title: "Arrival in New Chitose and Sapporo",
    route: "New Chitose → Sapporo",
    stops: [
      stop({ id: "hk-d10-gp-arrive", time: "06:38", title: "Grandparents arrive at New Chitose", kind: "flight", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-cts" }),
      stop({ id: "hk-d10-gp-car", time: "06:48", title: "Private transfer to Sapporo", kind: "drive", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-nikko", notes: "Illustrative private transfer. No driver or booking details." }),
      stop({ id: "hk-d10-gp-hotel", time: "15:00", title: "Check in at the Sapporo station hotel", kind: "stay", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-nikko" }),
      stop({ id: "hk-d10-pk-nrt", time: "14:30", title: "Parents and kids arrive in Tokyo", kind: "flight", status: "planned", who: GROUP_PARENTS, placeId: "hk-nrt", notes: "Illustrative connection. No passenger list." }),
      stop({ id: "hk-d10-pk-cts", time: "19:40", title: "Parents and kids arrive at New Chitose", kind: "flight", status: "planned", who: GROUP_PARENTS, placeId: "hk-cts" }),
      stop({ id: "hk-d10-pk-hotel", time: "21:00", title: "Airport hotel overnight", kind: "stay", status: "planned", who: GROUP_PARENTS, placeId: "hk-airport-hotel" }),
    ],
  },
  {
    id: "hk-d11",
    date: "2026-12-11",
    label: "Day 3",
    title: "Kiroro arrival and grandparents' Biei day tour",
    route: "Sapporo → Club Med Kiroro / Biei",
    stops: [
      stop({ id: "hk-d11-car", time: "09:30", title: "Private car to Club Med Kiroro", kind: "drive", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d11-checkin", time: "11:30", title: "Club Med Kiroro check-in and ski fitting", kind: "stay", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d11-club", time: "15:00", title: "Snow play and resort time", kind: "activity", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro", notes: "Hands-on snow activities with rest breaks." }),
      stop({ id: "hk-d11-meet", time: "10:40", title: "Meet at Sapporo Station", kind: "note", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-sapporo-station" }),
      stop({ id: "hk-d11-biei", time: "10:50", title: "Biei day tour", kind: "activity", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-biei", notes: "Separate grandparents outing, about 10 hours, with seated stops." }),
      stop({ id: "hk-d11-nikko", time: "20:30", title: "Return to the Sapporo station hotel", kind: "stay", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-nikko" }),
    ],
  },
  {
    id: "hk-d12",
    date: "2026-12-12",
    label: "Day 4",
    title: "Kiroro skiing and grandparents to Hakodate",
    route: "Kiroro / Sapporo → Hakodate",
    stops: [
      stop({ id: "hk-d12-ski", time: "09:30", title: "Ski at Kiroro", kind: "activity", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d12-class", time: "13:30", title: "Ski class", kind: "activity", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d12-train", time: "10:56", title: "Limited express to Hakodate", kind: "drive", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-hakodate-station", notes: "Illustrative rail journey. No seat or coach details." }),
      stop({ id: "hk-d12-hotel", time: "16:00", title: "Hakodate hotel check-in", kind: "stay", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-hakodate-hotel" }),
    ],
  },
  {
    id: "hk-d13",
    date: "2026-12-13",
    label: "Day 5",
    title: "Kiroro skiing and Hakodate sightseeing",
    route: "Kiroro / Hakodate",
    stops: [
      stop({ id: "hk-d13-ski", time: "09:30", title: "Ski classes at Kiroro", kind: "activity", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d13-rest", time: "13:00", title: "Rest break at the resort", kind: "note", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro", notes: "Rest break" }),
      stop({ id: "hk-d13-market", time: "08:00", title: "Breakfast at the Morning Market", kind: "meal", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-morning-market" }),
      stop({ id: "hk-d13-goryo", time: "09:30", title: "Goryokaku Tower and park", kind: "activity", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-goryokaku" }),
      stop({ id: "hk-d13-lunch", time: "12:00", title: "Lunch near Goryokaku", kind: "meal", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-goryokaku" }),
      stop({ id: "hk-d13-brick", time: "13:00", title: "Kanemori Red Brick Warehouses", kind: "activity", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-red-brick" }),
      stop({ id: "hk-d13-hotel-rest", time: "15:00", title: "Return to the hotel and rest", kind: "note", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-hakodate-hotel", notes: "Rest break" }),
      stop({ id: "hk-d13-rope", time: "16:15", title: "Mount Hakodate Ropeway", kind: "activity", status: "optional", who: GROUP_GRANDPARENTS, placeId: "hk-ropeway", notes: "Optional if weather and operations allow." }),
      stop({ id: "hk-d13-dinner", time: "17:45", title: "Waterfront dinner", kind: "meal", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-red-brick" }),
    ],
  },
  {
    id: "hk-d14",
    date: "2026-12-14",
    label: "Day 6",
    title: "Family reunion in Sapporo",
    route: "Kiroro / Hakodate → Sapporo",
    stops: [
      stop({ id: "hk-d14-out", time: "10:00", title: "Club Med checkout", kind: "stay", status: "planned", who: GROUP_PARENTS, placeId: "hk-kiroro" }),
      stop({ id: "hk-d14-car", time: "11:30", title: "Private car to Sapporo", kind: "drive", status: "planned", who: GROUP_PARENTS, placeId: "hk-tokyu" }),
      stop({ id: "hk-d14-train", time: "10:05", title: "Limited express back to Sapporo", kind: "drive", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-sapporo-station" }),
      stop({ id: "hk-d14-shops", time: "16:00", title: "Tanukikoji arcade", kind: "shopping", status: "planned", who: GROUP_TOGETHER, placeId: "hk-tanuki" }),
      stop({ id: "hk-d14-dinner", time: "18:30", title: "Dinner together or the Odori market", kind: "meal", status: "optional", who: GROUP_TOGETHER, placeId: "hk-odori" }),
    ],
  },
  {
    id: "hk-d15",
    date: "2026-12-15",
    label: "Day 7",
    title: "Otaru day trip",
    route: "Sapporo → Otaru → Sapporo",
    stops: [
      stop({ id: "hk-d15-driver", time: "09:30", title: "Private driver pickup in Sapporo", kind: "drive", status: "planned", who: GROUP_TOGETHER, placeId: "hk-lagent" }),
      stop({ id: "hk-d15-shiroi", time: "10:00", title: "Shiroi Koibito Park", kind: "activity", status: "planned", who: GROUP_TOGETHER, placeId: "hk-shiroi" }),
      stop({ id: "hk-d15-lunch", time: "13:00", title: "Lunch at Sapporo Beer Garden", kind: "meal", status: "planned", who: GROUP_TOGETHER, placeId: "hk-beer" }),
      stop({ id: "hk-d15-otaru", time: "15:15", title: "Otaru canal, music boxes, and shops", kind: "activity", status: "planned", who: GROUP_TOGETHER, placeId: "hk-canal" }),
      stop({ id: "hk-d15-back", time: "18:30", title: "Return to Sapporo", kind: "drive", status: "planned", who: GROUP_TOGETHER, placeId: "hk-lagent" }),
    ],
  },
  {
    id: "hk-d16",
    date: "2026-12-16",
    label: "Day 8",
    title: "Noboribetsu day trip",
    route: "Sapporo → Noboribetsu → Lake Toya → Sapporo",
    stops: [
      stop({ id: "hk-d16-driver", time: "09:00", title: "Private driver to Noboribetsu", kind: "drive", status: "planned", who: GROUP_TOGETHER, placeId: "hk-nobori" }),
      stop({ id: "hk-d16-hell", time: "10:00", title: "Noboribetsu Hell Valley", kind: "activity", status: "planned", who: GROUP_TOGETHER, placeId: "hk-nobori" }),
      stop({ id: "hk-d16-town", time: "11:00", title: "Noboribetsu onsen town", kind: "activity", status: "optional", who: GROUP_TOGETHER, placeId: "hk-nobori" }),
      stop({ id: "hk-d16-toya", time: "12:45", title: "Lunch and a short lakeside walk at Lake Toya", kind: "meal", status: "planned", who: GROUP_TOGETHER, placeId: "hk-toya" }),
      stop({ id: "hk-d16-back", time: "16:30", title: "Return to Sapporo", kind: "drive", status: "planned", who: GROUP_TOGETHER, placeId: "hk-lagent" }),
      stop({ id: "hk-d16-odori", time: "17:30", title: "Odori illuminations", kind: "activity", status: "optional", who: GROUP_TOGETHER, placeId: "hk-odori" }),
    ],
  },
  {
    id: "hk-d17",
    date: "2026-12-17",
    label: "Day 9",
    title: "Sapporo city exploration",
    route: "Sapporo → New Chitose",
    stops: [
      stop({ id: "hk-d17-nijo", time: "09:30", title: "Nijo Market", kind: "activity", status: "planned", who: GROUP_TOGETHER, placeId: "hk-nijo" }),
      stop({ id: "hk-d17-free", time: "13:00", title: "Free time and underground shopping", kind: "shopping", status: "planned", who: GROUP_TOGETHER, placeId: "hk-sapporo-station" }),
      stop({ id: "hk-d17-transfer", time: "15:00", title: "Transfer to the airport hotel", kind: "drive", status: "planned", who: GROUP_TOGETHER, placeId: "hk-airport-hotel" }),
    ],
  },
  {
    id: "hk-d18",
    date: "2026-12-18",
    label: "Day 10",
    title: "Return to Singapore",
    route: "New Chitose → Singapore",
    stops: [
      stop({ id: "hk-d18-out", time: "08:00", title: "Check out of the airport hotel", kind: "stay", status: "planned", who: GROUP_TOGETHER, placeId: "hk-airport-hotel" }),
      stop({ id: "hk-d18-gp", time: "09:30", title: "Grandparents depart New Chitose", kind: "flight", status: "planned", who: GROUP_GRANDPARENTS, placeId: "hk-cts", notes: "Illustrative sample time. No flight number." }),
      stop({ id: "hk-d18-pk", time: "13:40", title: "Parents and kids depart via Tokyo", kind: "flight", status: "planned", who: GROUP_PARENTS, placeId: "hk-cts", notes: "Illustrative connection home. No flight number." }),
    ],
  },
]

export const hokkaidoFeedback = [
  "Separate group activities gave the grandparents more flexibility.",
  "The children enjoyed snow activities and hands-on experiences.",
  "Long outings were easier with scheduled rest breaks.",
  "The family preferred private transfers when coordinating multiple generations.",
] as const

export const hokkaidoTrip: Trip = {
  id: HOKKAIDO_TRIP_ID,
  title: "A Winter Adventure in Hokkaido",
  destination: "Hokkaido, Japan",
  summary: "A completed winter multigenerational sample holiday with skiing, sightseeing, and separate activities for grandparents and younger family members. All names and records are fictional.",
  start: "2026-12-09",
  end: "2026-12-18",
  party: "2 adults, 2 children and 2 grandparents",
  currency: "JPY",
  links: [],
  people: peopleFromProfiles(seedProfiles, [...MEMBER_IDS]),
  places,
  days,
  stays: [
    { id: "hk-stay-gp-sapporo", name: "Sapporo station hotel", placeId: "hk-nikko", checkIn: "2026-12-10", checkOut: "2026-12-12", who: GROUP_GRANDPARENTS, notes: "Illustrative completed stay. Not a real booking.", confirmation: "" },
    { id: "hk-stay-pk-airport-1", name: "Air Terminal Hotel", placeId: "hk-airport-hotel", checkIn: "2026-12-10", checkOut: "2026-12-11", who: GROUP_PARENTS, notes: "Illustrative completed stay. Not a real booking.", confirmation: "" },
    { id: "hk-stay-kiroro", name: "Club Med Kiroro Grand", placeId: "hk-kiroro", checkIn: "2026-12-11", checkOut: "2026-12-14", who: GROUP_PARENTS, notes: "Illustrative ski stay. Not a real booking.", confirmation: "" },
    { id: "hk-stay-hakodate", name: "Hakodate station hotel", placeId: "hk-hakodate-hotel", checkIn: "2026-12-12", checkOut: "2026-12-14", who: GROUP_GRANDPARENTS, notes: "Illustrative completed stay. Not a real booking.", confirmation: "" },
    { id: "hk-stay-tokyu", name: "Tokyu Stay Sapporo", placeId: "hk-tokyu", checkIn: "2026-12-14", checkOut: "2026-12-15", who: "Everyone", notes: "Illustrative reunion night. Not a real booking.", confirmation: "" },
    { id: "hk-stay-lagent", name: "La Gent Stay Sapporo Odori", placeId: "hk-lagent", checkIn: "2026-12-15", checkOut: "2026-12-17", who: "Everyone", notes: "Illustrative completed stay. Not a real booking.", confirmation: "" },
    { id: "hk-stay-airport-2", name: "Air Terminal Hotel", placeId: "hk-airport-hotel", checkIn: "2026-12-17", checkOut: "2026-12-18", who: "Everyone", notes: "Illustrative final night. Not a real booking.", confirmation: "" },
  ],
  flights: [
    { id: "hk-fl-gp-out", group: GROUP_GRANDPARENTS, from: "Singapore (SIN)", to: "New Chitose (CTS)", departDate: "2026-12-09", departTime: "22:55", arriveDate: "2026-12-10", arriveTime: "06:38", number: "TBC", notes: "Illustrative sample schedule. Not a real booking." },
    { id: "hk-fl-pk-out", group: GROUP_PARENTS, from: "Singapore (SIN)", to: "New Chitose (CTS)", departDate: "2026-12-10", departTime: "06:35", arriveDate: "2026-12-10", arriveTime: "19:40", number: "TBC", notes: "Illustrative connection via Tokyo. Not a real booking." },
    { id: "hk-fl-gp-home", group: GROUP_GRANDPARENTS, from: "New Chitose (CTS)", to: "Singapore (SIN)", departDate: "2026-12-18", departTime: "09:30", arriveDate: "2026-12-18", arriveTime: "16:55", number: "TBC", notes: "Illustrative sample schedule. Not a real booking." },
    { id: "hk-fl-pk-home", group: GROUP_PARENTS, from: "New Chitose (CTS)", to: "Singapore (SIN)", departDate: "2026-12-18", departTime: "13:40", arriveDate: "2026-12-19", arriveTime: "00:45", number: "TBC", notes: "Illustrative connection via Tokyo. Not a real booking." },
  ],
  budget: [
    { id: "hk-exp-flights", category: "Flights", label: "Illustrative sample flights for six", amount: 420000, currency: "JPY" },
    { id: "hk-exp-stays", category: "Stays", label: "Illustrative sample stays", amount: 380000, currency: "JPY" },
    { id: "hk-exp-ski", category: "Activities", label: "Illustrative ski and sightseeing sample", amount: 160000, currency: "JPY" },
    { id: "hk-exp-transfers", category: "Transport", label: "Illustrative private transfers", amount: 90000, currency: "JPY" },
  ],
  todos: [
    { id: "hk-todo-ski", title: "Confirm ski fitting time", done: true, category: "Activities", who: "Rachel", due: "2026-12-01" },
    { id: "hk-todo-transfer", title: "Confirm private transfer meeting points", done: true, category: "Transport", who: "Daniel", due: "2026-12-01" },
    { id: "hk-todo-layers", title: "Pack winter layers and heat packs", done: true, category: "Preparation", who: "Rachel", due: "2026-12-07" },
  ],
}

export function cloneHokkaidoTrip() {
  return structuredClone(hokkaidoTrip)
}
