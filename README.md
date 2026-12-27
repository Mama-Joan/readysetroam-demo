# ReadySetRoam demo

This is a separate interactive demo of a future ReadySetRoam family travel planner. It is not the live family site at [Mama-Joan/readysetroam](https://github.com/Mama-Joan/readysetroam).

The demo follows one fictional story: the Tan family from Singapore planning a relaxed Melbourne holiday for 6 to 12 June 2027. Family profiles, the scripted planner, the example itinerary, and the share view all use that same trip. Planner replies are pre-written. The demo does not call a live model, ask for a key, make bookings, or sync across devices.

Changes stay in this browser under `readysetroam.demo.trips.v2`, `readysetroam.demo.profiles.v2`, `readysetroam.demo.planner.v2`, and `readysetroam.demo.context.v2`. **Reset demo** clears those keys and returns to the demo home.

## Routes

- `/` homepage and saved trips
- `/family` reusable family profiles, including household preferences and add or remove a member
- `/plan` scripted Melbourne planner
- `/trip/melbourne-family-demo` example or saved itinerary
- `/share/melbourne-family` read-only share view
- `/guest` the same public view
- `/how-it-works` the intended product journey

`/sample-draft`, `/people`, `/instructions`, and `/share/hokkaido-family` redirect to the matching new pages.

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
