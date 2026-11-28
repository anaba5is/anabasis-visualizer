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
| Globe and viewport | [globe.mjs](../globe.mjs), [map-viewport.mjs](../map-viewport.mjs), [layout.css](../layout.css) |
| Map gestures and feature details | [map-targets.mjs](../map-targets.mjs), [map-pinch.mjs](../map-pinch.mjs), [map-features.mjs](../map-features.mjs) |
| Map overlays and label placement | [historical-layer.mjs](../historical-layer.mjs), [map-labels.mjs](../map-labels.mjs), [label-geometry.mjs](../label-geometry.mjs) |
| Timeline, playback, and scene reader | [timeline.mjs](../timeline.mjs), [playback.mjs](../playback.mjs), [scene-reader.mjs](../scene-reader.mjs), [journey-format.mjs](../journey-format.mjs) |
| People gallery and object credits | [people-panel.mjs](../people-panel.mjs), [expedition-figures.mjs](../expedition-figures.mjs), [people.css](../people.css) |
| Narrative and artwork | [story.mjs](../story.mjs), [scene-context.mjs](../scene-context.mjs), [scenes.mjs](../scenes.mjs) |
| Campaign administration | [campaign-administration.mjs](../campaign-administration.mjs), [administration-panel.mjs](../administration-panel.mjs) |
| World atlas and bookmarks | [world-panel.mjs](../world-panel.mjs), [world-history.mjs](../world-history.mjs), [atlas-location.mjs](../atlas-location.mjs) |

## Browser checks

Verify desktop at 1024 × 768 and 1440 × 900, then use 390 × 844 and 568 × 320 for the phone layouts.

1. Open the root URL. Confirm that **Route**, **Globe**, and **Layers** are available alongside the introduction. Select **Read the expedition** and check that the Sardis reader opens on the first action. Close it and check that focus returns to the visible scene preview. Verify that the itinerary, including Pergamum, Book VII, and the stop selector, fits on desktop. Use the arrow keys and End to navigate. On phones, expand **Stops** and use the stop selector.
2. Open a scene. Check the desktop reader with the globe and timeline still interactive. Zoom in and choose another stop. The selected pin should stay beside the panel. Check focus restoration after closing. On phones, check the modal sheet.
3. Visit Mount Theches. Check that map labels clear the sea quote and that **Passages & image credit** opens the location-study link.
4. Open **Places** and jump to East and Inner Asia. Search for **Monte Alban** and select the result. Reload its bookmark, check the world detail card and marker, and use **Return to route**. Search for **Mount Theches** and open the expedition result. Then find Magadha and use Escape to verify the prior stop bookmark and focus on **Places** are restored.
5. In the network panel, check that a fresh phone load requests `globe-physical-world-compact.webp` and the route view requests `globe-physical-etopo.webp` and `map-geometry.mjs`. Check the console for errors.
6. Select Book IV and confirm the Carduchian Mountains open. With a book button focused, use End then Enter and confirm Book VII opens at Byzantium. On mobile, use **Stops** to reach the book buttons.
7. Open the Armenian Highlands scene and expand **Conditions on the ground**. Open a person from **In this scene** and close the gallery to return to their card. Reopen the gallery and use an appearance link to visit another stop. On a phone, expand the scene and check that all header buttons fit.
8. Open **Places → Sources & research → Sources & map notes**. Close the notes and verify focus returns to Places. Open **Book IV route debate** from the same menu and from the Mount Theches scene. Check that the two corridors remain visible, and close the debate to remove the eastern line.
9. Open **Places → Sources & research → Satrapies and seats**. Choose Western Armenia and check the map focus, the qualification on the geographic anchor, and the citation to *Anabasis* 4.4. Close with Escape. Click a visible administrative map symbol and check that it opens the same record.
10. Use **Places → Jump to a region → South Asia** if Magadha is outside the current view. Use touch input to tap its printed name, then tap about 14 CSS pixels from its symbol. Close the card and drag from the name. Confirm the globe rotates without opening another card.
11. In the campaign view, tap blank shading inside the Achaemenid Empire. Tap an exposed Taurus range or Tigris river segment and compare the result with selecting its name. Tap the empire’s name to open its polity notes.
12. On the phone layout, pinch with two fingers away from the globe’s center. Move their midpoint while spreading them, then lift them. Check that the underlying map point follows the midpoint and that lifting the fingers opens no detail. Test opening a geographic label with Enter and returning focus with Escape.
13. Zoom or rotate the map, clear **Follow the journey** in playback settings, and step to another stop. The view should stay put. Turn off **Expedition** and locate a stop through **Places**. The atlas should reveal the route and center on the selected stop. On a phone, open the reader, try **Expand** and **Collapse**, and use **Close** to return to the map.

The local review build passed the People directory, gallery photo selection, scene-to-profile focus return, profile-to-stop navigation, Sources, world index, and route comparison checks at all four sizes in headless Chrome 158.0.8127.88. WebGL and forced Canvas 2D rendered both world and regional views at all four sizes. The renderer checks covered the terrain toggle and lazy loading. Label checks sampled the globe, zoomed route, Mount Theches quote, route comparison, and administrative register at all four sizes. The narrow-phone check verified the selected Armenian Highlands label with the new administrative layer enabled. Physical devices and assistive technology were unverified.

The touch review used Chrome 158 emulated touch input at the four sizes above. It covered Magadha’s printed name, expanded pin targets, finger jitter, dragging from a label, and the Achaemenid fill. The desktop run also sampled taps along the Taurus and Tigris away from labels, the clickable polity name, and keyboard focus return. The portrait phone run tested a moving, off-center pinch, two fingers lifting without selection, and touch cancellation. The landscape test used a fresh Chrome session because the emulator delivered click events alone when switching sizes after cancellation. A desktop Canvas fallback run verified geographic selection.

The controls and visual review used the Codex in-app browser at the four sizes above. It verified the first scene, reader stepping and focus return, Places tab order, stop and world search, stop bookmark restoration, and the map key. At 1440 × 900 and 390 × 844, projected grid paths stayed identical when changing stops with camera follow off. Finding a stop restored the Expedition layer at both sizes. The 568 × 320 check confirmed that the first search result could be opened without scrolling. The desktop checks also covered first drag, zoom, the route overview, geographic notes, and the People and research panels. Physical touch and assistive technology remain unverified for this revision.

### Linework review

In headless Chrome 158.0.8127.88 at 1440 × 900, load `#stop=armenian-highlands`, wait for SVG rivers, and clear **Follow camera**. Use a `MutationObserver` on the map subtree with `attributeFilter: ['d']`. Count writes to `.map-grid`, `.map-river`, `.route-path`, and `.route-shadow` while stepping to the previous stop and back. The previous review build made 82 writes. This revision made zero under the same procedure. Camera movement and newly loaded rivers still update the paths. The count measures SVG attribute writes during selection at a fixed camera.

Use the [atlas audit](../audit.md) for previous measurements and reproduction notes.

## README screenshots

Capture the viewport alone, with the terrain and fonts loaded and camera movement complete. Use the atlas opening, Calpe Harbor with its scene open, and East and Inner Asia at 1440 × 900. Use Mount Theches on the map at 390 × 844. The [screenshots directory](screenshots) holds the JPEGs. The opening image also serves as the link preview. The phone thumbnail shows Hermann Vogel’s [public-domain illustration](https://commons.wikimedia.org/wiki/File:The_Return_of_the_Ten_Thousand_under_Xenophon.jpg).

## Generated assets

| Asset | Regenerate from the repository root |
| --- | --- |
| Approximate world polity geometry | `uv run scripts/build-world-polities.py` |
| Regional rivers | `uv run scripts/build-map.py` |
| Regional Natural Earth shoreline mask | `uv run scripts/build-globe-detail.py` |
| Regional ETOPO terrain and bathymetry | `uv run scripts/build-globe-physical.py` |
| World ETOPO textures | `uv run scripts/build-globe-physical.py --world` |
| Scene cards and thumbnails | `node scripts/build-scene-previews.mjs` with `cwebp` and `dwebp` installed |

The atlas uses a custom orthographic sphere. A WebGL shader samples the relief textures, a Canvas 2D renderer handles the fallback, and SVG paths project against the same sphere. At journey scale, the regional texture uses the NOAA ETOPO 2022 30-arc-second grid for land-height colors, shaded relief, and water depth. It follows the Natural Earth 1:10m shoreline from 20°–52°E and 25°–47°N. On the full globe, ETOPO at a sampled 0.1° controls land color and water depth, and Natural Earth 1:50m supplies the shaded relief and coastlines. [NOAA ETOPO](https://www.ncei.noaa.gov/products/etopo-global-relief-model) · [Natural Earth relief](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/) · [Physical names](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-physical-labels/)

A tiled renderer would be useful if the atlas grows into a city-scale reference map or needs an oblique view of the passes. MapLibre GL JS supports vector tiles and globe projection, while CesiumJS supports streamed terrain geometry. Either would involve restyling the historical overlays and testing placement, focus, and mobile performance again. [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/) · [CesiumJS terrain](https://cesium.com/learn/cesiumjs-learn/cesiumjs-terrain/)

## Publish

GitHub Pages deploys `main` from the repository root. After pushing, check that the Pages build serves the new commit and open the published atlas. When markup and changed styles or modules need to ship together, give those changed files a shared release query to refresh cached copies.
