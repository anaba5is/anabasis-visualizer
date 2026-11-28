export const satrapiesSource = 'https://www.iranicaonline.org/articles/achaemenid-satrapies/';
const anatolia = 'https://www.iranicaonline.org/articles/anatolia/asia-minor-i-the-achaemenid-era/';
const anabasis = (book, chapter) => `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${book}/Chapter_${chapter}`;

// Place markers locate cities. Regional anchors are approximate and carry no boundary.
export const campaignAdministration = [
  {
    id: 'lydia-province', name: 'Lydia (Sparda)', kind: 'province', coords: [29.2, 38.83],
    office: 'Satrapal region', authority: 'Cyrus the Younger at the outset',
    note: 'Sardis was the seat of Achaemenid authority in Lydia. Cyrus’s military command covered a wider area, and Xenophon distinguishes it from his dispute with Tissaphernes over the Ionian cities.',
    source: anabasis(1, 1), citation: 'Xenophon, Anabasis 1.1',
  },
  {
    id: 'sardis-lydia', stopId: 'sardis', name: 'Sardis', kind: 'seat', coords: [28.04, 38.49],
    office: 'Seat of Lydia', authority: 'Cyrus the Younger',
    note: 'An old royal capital and an Achaemenid administrative center. Cyrus assembled his forces here for the expedition in 401 BCE.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'miletus-ionia', name: 'Miletus', kind: 'seat', coords: [27.28, 37.53],
    office: 'Ionian city', authority: 'Contested by Cyrus and Tissaphernes',
    note: 'Xenophon singles out Miletus as the city that stayed with Tissaphernes when other Ionian cities went over to Cyrus. Cyrus supported exiles from Miletus and used the siege as cover for recruiting.',
    source: anabasis(1, 1), citation: 'Xenophon, Anabasis 1.1',
    locationSource: 'https://pleiades.stoa.org/places/599799',
  },
  {
    id: 'dascylium', name: 'Dascylium', kind: 'seat', coords: [28.05, 40.13],
    office: 'Seat of Hellespontine Phrygia', authority: 'Pharnabazus',
    note: 'Pharnabazus governed from Dascylium, near modern Ergili. His command on the Asian side of the straits mattered again when the army reached the Bosporus.',
    source: anatolia, citation: 'Briant, Anatolia in the Achaemenid Era',
    locationSource: 'https://topostext.org/place/401281PDas',
  },
  {
    id: 'greater-phrygia', name: 'Greater Phrygia', kind: 'province', coords: [31.5, 38.95],
    office: 'Inland satrapal region',
    note: 'The inland Phrygian province was distinct from Hellespontine Phrygia. Cyrus crossed it early in the expedition, stopping at Celaenae, where Xenophon describes a palace and park.',
    source: anatolia, citation: 'Briant, Anatolia in the Achaemenid Era',
  },
  {
    id: 'celaenae', name: 'Celaenae', kind: 'seat', coords: [30.17, 38.07],
    office: 'Administrative center in Greater Phrygia',
    note: 'Near modern Dinar, at the headwaters of the Maeander. Xenophon describes two palaces and a park where Cyrus hunted while staying there.',
    source: anabasis(1, 2), citation: 'Xenophon, Anabasis 1.2',
  },
  {
    id: 'cappadocia-province', name: 'Cappadocia', kind: 'province', coords: [34.85, 38.65],
    office: 'Satrapal region',
    note: 'Cappadocia is attested in Persian sources as Katpatuka. The point locates the broad region, whose divisions and relationship to neighboring commands varied over time.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'tarsus-cilicia', stopId: 'tarsus', name: 'Tarsus', kind: 'seat', coords: [34.89, 36.92],
    office: 'Seat of Cilicia’s local ruler', authority: 'Syennesis and Queen Epyaxa',
    note: 'Xenophon describes Syennesis as king of the Cilicians. Epyaxa helped arrange a meeting between Syennesis and Cyrus. Their negotiations show how local dynastic rule operated within the imperial sphere.',
    source: anabasis(1, 2), citation: 'Xenophon, Anabasis 1.2',
  },
  {
    id: 'ebir-nari', name: 'Beyond the River', kind: 'province', coords: [37.13, 34.65],
    office: 'Ebir-nāri, a region west of the Euphrates', authority: 'Xenophon names Belesys in Syria',
    note: 'Xenophon says Belesys had a palace and park at the source of the Dardas. The marker locates the imperial region broadly. Its precise administrative divisions are reconstructed from evidence of several dates.',
    source: anabasis(1, 4), citation: 'Xenophon, Anabasis 1.4',
  },
  {
    id: 'damascus-ebir-nari', name: 'Damascus', kind: 'seat', coords: [36.31, 33.51],
    office: 'Proposed center of Ebir-nāri', authority: 'Identification inferred from later sources',
    note: 'Damascus is a proposed capital of the province called Beyond the River. Its administrative status for the exact year of the expedition is uncertain.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'babylonia-province', name: 'Babylonia', kind: 'province', coords: [44.41, 33.38],
    office: 'Satrapal region on the lower Euphrates and Tigris',
    note: 'Babylon remained an important seat of royal authority. The campaign reached the approaches to the city, where Cyrus’s death at Cunaxa ended the bid for the throne.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'babylon', name: 'Babylon', kind: 'seat', coords: [44.42, 32.54],
    office: 'Seat of Babylonia and imperial center',
    note: 'The old capital retained its standing under the Achaemenid kings. Its roads, cultivated plain, and canals provide the setting for the final approach to Cunaxa.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'assyria-province', name: 'Assyria (Aθurā)', kind: 'province', coords: [42.15, 35.9],
    office: 'Satrapal region in northern Mesopotamia',
    note: 'Achaemenid Assyria included territory the retreat crossed along the Tigris. The point indicates the region. The status of individual districts and their relationship to Babylonia changed across the Persian period.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'arbela', name: 'Arbela', kind: 'seat', coords: [44.01, 36.19],
    office: 'Center of the district of Arbelitis',
    note: 'Arbela was a district center at modern Erbil. Administrative relationships between this district and the larger satrapies changed over time.',
    source: satrapiesSource, citation: 'Jacobs, Achaemenid Satrapies',
  },
  {
    id: 'western-armenia', name: 'Western Armenia', kind: 'province', coords: [40.25, 39.40],
    office: 'Regional command described by Xenophon', authority: 'Tiribazus',
    note: 'Xenophon describes Tiribazus as governor of Western Armenia and records his negotiations with the army. His office and its relationship to that of Orontas remain debated.',
    source: anabasis(4, 4), citation: 'Xenophon, Anabasis 4.4',
  },
  {
    id: 'armenia-province', name: 'Armenia', kind: 'province', coords: [43.4, 39.82],
    office: 'Satrapal region', authority: 'Orontas, according to Xenophon',
    note: 'Prisoners told the Greek commanders that crossing the Carduchian country would bring them into the territory governed by Orontas. The marker represents the highland region.',
    source: anabasis(3, 5), citation: 'Xenophon, Anabasis 3.5',
  },
  {
    id: 'media-province', name: 'Media', kind: 'province', coords: [47.62, 35.66],
    office: 'Satrapal region around Ecbatana',
    note: 'Media lay east of the retreat along the Tigris. The possible routes discussed by the Greeks mention Media and Ecbatana, the old Median capital.',
    source: anabasis(3, 5), citation: 'Xenophon, Anabasis 3.5',
  },
  {
    id: 'ecbatana', name: 'Ecbatana', kind: 'seat', coords: [48.52, 34.80],
    office: 'Median capital and royal residence',
    note: 'At modern Hamadan. In Xenophon’s narrative, captives speak of Ecbatana as a place where the king spent his summers.',
    source: anabasis(3, 5), citation: 'Xenophon, Anabasis 3.5',
    locationSource: 'https://whc.unesco.org/en/list/1716',
  },
  {
    id: 'susa', name: 'Susa', kind: 'seat', coords: [48.25, 32.19],
    office: 'Royal residence and administrative center',
    note: 'Susa appears alongside Ecbatana in the account of the roads east from the Tigris. Its royal role provides context for the retreat, even though it lay outside the army’s itinerary.',
    source: anabasis(3, 5), citation: 'Xenophon, Anabasis 3.5',
  },
];
