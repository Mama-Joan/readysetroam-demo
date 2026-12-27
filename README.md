# ReadySetRoam demo

This is a separate interactive demo of a future ReadySetRoam family travel planner. It is not the live family site at [Mama-Joan/readysetroam](https://github.com/Mama-Joan/readysetroam).

The demo follows one fictional Tan household from Singapore. My trips opens with two sample holidays:

- Upcoming: Melbourne with the Tans, 6 to 12 June 2027, still in planning
- Past: A Winter Adventure in Hokkaido, 9 to 18 December 2026, completed

Family profiles, the scripted Melbourne planner, both itineraries, and both share views use the same six fictional travellers. Planner replies are pre-written. The demo does not call a live model, ask for a key, make bookings, or sync across devices.

Hokkaido is a sanitized sample. It uses fictional Tan family names only. Booking references, ticket details, private notes, and payment information from any earlier itinerary are not included. Historical expenses and completion records are illustrative.

Changes stay in this browser under `readysetroam.demo.trips.v2`, `readysetroam.demo.profiles.v2`, `readysetroam.demo.planner.v2`, `readysetroam.demo.context.v2`, `readysetroam.demo.snapshots.v2`, and `readysetroam.demo.feedback.v2`. **Reset demo** clears those keys and restores both sample trips and the six family profiles.

## Routes

- `/` How it works, the landing page
- `/trips` upcoming, ongoing, and past trips, with family planning below
- `/family` reusable family profiles, travel history, and seeded Hokkaido feedback
- `/plan` scripted Melbourne planner, including a check that past feedback still applies
- `/trip/melbourne-family-demo` upcoming Melbourne itinerary
- `/trip/hokkaido-family-demo` completed Hokkaido itinerary
- `/share/melbourne-family` read-only Melbourne share view
- `/share/hokkaido-family` read-only Hokkaido share view
- `/guest` the Melbourne public view

`/how-it-works`, `/sample-draft`, `/people`, and `/instructions` redirect to the matching pages. `/share/hokkaido-family` opens Hokkaido and does not redirect to Melbourne.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
npm test
npm run build
```

Open http://127.0.0.1:4861/

When this folder is published from `Mama-Joan/readysetroam-demo`, GitHub Pages serves it at https://mama-joan.github.io/readysetroam-demo/. Do not push this folder to `Mama-Joan/readysetroam`.
