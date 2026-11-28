# Anabasis Atlas

**Trace the march of the Ten Thousand, 401–399 BCE.** Follow Cyrus the Younger’s expedition from Sardis toward Babylon and the Greek soldiers’ retreat to the Black Sea. Fifteen illustrated stops follow all seven books of Xenophon’s *Anabasis* on an interactive globe.

**[Open the atlas](https://anaba5is.github.io/anabasis-visualizer/)** · [Start at Sardis](https://anaba5is.github.io/anabasis-visualizer/#stop=sardis) · [Visit Mount Theches](https://anaba5is.github.io/anabasis-visualizer/#stop=mount-theches) · [Explore East and Inner Asia](https://anaba5is.github.io/anabasis-visualizer/#world=east-asia)

[![The Anabasis Atlas opening, with the March of the Ten Thousand title, an interactive relief globe, and the seven-book itinerary](docs/screenshots/opening-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/)

## Explore the expedition

- **Read or play the journey.** Open the Sardis scene, step through the itinerary, or play the route. Turn off **Follow the journey** in playback settings to keep the globe where you put it.
- **See the conditions on the ground.** Scenes pair Xenophon’s account with terrain, weather, and political context, illustrated with coins, reliefs, and other sourced objects. Open **People** for profiles and the stops where each figure appears.
- **Investigate the map.** Select a place name, pin, mountain range, or river for a source note. Compare two published approaches to Mount Theches or explore the empire’s satrapies and administrative seats.
- **Explore the world around 401 BCE.** Search **Places** for stops, states, and sites, or jump to a region. Choose what the globe displays under **Layers**. Stop and place links open directly in the atlas.

| Read a scene alongside the route | Explore on a phone |
| :--- | :--- |
| <a href="https://anaba5is.github.io/anabasis-visualizer/#stop=calpe"><img src="docs/screenshots/calpe-desktop.jpg" width="580" alt="Calpe Harbor and its illustrated reader beside the Black Sea route"></a> | <a href="https://anaba5is.github.io/anabasis-visualizer/#stop=mount-theches"><img src="docs/screenshots/theches-phone.jpg" width="180" alt="Mount Theches on the phone map with the compact itinerary dock"></a> |
| Calpe Harbor and the Lenormant Relief. [Image by Marsyas](https://commons.wikimedia.org/wiki/File:ACMA_Relief_Lenormant.jpg) · [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) | The retreat reaches Mount Theches. Tap **Read** to open the scene. |

## Sources and map conventions

The basemap uses modern geography from Natural Earth and NOAA ETOPO. Ancient borders show one approximate snapshot around 401 BCE. Dashed route legs and open markers indicate uncertainty. Individual scenes and map notes link to the evidence and image credits.

[Historical sources](historical-sources.md) · [Research notes](research.md) · [Design references](design-references.md)

## Run locally

The atlas uses native JavaScript modules, an orthographic WebGL globe with a Canvas 2D fallback, and SVG overlays. It needs no build step or API key.

Run this from the repository root, then open [localhost:8041](http://127.0.0.1:8041/).

```sh
python3 -m http.server 8041 --bind 127.0.0.1
```

Run `node --test tests/*.test.mjs` for the automated checks. See the [development guide](docs/development.md) for the code map, browser checklist, and terrain asset generation.
