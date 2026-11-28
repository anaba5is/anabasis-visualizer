import { aegeanOverview } from './regional-context.mjs?v=people-atlas';

export const americanAndOceanianSites = [
  {
    id: 'adena-ohio', name: 'Adena communities', group: 'americas', kind: 'community',
    coords: [-83.02, 39.33], overview: true,
    note: 'Early Woodland communities in the Ohio Valley built earthworks and burial mounds. The marker indicates one part of a regional archaeological tradition.',
    source: 'https://home.nps.gov/articles/000/ohio-s-prehistoric-past.htm',
  },
  {
    id: 'monte-alban', name: 'Monte Albán', group: 'americas', kind: 'site',
    coords: [-96.77, 17.04], overview: true,
    note: 'This early center in Oaxaca was already growing in 401 BCE. The clearest evidence for territorial state expansion belongs to a later phase.',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2867764/',
  },
  {
    id: 'tres-zapotes', name: 'Tres Zapotes', group: 'americas', kind: 'site',
    coords: [-95.44, 18.47],
    note: 'An Olmec and Epi-Olmec center in Veracruz whose Late Formative growth began around 400 BCE.',
    source: 'https://www.ioa.ucla.edu/content/settlement-archaeology-and-political-economy-tres-zapotes-veracruz-mexico',
  },
  {
    id: 'ceibal', name: 'Ceibal', group: 'americas', kind: 'site',
    coords: [-90.06, 16.51],
    note: 'A lowland Maya settlement and ceremonial center. Excavations date the earliest ceremonial construction here to about 1000 BCE.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/23620050/',
  },
  {
    id: 'chavin', name: 'Chavín de Huántar', group: 'americas', kind: 'site',
    coords: [-77.18, -9.59], overview: true,
    note: 'An Andean ceremonial center. One radiocarbon sequence places 401 BCE near the end of its Janabarriu phase.',
    source: 'https://www.cambridge.org/core/journals/latin-american-antiquity/article/abs/understanding-the-socioeconomic-trajectory-of-chavin-de-huantar-a-new-radiocarbon-sequence-and-its-wider-implications/5D63DAC926FCA75CAFE0F044632CC28B',
  },
  {
    id: 'kuk-swamp', name: 'Kuk', group: 'oceania', kind: 'site',
    coords: [144.33, -5.78], overview: true,
    note: 'An agricultural landscape in the New Guinea highlands with evidence of cultivation thousands of years before 401 BCE.',
    source: 'https://whc.unesco.org/en/list/887',
  },
  {
    id: 'budj-bim', name: 'Budj Bim', group: 'oceania', kind: 'site',
    coords: [141.92, -38.08], overview: true,
    note: 'An ancient aquaculture landscape in Gunditjmara Country. The marker locates the cultural landscape in southeastern Australia.',
    source: 'https://whc.unesco.org/en/list/1577/',
  },
  {
    id: 'haapai', name: 'Haʻapai', group: 'oceania', kind: 'community',
    coords: [-174.55, -19.79], overview: true,
    note: 'Radiocarbon dates from several islands document eastern Lapita and later Polynesian Plainware settlements in the Haʻapai group of Tonga.',
    source: 'https://doi.org/10.1002/j.1834-4453.1999.tb00429.x',
  },
];

export const worldViews = [
  aegeanOverview,
  { id: 'europe', name: 'Europe', coords: [13, 44], scale: .38, note: 'Greek, Thracian, Macedonian, Italic, and Iron Age European centers around 401 BCE.' },
  { id: 'africa', name: 'Africa', coords: [17, 14], scale: .25, note: 'Punic North Africa, Napatan Kush, Egypt in revolt, and West African communities.' },
  { id: 'west-asia', name: 'West Asia', coords: [46, 31], scale: .38, note: 'The Achaemenid Empire and South Arabian kingdoms at the outset of Cyrus’s march.' },
  { id: 'south-asia', name: 'South Asia', coords: [79, 22], scale: .35, note: 'Gandhara at Taxila, Magadha in the Ganges basin, and early urban Anuradhapura.' },
  { id: 'east-asia', name: 'East and Inner Asia', coords: [113, 35], scale: .35, note: 'Early Warring States polities alongside Altai, Korean, Japanese, and Red River communities.' },
  { id: 'americas', name: 'The Americas', coords: [-91, 13], scale: .27, note: 'Early Woodland, Mesoamerican, and Andean ceremonial and urban centers around 401 BCE.' },
  { id: 'oceania', name: 'Oceania', coords: [154, -20], scale: .26, note: 'Highland New Guinea cultivation, Gunditjmara aquaculture, and Polynesian island settlements.' },
];
