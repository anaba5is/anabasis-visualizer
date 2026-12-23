# Development

The atlas is a static site. Edit the files in the repository root and use a local HTTP server to test changes to native JavaScript modules.

```sh
python3 -m http.server 8041 --bind 127.0.0.1
node --test tests/*.test.mjs  # Run in a separate terminal.
```

## Code map

| Area | Start here |
| --- | --- |
| App state and control wiring | [atlas.mjs](../atlas.mjs) |
| Projected grid, route, and rivers | [map-linework.mjs](../map-linework.mjs) |
| Story shots, set pieces, and route tracing | [story-beats.mjs](../story-beats.mjs), [story-camera.mjs](../story-camera.mjs), [story-moments.mjs](../story-moments.mjs), [route-geometry.mjs](../route-geometry.mjs), [terrain-grade.mjs](../terrain-grade.mjs), [elevation-strip.mjs](../elevation-strip.mjs), [story-mode.css](../story-mode.css), [storyboard](../storyboard.md) |
| Globe and viewport | [globe.mjs](../globe.mjs), [map-viewport.mjs](../map-viewport.mjs), [layout.css](../layout.css) |
| Map gestures and feature details | [map-targets.mjs](../map-targets.mjs), [map-pinch.mjs](../map-pinch.mjs), [map-features.mjs](../map-features.mjs) |
| Map overlays and label placement | [historical-layer.mjs](../historical-layer.mjs), [map-labels.mjs](../map-labels.mjs), [label-geometry.mjs](../label-geometry.mjs) |
| Timeline, playback, and scene reader | [timeline.mjs](../timeline.mjs), [playback.mjs](../playback.mjs), [scene-reader.mjs](../scene-reader.mjs), [journey-format.mjs](../journey-format.mjs) |
| People directory, map-linked profiles, and evidence | [people-panel.mjs](../people-panel.mjs), [figure-context.mjs](../figure-context.mjs), [expedition-figures.mjs](../expedition-figures.mjs), [people.css](../people.css) |
| Narrative and artwork | [story.mjs](../story.mjs), [scene-context.mjs](../scene-context.mjs), [scenes.mjs](../scenes.mjs) |
| Campaign administration | [campaign-administration.mjs](../campaign-administration.mjs), [administration-panel.mjs](../administration-panel.mjs) |
| World atlas, regional history, and bookmarks | [world-panel.mjs](../world-panel.mjs), [world-history.mjs](../world-history.mjs), [regional-context.mjs](../regional-context.mjs), [atlas-location.mjs](../atlas-location.mjs) |

## Story and Explore

The `data-view` attribute on `body` is `opening`, `story`, `ending`, or `explore`. In the story, each stop's entry in `story-beats.mjs` sets the camera and its tilt, the one polity that may show, up to two context labels, and the playback time. Both views share the scene card, the one-row itinerary, and the route colors in `story-mode.css`. Explore keeps every layer, and its itinerary jumps by book. Detail panels such as a profile or the route debate use the Explore map while they are open. The **Explore** and **Story** switch and Play are the controls that change the view.

## Browser checks

Checks 1, 3, 10–13, and 15 start in Explore unless they mention the story.


Verify desktop at 1024 × 768 and 1440 × 900, then use 390 × 844 and 568 × 320 for the phone layouts.

0. Open the root URL at every size and confirm that **Begin the journey** is visible. Select it, then Play through to the ending. Check the four chapter cards, the turning points at Cunaxa and Great Zab, the cry at Mount Theches, and that Escape dismisses each one. Repeat with reduced motion, where the camera jumps and the chapter title appears on the scene card.
1. Select **Explore**. Confirm that **Route**, **Globe**, and **Layers** are available. Verify that the itinerary, including Pergamum, Book VII, and the stop selector, fits on desktop. Use the arrow keys and End to navigate. On phones, expand **Stops** and use the stop selector.
2. Open a scene. Check the desktop reader with the globe and timeline still interactive. Zoom in and choose another stop. The selected pin should stay beside the panel. Check focus restoration after closing. On phones, check the modal sheet.
3. Visit Mount Theches. Check that map labels clear the sea quote and that **Passages & image credit** opens the location-study link.
4. Open **Layers → Region** and jump to East and Inner Asia. Close the region panel and check that focus returns to Layers. Open a place directly from the map or its bookmark. Use **Route** to return to the expedition view and the itinerary to select Mount Theches.
5. In the network panel, check that a fresh phone load requests the two `-compact.webp` globe textures and that desktop requests the full versions. The regional terrain loads during the opening. The first stop requests `map-geometry.mjs`. Check the console for errors.
6. Select Book IV and confirm the Carduchian Mountains open. With a book button focused, use End then Enter and confirm Book VII opens at Byzantium. On mobile, use **Stops** to reach the book buttons.
7. Open the Armenian Highlands scene and expand **Conditions on the ground**. Open a person from **In this scene** and verify that the globe shows their portrait at the labeled location. Close the profile with its **×**, labeled **Back to scene**, and confirm focus returns to their card. On a phone, expand the reader first and confirm its size is restored. Reopen the profile and use an appearance link to visit another stop.
8. Open **Layers → Research → Sources & map notes**. Close the notes and verify focus returns to Layers. Open **Mount Theches route debate** from the same section and from the Mount Theches scene. Check that the two corridors remain visible, and close the debate to remove the eastern line.
9. Open **Layers → Research → Satrapies and seats**. Choose Western Armenia and check the map focus, the qualification on the geographic anchor, and the citation to *Anabasis* 4.4. Close with Escape. Click a visible administrative map symbol and check that it opens the same record.
10. Use **Layers → Region → South Asia** if Magadha is outside the current view. Use touch input to tap its printed name, then tap about 14 CSS pixels from its symbol. Close the card and drag from the name. Confirm the globe rotates without opening another card.
11. In the campaign view, tap blank shading inside the Achaemenid Empire. Tap an exposed Taurus range or Tigris river segment and compare the result with selecting its name. Tap the empire’s name to open its polity notes.
12. On the phone layout, pinch with two fingers away from the globe’s center. Move their midpoint while spreading them, then lift them. Check that the underlying map point follows the midpoint and that lifting the fingers opens no detail. Test opening a geographic label with Enter and returning focus with Escape.
13. Zoom or rotate the map, clear **Follow the journey** in playback settings, and step to another stop. The view should stay put. On a phone, open the reader, use the **Expand scene** and **Collapse scene** icons, then use **×** to return to the map.
14. Search **People** for Cyrus. Activate the portrait marker at its center, then open **Images & object credits** and select the alternate object. Reload the profile bookmark and close it with Escape. Check that the marker, profile title, and location qualification agree.
15. Use **Layers → Region → Greece, Macedon & the Aegean**. Click Thebes on the map. Open Macedon and follow its links to Pella and Aigai. From Athens, open Xenophon and use **Back to place**, then close Athens to return focus to its map target.
16. On desktop, close the compact scene with **×** and check that focus returns to the **Scene** control. Reopen the preview through **Scene**, then confirm **Read scene** opens the full reader.
17. In the Armenian Highlands scene, open **Armenian Uplands** under **Related places**. Check the three dated notes and use the **×** labeled **Back to scene**. Verify the reader restores the stop bookmark, scroll, and focus. In **People → Wider context**, check the three context figures and open Archelaus from the Macedon history.
18. On a phone, expand **Stops** with a biography open and press Escape once. Confirm the itinerary collapses and the biography stays open. On desktop, open Sources, focus the map, and press **S**. Verify that the scene reader replaces Sources. Switch between two figures while tapping blank map space during the move, and check that the camera completes its transition.
19. On desktop, open the atlas and press **R**, **G**, **S**, **[**, and **]** before moving focus into a control. Confirm that the map, scene reader, and selected stop stay as they are. Focus the globe and check **R**, **G**, and **S**. With focus in the scene reader, press **S** to close it. Focus an itinerary stop and check **[** and **]**. Repeat with the stop slider focused and confirm that its arrow keys still work.

The local review build passed the People directory, gallery photo selection, scene-to-profile focus return, profile-to-stop navigation, Sources, world index, and route comparison checks at all four sizes in headless Chrome 158.0.8127.88. WebGL and forced Canvas 2D rendered both world and regional views at all four sizes. The renderer checks covered the terrain toggle and lazy loading. Label checks sampled the globe, zoomed route, Mount Theches quote, route comparison, and administrative register at all four sizes. The narrow-phone check verified the selected Armenian Highlands label with the new administrative layer enabled. Physical devices and assistive technology were unverified.

The touch review used Chrome 158 emulated touch input at the four sizes above. It covered Magadha’s printed name, expanded pin targets, finger jitter, dragging from a label, and the Achaemenid fill. The desktop run also sampled taps along the Taurus and Tigris away from labels, the clickable polity name, and keyboard focus return. The portrait phone run tested a moving, off-center pinch, two fingers lifting without selection, and touch cancellation. The landscape test used a fresh Chrome session because the emulator delivered click events alone when switching sizes after cancellation. A desktop Canvas fallback run verified geographic selection.

The controls and visual review used the Codex in-app browser at the four sizes above. It verified the first scene, reader stepping and focus return, Places tab order, stop and world search, stop bookmark restoration, and the map key. At 1440 × 900 and 390 × 844, projected grid paths stayed identical when changing stops with camera follow off. Finding a stop restored the Expedition layer at both sizes. The 568 × 320 check confirmed that the first search result could be opened without scrolling. The desktop checks also covered first drag, zoom, the route overview, geographic notes, and the People and research panels. Physical touch and assistive technology remain unverified for this revision.

The People and regional context review used the Codex in-app browser at all four sizes. The profile marker accepted a click at its center. Scene and place returns restored focus, bookmarks, and the expanded phone reader. The checks followed Macedon to Archelaus and back, opened Thebes from its map marker, and verified that the context layer could be hidden and shown. A desktop test opened the Epyaxa bookmark while another place was active and selected an alternate credited image. Physical touch devices and assistive technology remain unverified for this revision.

The control cleanup passed at all four sizes in the Codex in-app browser and isolated Chrome. The checks covered the compact dismiss buttons, their 44 × 44 CSS pixel targets, the Places rows, scene return and repeat keyboard navigation. Desktop checks covered map movement after a stationary tap, switching between Sources and the scene reader, and play and pause icons.

The panel redesign passed at all four sizes in the Codex in-app browser and isolated Chrome. The checks covered region jumps, focus restoration from Sources and regional details to Layers, and the scene preview closing independently of the full reader on desktop. Thessaly displayed all three cited phases with the map note, and its link to Menon returned to the place history. All 18 profile headings fit without clipping or overlap with the close control. At 568 × 320, selecting Magadha from South Asia opened the compact place card beside the itinerary and zoom controls. Physical devices and assistive technology remain unverified.

The story review used headless Chromium at all four sizes with GPU rendering. It stepped from the opening through all 15 stops, the ending, and Explore, and found no label collisions, clipped text, or console errors. Interaction checks covered dragging, wheel and pinch on the tilted map, scrubbing, the reader, profiles, regions, the research panels, touch swipes, reduced motion, and the Canvas 2D fallback. At 1440 × 900 and a device scale of 2 on an M1 Max, the median frame was 16.7 ms during the opening move and at Mount Theches. Safari, physical devices, and assistive technology remain unverified for this revision.

### Linework review

In headless Chrome 158.0.8127.88 at 1440 × 900, load `#stop=armenian-highlands`, wait for SVG rivers, and clear **Follow camera**. Use a `MutationObserver` on the map subtree with `attributeFilter: ['d']`. Count writes to `.map-grid`, `.map-river`, `.route-path`, and `.route-shadow` while stepping to the previous stop and back. The previous review build made 82 writes. This revision made zero under the same procedure. Camera movement and newly loaded rivers still update the paths. The count measures SVG attribute writes during selection at a fixed camera.

Use the [atlas audit](../audit.md) for previous measurements and reproduction notes.

## README screenshots

Capture the viewport alone, with the terrain and fonts loaded. The desktop previews use 1440 × 900 for the opening, Mount Theches, the Calpe Harbor reader, Cheirisophus’s profile, Thessaly’s place history, and the East and Inner Asia regional view. The phone preview uses 390 × 844 with Mount Theches selected on the globe. The [screenshots directory](screenshots) holds the JPEGs. The README credits the artwork visible in the previews.

## Generated assets

| Asset | Regenerate from the repository root |
| --- | --- |
| Approximate world polity geometry | `uv run scripts/build-world-polities.py` |
| Regional rivers | `uv run scripts/build-map.py` |
| Regional Natural Earth shoreline mask | `uv run scripts/build-globe-detail.py` |
| Route elevation strip | `node scripts/build-route-elevation.mjs` |
| Regional ETOPO terrain and bathymetry | `uv run scripts/build-globe-physical.py` |
| World ETOPO textures | `uv run scripts/build-globe-physical.py --world` |
| Scene cards and thumbnails | `node scripts/build-scene-previews.mjs` with `cwebp` and `dwebp` installed |

The atlas uses a custom orthographic sphere. A WebGL shader samples the relief textures, a Canvas 2D renderer handles the fallback, and SVG paths project against the same sphere. At journey scale, the regional texture uses the NOAA ETOPO 2022 30-arc-second grid for land-height colors, shaded relief, and water depth. It follows the Natural Earth 1:10m shoreline from 16°–62°E and 25°–50°N. On the full globe, ETOPO at a sampled 0.1° controls land color and water depth, and Natural Earth 1:50m supplies the shaded relief and coastlines. [NOAA ETOPO](https://www.ncei.noaa.gov/products/etopo-global-relief-model) · [Natural Earth relief](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/) · [Physical names](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-physical-labels/)

The tilted story shots aim the sphere south of the stop and lower its center, so the terrain is foreshortened but has no raised relief. A tiled renderer would be useful if the atlas grows into a city-scale reference map or needs three-dimensional passes. MapLibre GL JS supports vector tiles and globe projection, while CesiumJS supports streamed terrain geometry. Either would involve restyling the historical overlays and testing placement, focus, and mobile performance again. [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) · [CesiumJS terrain](https://cesium.com/learn/cesiumjs-learn/cesiumjs-terrain/)

## Publish

GitHub Pages deploys `main` from the repository root. After pushing, check that the Pages build serves the new commit and open the published atlas. When markup and changed styles or modules need to ship together, give those changed files a shared release query to refresh cached copies.
