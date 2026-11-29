# Budapest & Bad Decisions — Notion widgets

Static HTML, no backend, no API keys, no analytics. Only public venue names, categories, approximate coordinates and search links. Private trip notes remain in Notion.

## Preview
Open index.html in a browser (internet required for Leaflet and OpenStreetMap). The other four HTML files display standalone widgets. GPS may require HTTPS and direct browser access.

## Publish (personal GitHub account)
1. Create a new public repository, e.g. `budapest-widgets`. Do not use a corporate organization or repository.
2. Upload the five HTML files at the repository root. README.md is optional. No build needed.
3. Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save.
4. After Pages reports the actual URL, open it and test it. Example (replace YOUR-USERNAME):
   - https://YOUR-USERNAME.github.io/budapest-widgets/
   - https://YOUR-USERNAME.github.io/budapest-widgets/map.html
   - https://YOUR-USERNAME.github.io/budapest-widgets/surprise.html
   - https://YOUR-USERNAME.github.io/budapest-widgets/money.html
   - https://YOUR-USERNAME.github.io/budapest-widgets/achievements.html
5. In Notion type /embed, paste the published HTTPS URL, choose Embed link. Resize the frame. If Notion does not render it, add a bookmark/link and open directly in the browser.

Suggested embed heights: map 850 px; surprise 420 px; money 500 px; achievements 650 px. Adjust for mobile.

## Limits
- No live sync to Notion; edit the `places` array in the HTML source to update it (all five files currently contain the same data). Do not publish private notes, bookings, identities or trip dates.
- Parasztkonyha uses Október 6. utca 3; For Sale Pub uses Vámház körút 2. Both have multiple branches. Coordinates are approximate. Source links are stored with each record in the code; confirm venue before navigating.
- Exchange rate is manual, initial 400 HUF/EUR is illustrative. Achievements and rate are local browser data; storage inside an iframe may be blocked or partitioned. No sync or accounts.
- GPS depends on browser permission and Notion iframe restrictions; direct link is the fallback. GPS coordinates are not sent by this code to a backend; map tile requests may reveal the displayed area to the tile provider.
- Map uses public OSM tiles, best effort, no offline prefetch. Attribution is shown. Leaflet loads from unpkg; both need internet.
- GitHub Pages content is public even if the Notion page is private. noindex is not access control. Remove Pages and repository when finished; deletion cannot guarantee immediate removal of all third-party copies.

Docs:
https://www.notion.com/help/embed-and-connect-other-apps
https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
https://operations.osmfoundation.org/policies/tiles/
https://leafletjs.com/
