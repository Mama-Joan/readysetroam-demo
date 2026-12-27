# readysetroam demo

This folder is a separate demo copy of [Mama-Joan/readysetroam](https://github.com/Mama-Joan/readysetroam) at commit `6a93bba96d4708d677a9a40f47b8977e071c4ee2`. It is not the live family site.

The demo keeps the same three trips, map, stays, flights, money, people, and to-dos. Changes stay in this browser under `readysetroam.demo.trips.v1` and `readysetroam.demo.profiles.v1`. **Reset demo** clears only those keys.

Sign-in, the live Supabase project, real share links, and trip download are left out. The Instructions tab is a guided demo: it shows the ChatGPT steps and lets a visitor preview and add a sample itinerary. It does not call ChatGPT. The Sample itinerary draft page is a separate walkthrough: enter a destination, dates, and travellers, review a labelled sample plan, edit or discard it, and save it into this demo. It does not call a model and does not ask for a key. The sample guest view is local and view only. The shareable itinerary at `/share/hokkaido-family` is a view-only Hokkaido family plan. Booking references and QR codes are left out.

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:4861/

When this folder is pushed to `Mama-Joan/readysetroam-demo`, GitHub Pages can publish it at https://mama-joan.github.io/readysetroam-demo/. Do not push this folder to `Mama-Joan/readysetroam`. The live family site stays at https://mama-joan.github.io/readysetroam/.
