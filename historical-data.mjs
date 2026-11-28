import { achaemenidRings, macedonRings, odrysianRings } from './assets/polity-geometry.mjs';

import { campaignAdministration, satrapiesSource } from './campaign-administration.mjs?v=scholarly';

const cliopatria = 'https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2';
const egypt = 'https://www.cambridge.org/core/books/abs/cambridge-ancient-history/egypt-404332-bc/7B70F72C3389EB2B29D646F7BAA6318D';
const cyprus = 'https://www.iranicaonline.org/articles/cyprus-achaemenid/';
const greekCities = 'https://assets.cambridge.org/97805218/50490/excerpt/9780521850490_excerpt.pdf';
const anabasis = (book, chapter) => `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${book}/Chapter_${chapter}`;

export const politicalRegions = [
  {
    id: 'achaemenid-empire',
    name: 'Achaemenid Empire',
    coords: [51.2, 32.6],
    rings: achaemenidRings,
    color: '#0d2e3d',
    fillColor: '#2884a1',
    fillOpacity: .41,
    worldFillOpacity: .49,
    source: cliopatria,
    note: 'Approximate imperial extent around 401 BCE under Artaxerxes II. Authority varied within the outline, and Egypt’s transition zone is left unshaded.',
  },
  {
    id: 'odrysian-thrace',
    name: 'Odrysian Kingdom',
    shortLabel: 'Odrysians',
    coords: [25.8, 42.42],
    rings: odrysianRings,
    color: '#45182e',
    fillColor: '#ac5576',
    fillOpacity: .41,
    worldFillOpacity: .49,
    source: cliopatria,
    note: 'Approximate Odrysian extent in Thrace. Xenophon describes several rulers and competing local claims, including those of Seuthes and Medocus.',
  },
  {
    id: 'macedon',
    name: 'Kingdom of Macedon',
    shortLabel: 'Macedon',
    coords: [22.45, 40.84],
    rings: macedonRings,
    color: '#282d14',
    fillColor: '#7f9850',
    fillOpacity: .43,
    worldFillOpacity: .51,
    source: cliopatria,
    note: 'Approximate extent of the kingdom under Archelaus I, decades before the conquests of Philip II and Alexander.',
  },
];

export const administrations = [
  ...campaignAdministration,
  {
    id: 'salamis-cyprus', name: 'Salamis, Cyprus', kind: 'local', coords: [33.90, 35.18], source: cyprus,
    note: 'Chief city of Evagoras I. The empire generally left Cyprus’s local kings in place, and the island’s relationship to the Great King varied.',
  },
  {
    id: 'egypt-in-revolt', name: 'Egypt in revolt', kind: 'context', coords: [30.77, 30.96], source: egypt,
    note: 'Amyrtaeus came to power in the Nile Delta around 404 BCE. Documents still recognize Artaxerxes II at Elephantine in 401 BCE.',
  },
  {
    id: 'carduchians', name: 'Carduchians', kind: 'context', coords: [42.68, 37.58], source: anabasis(3, 5),
    note: 'Xenophon says these mountain communities were outside the Great King’s authority. Their exact territory is unknown.',
  },
  {
    id: 'athens', name: 'Athens', kind: 'local', coords: [23.73, 37.97], source: greekCities,
    note: 'Greek city-state and Xenophon’s home. The democracy returned in 403 BCE after Sparta’s defeat of Athens in the Peloponnesian War.',
  },
  {
    id: 'sparta', name: 'Sparta', kind: 'local', coords: [22.43, 37.08], source: greekCities,
    note: 'Leading Greek city-state after the Peloponnesian War. The surviving mercenaries eventually came under the Spartan commander Thibron.',
  },
];

export const historicalSources = [
  {
    name: 'Cliopatria v0.2.2', url: cliopatria,
    note: 'James S. Bennett and colleagues, Seshat Global History Databank. Selected historical outlines, generalized and adapted. Distributed under CC BY 4.0.',
  },
  {
    name: 'Creative Commons Attribution 4.0', url: 'https://creativecommons.org/licenses/by/4.0/',
    note: 'License for the adapted Cliopatria geometry.',
  },
  {
    name: 'Achaemenid Satrapies', url: satrapiesSource,
    note: 'Bruno Jacobs in Encyclopaedia Iranica. Provincial centers, ranks and geographical uncertainties.',
  },
  {
    name: 'Egypt, 404–332 B.C.', url: egypt,
    note: 'Cambridge Ancient History on the uneven end of Persian rule under Amyrtaeus.',
  },
  {
    name: 'Cyprus in the Achaemenid Period', url: cyprus,
    note: 'Antigoni Zournatzi in Encyclopaedia Iranica on the island’s local kingdoms and Persian authority.',
  },
];
