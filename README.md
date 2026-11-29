# Budapest & Bad Decisions / v2

## Deploy
Upload the contents of this folder (not the folder or ZIP itself) to the root of the existing personal GitHub Pages repository. Replace index.html and keep the same Pages main / root settings. The four old widget HTML pages may remain; the new application does not need them. Do not upload private JSON backups or personal notes. No build or API key is required.

## Use
Open the existing index.html URL. On iPhone use Safari > Share > Add to Home Screen. Android Chrome: menu > Install app / Add to Home screen. Settings includes a backup export/import and local reset. Each phone has its own local state; import replaces rather than merges. Existing v1 achievements and exchange rate are migrated if stored on the same origin. The guide starts with the 16 public places from v1, with approximate coordinates and generic descriptions. Added places are local, with optional coordinates; pins can be chosen on the map. Prices/hours are not live. Planner has three undated days initially; add days as needed. Expenses use an equal split and manual exchange rate, not a payment service.

## Offline and privacy
After a successful HTTPS online visit and service worker installation, the app shell and place list can work offline. Map tiles and Leaflet CDN are not cached by this service worker; map and directions need internet. GPS requires browser permission and reports straight-line distance, not walking routes. The public repo contains public venue data only. Notes, itinerary, expenses, journal and locally added places remain in browser storage unless exported. No server-side sync or accounts. Do not use the public repo for private trip details. Local data can be lost if the browser clears site data; export a private backup. Removing the site/repo will not erase browser storage, backups or clones; use Settings > Erase local trip data on both phones first.

Map attribution: OpenStreetMap contributors (https://www.openstreetmap.org/copyright). Leaflet 1.9.4 via unpkg. Public map tiles follow https://operations.osmfoundation.org/policies/tiles/; no bulk downloading. Venue coordinate sources are retained from v1 in places.js; not independently reverified for v2.
