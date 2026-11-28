# Design references

References for the globe, timeline, people, and illustrated expedition in Anabasis Atlas.

## Ancient Earth

The linked view opens at 240 million years ago. A single globe stays in view as readers drag the timeline, step with arrow keys, or jump to a different era. Display options and credits are available alongside the globe. [Ancient Earth at 240 million years ago](https://dinosaurpictures.org/ancient-earth#240)

Use one continuous globe across all 15 scenes. Treat the timeline stops as narrative milestones, each with a place name and a brief context caption. Keep map display settings out of the main story controls.

## Earth Nullschool

The linked view selects surface winds and an orthographic camera. A show-and-hide menu holds dates, overlays, projections, and their data descriptions. The link preserves the selected projection and camera position. [Earth Nullschool orthographic view](https://earth.nullschool.net/#current/wind/surface/level/orthographic=-65.18,2.22,388) · [Controls and data notes](https://earth.nullschool.net/about.html)

Keep the globe clear, with zoom and route reset at the edge. Use motion to show a camera move or the progress of the current leg, and give readers a stable link to return to a scene.

## The Guardian’s *Bussed Out*

The story opens with an individual trip and then widens to show the pattern across many journeys. Scroll-driven graphics reveal movement in sequence alongside reporting, photos and video. A methodology note explains how the locations were matched and which records were omitted. [Bussed Out](https://www.theguardian.com/us-news/ng-interactive/2017/dec/20/bussed-out-america-moves-homeless-people-country-study) · [Nadieh Bremer on making the journey map](https://www.nexerdigital.com/camp-digital/archive/2023/nadieh-bremer/)

Let readers follow one leg at a time. Give the current leg more visual weight while leaving the earlier route visible for orientation. Pair each scene with a single strong image, a brief account of what happened, and a way to check Xenophon’s passage and the basis for its plotted location.

## Ostellus Atlas

The atlas ties a pannable map to a bottom event timeline. The date, map center, and zoom stay in the URL. Its evidence notes describe the basis for displayed borders. [Ostellus Atlas reference view](https://atlas.ostellus.com/en/?zoom=4&lat=38.7471855592977&lon=47.338527481224446&date=2022-02-24&rf=2012-02-24&rt=2032-02-24) · [About Ostellus Atlas](https://atlas.ostellus.com/en/about)

Give people and geographic profiles a link that restores the selected record. Label historical periods inside the place notes while keeping political outlines tied to their documented snapshot around 401 BCE.

## Historica

Historica documents a map-first design with an adjustable time range and labels that change with zoom. In this atlas, show more regional points at campaign scale and keep historical notes alongside the map. [Historica map](https://map.historica.org/) · [Map design and zoom behavior](https://www.historica.org/blog/6000-years-of-human-history-major-historica-map-update)

## Ages of Europe

The portrait cabinet gives each figure a medallion, a role, and an evidence view. Justinian’s entry puts the surviving San Vitale mosaic alongside a reconstruction. In this atlas, keep the circular image and evidence caption together. Use historically documented objects as visual context where an identifiable likeness is absent. [Justinian’s portrait and evidence](https://agesofeurope.eu/portraits#justinian) · [Portrait methods](https://agesofeurope.eu/about)

## Chronas

Chronas pairs a map with a fixed bottom timeline, layer controls, and a right-hand panel for selected places. Its links can restore a viewport and a selected item. [Chronas](https://chronas.org/) · [Chronas frontend](https://github.com/Chronasorg/chronas-frontend)

Make timeline, route phases, and pins select the same scene. Place the illustration and passage details at the side on wide screens and below the globe on small screens, so readers keep their orientation while exploring the evidence.

## Glass controls on mobile

Apple's material guidance favors translucent surfaces for controls and stable backgrounds for reading. The visualizer uses dark glass around map controls and the timeline, with a light reading sheet for the full scene. Phone controls respect safe areas, and reduced-transparency settings use a solid material. [Apple materials](https://developer.apple.com/design/human-interface-guidelines/materials) · [Apple touch guidance](https://developer.apple.com/design/tips/) · [WebKit safe areas](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
