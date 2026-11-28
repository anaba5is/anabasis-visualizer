import { achaemenidRings, macedonRings, odrysianRings } from './assets/polity-geometry.mjs';

import { campaignAdministration, satrapiesSource } from './campaign-administration.mjs?v=scholarly';

const cliopatria = 'https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/v0.2.2';
const egypt = 'https://www.cambridge.org/core/books/abs/cambridge-ancient-history/egypt-404332-bc/7B70F72C3389EB2B29D646F7BAA6318D';
const cyprus = 'https://www.iranicaonline.org/articles/cyprus-achaemenid/';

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

export const administrations = campaignAdministration;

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
