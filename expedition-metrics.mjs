// Approximate stop elevations, schematic polyline distances, attested Greek
// muster counts, and primary-source lines from H. G. Dakyns's translation.

export const stopMetrics = {
  sardis: {
    elevationM: 120,
    terrain: 'Hermus valley (~120 m)',
    plottedKm: 0,
  },
  tarsus: {
    elevationM: 25,
    terrain: 'Cilician plain (~25 m, via ~1,050 m Cilician Gates)',
    plottedKm: 754,
  },
  thapsacus: {
    elevationM: 290,
    terrain: 'Upper Euphrates ford (~290 m)',
    plottedKm: 1095,
  },
  cunaxa: {
    elevationM: 40,
    terrain: 'Alluvial plain (~40 m)',
    plottedKm: 1740,
    muster: '10,400 heavy + 2,500 light infantry',
    musterCite: '1.7.10',
  },
  'great-zab': {
    elevationM: 270,
    terrain: 'Zab river plain (~270 m)',
    plottedKm: 2149,
  },
  mespila: {
    elevationM: 220,
    terrain: 'Tigris valley (~220 m)',
    plottedKm: 2194,
  },
  'carduchian-mountains': {
    elevationM: 1650,
    terrain: 'Zagros-Taurus gorges (~1,650 m passes)',
    plottedKm: 2328,
  },
  'armenian-highlands': {
    elevationM: 1950,
    terrain: 'Highland plateau (~1,950 m)',
    plottedKm: 2544,
  },
  'mount-theches': {
    elevationM: 2200,
    terrain: 'Pontic divide (~2,200 m proposed ridge)',
    plottedKm: 2792,
  },
  trapezus: {
    elevationM: 15,
    terrain: 'Black Sea coast (sea level)',
    plottedKm: 2827,
  },
  cotyora: {
    elevationM: 15,
    terrain: 'Pontic coast (sea level)',
    plottedKm: 2988,
    muster: '8,600 men under arms at Cerasus',
    musterCite: '5.3.3',
  },
  calpe: {
    elevationM: 20,
    terrain: 'Bithynian headland (sea level)',
    plottedKm: 3711,
  },
  byzantium: {
    elevationM: 30,
    terrain: 'Bosporus strait (sea level)',
    plottedKm: 3817,
  },
  salmydessus: {
    elevationM: 20,
    terrain: 'Thracian coast (sea level)',
    plottedKm: 3986,
  },
  pergamum: {
    elevationM: 100,
    terrain: 'Caicus valley (~100 m)',
    plottedKm: 4372,
    muster: 'Xenophon speaks of 6,000 men',
    musterCite: '7.7.23',
  },
};

export const primaryQuotes = {
  tarsus: {
    text: '…the soldiers refusing to advance further, since the suspicion ripened in their minds, that the expedition was in reality directed against the king…',
    cite: '1.3.1',
  },
  cunaxa: {
    text: '…nor indeed, with the single exception of some one on the left wing who was said to have been wounded by an arrow, did any Hellene in this battle suffer a single hurt.',
    cite: '1.8.20',
  },
  'great-zab': {
    text: '…but few of them tasted food that evening; but few of them kindled even a fire, and many never came into camp at all that night…',
    cite: '3.1.3',
    mapCallout: true,
  },
  'armenian-highlands': {
    text: 'The last of these marches was trying, with the north wind blowing in their teeth, drying up everything and benumbing the men.',
    cite: '4.5.3',
    mapCallout: true,
  },
  'mount-theches': {
    text: 'The sea! The sea!',
    cite: '4.7.24',
    mapCallout: true,
  },
  byzantium: {
    text: 'Then the soldiers fell to battering the gates, exclaiming that it was iniquitous to thrust them forth in this fashion into the jaws of their enemies.',
    cite: '7.1.16',
    mapCallout: true,
  },
  pergamum: {
    text: 'Meanwhile Thibron arrived and received the troops which he incorporated with the rest of his Hellenic forces, and so proceeded to prosecute a war against Tissaphernes and Pharnabazus.',
    cite: '7.8.24',
  },
};
