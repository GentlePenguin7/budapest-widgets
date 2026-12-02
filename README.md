# Budapest & Bad Decisions · v3

A small offline-friendly trip app for two friends in Budapest (10–13 Dec 2026). Plain HTML, CSS and JavaScript modules: no build step, no accounts, no API keys.

## What's in it

- **Today**: countdown or "Day 2 of 4", the trip days drawn as tram stops with the forecast, daylight left, rain warning with indoor ideas, home base with "Take me home", and today's plan.
- **Explore**: 97 places on a map and in a list, with category filters, search, ♥ saved, done/to-do, nearest first, **Open now / Open late** (from OpenStreetMap hours) and **r/budapest picks**. Places from the r/budapest guide carry a local-tip box.
- **Szisi's seal of approval**: 14 places recommended by Szisi, our local friend. They sort first in Explore, carry her comment on the card, get a gold-ringed ★ pin on the map, a seal in the place sheet, a ★ filter, a Surprise-me option, quotes in the daily tip and an achievement.
- **Plan**: one day per trip date with a numbered map, reorderable stops, notes and a "Walk it" Google Maps route.
- **Kit**: Surprise me (by mood, skips closed places, optionally within walking distance), drinks tally per person, survival-Hungarian phrasebook with 🔊, **Good to know** (money, transport, food, etiquette, safety, December specifics and an Avoid list from the r/budapest guide), forint ⇄ euro converter, 50/50 expense split.
- **⇄ Sync**: send your plan, marks, expenses and drinks to your friend as a link. It merges on their phone. No server involved.
- **Personality**: tram splash screen (once per session), a hand-drawn skyline on Today that follows Budapest's time of day and live weather (dawn/day/dusk/night, snow, rain), Hungarian greeting, a tram riding to today's stop, a ticket-style home card, daily local wisdom, heart/sparkle bursts, floating +1s, confetti and a badge for achievements. Everything respects the phone's reduce-motion setting.
- **Trip**: stats, 14 achievements (unlocked by marking places done, logging drinks, or by hand) and a journal page per day.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
# add ?today=2026-12-11 to preview what the app looks like mid-trip
# add &now=2026-12-11T23:30 to test opening hours and the skyline at a given Budapest time
```

## Files

```
index.html             page skeleton
css/app.css            all styles (light + dark)
js/places.js           PUBLIC venue data + categories (edit this to add/change places)
js/store.js            local data, validation, import/export, achievements
js/app.js              rendering and interactions
js/map.js              Leaflet wrapper
js/util.js             helpers
js/hours.js            OpenStreetMap opening_hours parser (Budapest time)
js/weather.js          Open-Meteo forecast + local sunrise/sunset maths
js/share.js            pack/unpack sync links (compressed, after the #)
js/phrases.js          phrasebook content
js/skyline.js          the Today skyline illustration (SVG)
js/fx.js               bursts, confetti, count-up, celebration
js/guide.js            Good to know + Avoid list (from the r/budapest guide)
sw.js                  offline cache (bump VERSION on every deploy)
vendor/leaflet/        Leaflet 1.9.4, self-hosted (BSD-2)
icons/                 app icons
```

## Privacy

This repo is public, so it holds **public venue data only**. Trip dates, the apartment, notes, plans, expenses and journal live in each phone's browser storage (`bbd-v3`) and never leave it.

- Enter the trip in ⚙ Settings, or import a private trip-details file (`{"type":"budapest-trip-details","trip":{…}}`).
- Export a backup before switching phones. Import replaces everything; a trip-details file only fills in the trip.
- Never commit backups or trip files. `.gitignore` blocks `*.json` for that reason.
- Each phone keeps its own data. **⇄ Sync** packs data into a link after `#share=`; that part of a URL is never sent to a server, but anyone holding the link can read it, so send it in a private chat. Journals are never included. Merging only adds (saved/done, stops, expenses, drinks); deletions of expenses and drinks travel with the link.
- iPhone: a home-screen app has separate storage from Safari, and links open in Safari. Inside the home-screen app use ⇄ Sync → "Paste their link".
- Weather calls Open-Meteo with Budapest's city-centre coordinates only.

## Offline

After one online visit the app itself works offline. Map tiles you've already looked at are cached (up to 600); new areas need internet. Location distances are straight-line estimates, not walking routes.

## Data notes

56 places and the local tips come from r/budapest's "The unnecessarily long guide to Budapest" (read 29 Nov 2026); opinions are the guide's. Opening hours come from OpenStreetMap (fetched 29 Nov 2026) for 73 places and can be out of date; the Basilica, Párisi Udvar and Vajdahunyad entries were dropped because OSM matched the wrong building. Coordinates were checked against OpenStreetMap on 29 Nov 2026. Pins marked approximate are street- or square-level. InVitro and Paprika Market have no pin yet (Google Maps search still works). Community picks link to their Reddit threads. Prices and opening hours aren't live.

Map data © OpenStreetMap contributors (tile usage policy: https://operations.osmfoundation.org/policies/tiles/).
