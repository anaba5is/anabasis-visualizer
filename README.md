# Anabasis Atlas

**An annotated historical atlas of Xenophon’s *Anabasis*, 401–399 BCE.** Follow Cyrus the Younger’s march from Sardis toward Babylon and the Greek soldiers’ retreat to the Black Sea. Fifteen illustrated stops trace all seven books on a rotatable globe.

**[Open the atlas](https://anaba5is.github.io/anabasis-visualizer/)** · [Start at Sardis](https://anaba5is.github.io/anabasis-visualizer/#stop=sardis) · [Jump to Mount Theches](https://anaba5is.github.io/anabasis-visualizer/#stop=mount-theches)

[![Mount Theches in the story view. The route climbs out of Mesopotamia toward the Black Sea, the horizon curves behind it, and the words “Thálatta! Thálatta!” lie across the water](docs/screenshots/theches-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/#stop=mount-theches)

*The army sights the Black Sea at Mount Theches. The scene card shows an illustration by Hermann Vogel. [Image source](https://commons.wikimedia.org/wiki/File:The_Return_of_the_Ten_Thousand_under_Xenophon.jpg) · [Public domain](https://creativecommons.org/publicdomain/mark/1.0/)*

## Inside the atlas

- **Follow the story.** **Begin the journey** opens on the whole globe and closes in on Sardis. Each stop has its own framing, and the route turns from gold to silver at Cunaxa, where the Greeks lose their employer. At Mount Theches the view tilts to the horizon as the Black Sea appears. An elevation strip shows the climb through the mountains. Chapter cards mark the four parts, and the last stop widens to the full route. Play, step through, or drag along the itinerary. Turn off **Follow the journey** in playback settings to step through stops while keeping your own map view.
- **Read the scenes.** Open a stop for Xenophon’s account, photographs of museum objects, historical illustrations, and cited context about terrain, weather, logistics, and local politics.
- **Switch to Explore.** The story keeps the map quiet. **Explore** brings back borders, satrapies, landmarks, the wider ancient world, and jumps to each of the seven books, in the same gold and silver as the story.
- **Meet the people.** In Explore, search 18 profiles by name, place, or role. A dated object introduces each biography, and a globe marker identifies their home, seat of command, or documented association. Follow a profile’s links to the places and scenes where their story unfolds.
- **Explore beyond the route.** Select a name or pin on the globe, or use **Layers → Region**. Regional histories trace what changed before, during, and after the expedition. An **On the map** note explains the evidence behind the marker or outline.
- **Inspect the sources.** Find the satrapies and seats register, the Mount Theches route debate, and map notes under **Layers → Research**. Stops, people, places, and regional views can be bookmarked from the address bar.

| Opening | Scene reader |
| :--- | :--- |
| [![The opening title over a globe centered on the Mediterranean and Near East](docs/screenshots/opening-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/) | [![Calpe Harbor, with the coastal route beside the open scene reader](docs/screenshots/calpe-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/#stop=calpe) |
| **Begin the journey** closes in on Sardis. | The Lenormant Relief offers a contemporary example of a Greek warship. Photograph by Marsyas, shown at reduced size. [Image source](https://commons.wikimedia.org/wiki/File:ACMA_Relief_Lenormant.jpg) · [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/) |

| People | Place histories |
| :--- | :--- |
| [![Cheirisophus’s biography and a dated bronze hoplite beside his map marker at Sparta](docs/screenshots/cheirisophus-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/#person=cheirisophus) | [![Thessaly on the globe beside a three-part cited chronology](docs/screenshots/thessaly-desktop.jpg)](https://anaba5is.github.io/anabasis-visualizer/#place=thessaly) |
| Cheirisophus, the Spartan commander who led the army’s vanguard. The contextual hoplite statuette was photographed by Gary Todd. [Image source](https://commons.wikimedia.org/wiki/File:Greek_Bronze_Statuette_of_Hoplite_Warrior,_found_at_Taurus_Mountains,_Tschakik-Su_grotto_(Turkey),_1st_quarter_of_5th_Cent._BC_(28633350742).jpg) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/) | Thessaly’s local rivalries and the connections that helped Cyrus recruit troops. |

| World atlas | Phone view |
| :--- | :--- |
| <a href="https://anaba5is.github.io/anabasis-visualizer/#world=east-asia"><img src="docs/screenshots/world-desktop.jpg" width="560" alt="The globe centered on East and Inner Asia, with Qi, Chu, Yue, and archaeological sites labeled"></a> | <a href="https://anaba5is.github.io/anabasis-visualizer/#stop=mount-theches"><img src="docs/screenshots/theches-phone.jpg" width="188" alt="Mount Theches on a phone, with the Black Sea, the sea quote, and the compact playback dock"></a> |
| Approximate historical geography across East and Inner Asia and the Pacific. | The same view on a phone. Tap the scene to open the reader. Thumbnail from an illustration by Hermann Vogel. [Image source](https://commons.wikimedia.org/wiki/File:The_Return_of_the_Ten_Thousand_under_Xenophon.jpg) · [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |

The screenshots show Natural Earth shorelines and relief, NOAA ETOPO 2022 elevation and bathymetry, and approximate historical outlines adapted from Bennett et al.’s Cliopatria v0.2.2. [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) · [NOAA ETOPO 2022](https://doi.org/10.25921/fd45-gt74) · [Cliopatria v0.2.2](https://doi.org/10.5281/zenodo.24518977) · [CC BY 4.0 for Cliopatria](https://creativecommons.org/licenses/by/4.0/)

## How it’s built

Native JavaScript modules render an orthographic WebGL globe with a Canvas 2D fallback and SVG map overlays. The globe, timeline, and reader share the selected stop. Terrain, artwork, and fonts are served with the site. [Code guide and browser checks](docs/development.md)

The basemap combines modern Natural Earth shorelines and global relief with NOAA ETOPO land heights and seabed depths. The expedition region uses a finer grid. Dashed route legs mark uncertainty, and political outlines are approximate reconstructions around 401 BCE. [Historical sources](historical-sources.md) · [Research notes](research.md) · [Design references](design-references.md) · [Artwork credits](docs/artwork-credits.md)

## Run locally

Serve the repository root and open [localhost:8041](http://127.0.0.1:8041/). The atlas needs no build step or API key.

```sh
python3 -m http.server 8041 --bind 127.0.0.1
```

Run the automated checks separately with `node --test tests/*.test.mjs`.

## Report a problem or contribute

Use [GitHub Issues](https://github.com/anaba5is/anabasis-visualizer/issues/new/choose) for bugs, historical corrections, and attribution errors. The [contributor guide](CONTRIBUTING.md) covers local checks, sources, and pull requests.

## License and reuse

The original code, build scripts, tests, and technical documentation are available under the [MIT License](LICENSE). The license defines the scope for files that also contain atlas content.

Historical text, maps, fonts, and artwork follow their applicable terms. The [historical sources](historical-sources.md) and [artwork credits](docs/artwork-credits.md) identify third-party sources and terms. The bundled font licenses are in [`assets/fonts/`](assets/fonts/).
