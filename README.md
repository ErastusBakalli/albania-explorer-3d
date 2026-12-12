# Albania Explorer 3D

A Tirana city guide for sightseeing, food and nightlife. Filter by **Now** or **Tonight**, open a venue for sources and directions, and save stops to **My day**. The guide uses local Tirana time and keeps the saved list in the browser.

Use **Explore Albania in 3D** to open the interactive country map, destinations and the Theth day planner.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Build with `npm run build`.

## For businesses

Open **For businesses** from the guide or visit `/#/businesses`. The page and official charts are available in a static build. Live interest reporting uses the Vite middleware in dev and preview, and persists records in `.business-interest/` outside the public assets. Set `BUSINESS_INTEREST_DIRECTORY` in the server environment to use a different private, persistent directory.

The original Albania Tourism AI CSVs are in `src/data`. `tourism_monthly.csv` contains 129 monthly observations (January 2016–September 2026). The workbook identifies its `total_arrivals` field as foreign citizen border entries. `accommodation_monthly.csv` contains 105 monthly national observations (January 2018–September 2026) with a separate non-resident visitor column. Both lack a regional dimension, and neither includes nights. The dashboard checks those schemas on import. All 19 overlapping border months and 18 overlapping national guest months matched the checked INSTAT releases.

The normalized snapshots carry each observation's region, unit (through its metric), original publication or update date, and source URL. The [INSTAT border release](https://www.instat.gov.al/media/o5sj31vk/movement-of-citizens-october-2026.pdf) extends arrivals to October 2026. INSTAT accommodation releases supply the three regional guest series through September 2026. Eurostat supplies [national non-resident nights through September 2026](https://ec.europa.eu/eurostat/databrowser/view/tour_occ_nim/) and [regional non-resident nights through December 2025](https://ec.europa.eu/eurostat/databrowser/view/tour_occ_nin2m/). Regional nights have their own coverage and update date. Update the normalized CSV snapshots from the next corresponding releases, retaining each row's source and publication date.

Interest records store confirmed destination searches and My day additions, grouped by Tirana calendar month, destination and category. Plan counts use a random browser trip-list identifier that rotates monthly. The server publishes cells only after ten distinct browser journeys and suppresses small groups of voluntarily entered age bands. Demo data is separate from the live response and combines labelled examples with activity from the current browser.

## AI Tourist

Open **Ask AI Tourist** on the Tirana home page. Try “We are 4 friends. Paintball and Albanian food tomorrow. By taxi. Back by 21:00.” Review the trip brief, save places or build an itinerary, then try “Only 2 hours” in **Adjust with AI Tourist** from My day. The assistant reads preferences in English or Albanian. The catalog and route planner determine the suggestions and itinerary.

Catalog mode reads common requests locally when the AI endpoint is unavailable. The trip brief shows any defaults. When a venue does not have a usable route, it can still be opened or saved, with an explanation in the planner.

Copy `.env.example` to `.env.local`, set `OPENAI_API_KEY` to an OpenAI API key and restart the server. `OPENAI_MODEL` defaults to `gpt-5-mini`. Keep the key in the server environment. Vite serves the AI endpoint in `npm run dev` and `npm run preview`. A static-only deployment keeps the manual planner. To offer AI publicly, host the server endpoint with access controls and usage limits.

In **Plan my day**, describe a trip in English or Albanian, then review the inferred fields before building the itinerary. **Adjust plan** updates the relevant fields and recalculates through the same itinerary engine. Extraction sends the trip message, request mode and local date context. The optional change explanation sends only the affected constraint categories and the before-and-after stop counts.

## Optional Google visitor reviews

Enable the [Places UI Kit](https://developers.google.com/maps/documentation/javascript/places-ui-kit/get-started) in a Google Cloud project with billing and set `VITE_GOOGLE_MAPS_BROWSER_KEY` in `.env.local`. Use a dedicated browser key restricted in Google Cloud to the app's HTTP referrers and the required Google APIs. Restart Vite or rebuild a static deployment after changing the key.

The stop card loads Google's review summary on request, using the Places UI Kit component. Google controls the summary, its attribution and reporting links. The widget does not expose the number of reviews used or custom summary topics. The app does not store review text or summaries. Cards keep a [Google Maps link](https://developers.google.com/maps/documentation/urls/get-started) if the widget, key, summary or verified listing is unavailable. The Theth catalogue stores only verified Google Place IDs. To add one, confirm the listing using [Google's Place ID Finder](https://developers.google.com/maps/documentation/javascript/examples/places-placeid-finder) and add its ID and check date to the catalogue entry.

Tirana's curated galleries use licensed Wikimedia photos with a source and credit for each image. Every place has a link to its photos on Google Maps. To enable **More photos from Google Maps** inside the gallery, enable Maps JavaScript API and [Places API (New)](https://developers.google.com/maps/documentation/javascript/place-photos) in the billed project and allow them on the same referrer-restricted `VITE_GOOGLE_MAPS_BROWSER_KEY`. The album requests Google content only when opened and shows photo links and attribution. It does not store Google photos or photo URLs. If a place has no curated venue photo, its local cover is labeled illustrative.

The map requires an internet connection and a WebGL browser. The non-commercial demo uses public services without an API key or environment variables.

- The country view and sea use [EOxCloudless 2025](https://cloudless.eox.at/) Sentinel-2 imagery. The public endpoint is for non-commercial use.
- Close views use the [ASIG 20 cm aerial orthophoto](https://geoportal.asig.gov.al/sq/sherbimet) captured in 2015–2017. Grunas uses the [2026 ASIG RGB satellite mosaic](https://geoportal.asig.gov.al/geonetwork/srv/api/records/2a9e9263-c909-4067-8f60-869c6be88ed9), with collection documented between 9 May and 5 October 2026. The aerial orthophoto remains visible wherever the satellite tiles are missing. Sarandë also uses the ASIG 2007 coverage underneath.
- [OpenFreeMap](https://openfreemap.org/) supplies OpenStreetMap roads, labels and building footprints. At close zoom in the four urban destinations, buildings are extruded using the vector tiles' render heights, which may include estimates. Elevation uses [Mapterhorn](https://mapterhorn.com/attribution/).

Map credits are available on the map, and photo credits are linked in each destination card.
