// Site coordinates locate ancient settlements. Regional coordinates are orientation points.
// Existing documented territory geometry and its attribution live in historical-data.mjs.
const anabasis = (book, chapter) => `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${book}/Chapter_${chapter}`;
const hellenica = (book, chapter) => `https://en.wikisource.org/wiki/Hellenica_(Dakyns)/Book_${book}/Chapter_${chapter}`;
const thucydides = (book, chapter) => `https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0003.tlg001.perseus-eng6/chapter:${book}.${chapter}/`;
const diodorus = (section, chapter) => `https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Diodorus_Siculus/${section}%2A.html#${chapter}`;
const iranica = slug => 'https://www.iranicaonline.org/articles/' + slug + '/';

const achaemenid = iranica('artaxerxes-ii-achaemenid-king');
const cyprus = iranica('cyprus-achaemenid');
const egypt = 'https://www.cambridge.org/core/books/abs/cambridge-ancient-history/egypt-404332-bc/7B70F72C3389EB2B29D646F7BAA6318D';
const sardis = 'https://sardisexpedition.org/en/essays/latw-greenewalt-introduction';
const cilicia = iranica('cilicia-3rd-cent');
const armenia = iranica('armenia-i');
const gordyene = iranica('gordyene');
const nineveh = 'https://www.metmuseum.org/essays/nineveh';
const thapsacus = 'https://www.cambridge.org/core/journals/journal-of-hellenic-studies/article/abs/xenophon-and-the-wall-of-media/9AA9FA6535C7D4416DE34BCD94D547E9';
const aigai = 'https://culturalegnatia.culture.gov.gr/en/route-stops/aigai/';
const pella = 'https://culturalegnatia.culture.gov.gr/en/route-stops/pella/';
const olynthus = 'https://www.efachagor.gr/en/place/olynthus-2/';
const sinope = 'https://doi.org/10.1017/S0959774325100279';
const pontic = 'https://doi.org/10.1017/S0066154623000054';

const before = 'Before the expedition';
const during = 'Around 401–399 BCE';
const after = 'What followed';
const phase = (label, text, source, citation) => ({ label, text, source, citation });

export const aegeanOverview = {
  id: 'aegean', name: 'Greece, Macedon & the Aegean', coords: [24.2, 39.7], scale: 1.34,
  note: 'The army took shape in a world of rival Greek cities, Persian patronage and local kingdoms. The expedition linked these places through recruitment, diplomacy and the journey home.',
  chronology: [
    phase(before, 'Sparta defeated Athens in 404 BCE. Athens restored its democracy in 403 after a brief oligarchy and civil war. Across the northern Aegean, Macedon and the Odrysian kingdom had their own courts and alliances.', hellenica(2, 4), 'Xenophon, Hellenica 2.4'),
    phase(during, 'Cyrus drew on Persian resources and the relationships he had built in the Greek world. Proxenus invited Xenophon privately. The contingents had different commanders and interests, which became visible when the survivors debated routes, leadership and pay.', anabasis(3, 1), 'Xenophon, Anabasis 3.1'),
    phase(after, 'Some veterans went into Spartan service in Asia. Sparta’s war with Persia broadened into a conflict with other Greek cities. The King’s Peace in 387/386 BCE recognized the Persian king’s claim over the Greek cities of Asia and prescribed autonomy for most of the others.', hellenica(5, 1), 'Xenophon, Hellenica 5.1.29–36'),
  ],
  relatedPlaces: ['athens', 'sparta', 'thebes', 'macedon', 'odrysian-thrace', 'ionia', 'achaemenid-empire'],
  relatedPeople: ['cyrus', 'xenophon', 'proxenus', 'thibron', 'archelaus', 'lysander', 'parysatis'],
  relatedStops: ['sardis', 'byzantium', 'pergamum'],
};

export const regionalContext = [
  {
    id: 'athens', name: 'Athens', group: 'aegean', kind: 'polity', coords: [23.73, 37.97],
    note: 'Xenophon’s home city was rebuilding its democracy after defeat, oligarchy and civil conflict.',
    source: hellenica(2, 4), sourceLabel: 'Xenophon, Hellenica 2.4',
    chronology: [
      phase(before, 'Sparta forced Athens to surrender in 404 BCE. The Thirty seized power in the city, and their opponents regrouped in exile and at Piraeus.', hellenica(2, 4), 'Xenophon, Hellenica 2.4'),
      phase(during, 'The democracy returned in 403 BCE. Xenophon joined the expedition through his friendship with Proxenus. His own story describes a private decision that he feared Athens might view badly, since Cyrus had backed Sparta.', anabasis(3, 1), 'Xenophon, Anabasis 3.1.4–10'),
      phase(after, 'Athens joined the coalition against Sparta. With help from the Persian fleet commander Pharnabazus, the Athenian Conon brought ships and money to help rebuild the Long Walls.', hellenica(4, 8), 'Xenophon, Hellenica 4.8.9–12'),
    ],
    relatedStops: ['sardis', 'great-zab'], relatedPeople: ['xenophon', 'proxenus', 'pharnabazus'],
  },
  {
    id: 'sparta', name: 'Sparta', group: 'aegean', kind: 'polity', coords: [22.43, 37.08],
    note: 'Spartan victory in 404 BCE gave it leverage in the Aegean and at the straits. Its alliance with Cyrus soon gave way to open war with Artaxerxes’ governors.',
    source: hellenica(3, 1), sourceLabel: 'Xenophon, Hellenica 3.1',
    chronology: [
      phase(before, 'Cyrus funded the Spartan war effort against Athens. After the surrender, Sparta used commanders and garrisons to assert power across the Aegean.', hellenica(2, 1), 'Xenophon, Hellenica 2.1.10–14'),
      phase(during, 'Diodorus says the Spartans sent ships and a contingent under Cheirisophus to aid Cyrus. The retreat later crossed a Bosporus controlled by Spartan officers.', diodorus('14B', 19), 'Diodorus, Library of History 14.19.4–5'),
      phase(after, 'Thibron incorporated the veterans into Spartan operations in Asia Minor. By 395 BCE Sparta faced a coalition in Greece, and it recalled King Agesilaus from Asia.', hellenica(3, 5), 'Xenophon, Hellenica 3.5.1–6'),
    ],
    relatedStops: ['tarsus', 'byzantium', 'pergamum'], relatedPeople: ['lysander', 'clearchus', 'cheirisophus', 'anaxibius', 'thibron', 'cyrus'],
    relatedPlaces: ['byzantium-straits', 'sardis-lydia'],
  },
  {
    id: 'thebes', name: 'Thebes', group: 'aegean', kind: 'polity', coords: [23.318, 38.322],
    note: 'Thebes was a major Boeotian polis. It took in Athenian exiles and supplied a connection through which Cyrus recruited.',
    source: diodorus('14B', 19), sourceLabel: 'Diodorus, Library of History 14.19.8',
    chronology: [
      phase(before, 'Thebes had fought against Athens. In the years immediately after the surrender, Athenian opponents of the Thirty found refuge there, and Thrasybulus set out from the city.', hellenica(2, 4), 'Xenophon, Hellenica 2.4.1–2'),
      phase(during, 'Diodorus calls Proxenus a Theban and associates him with the Boeotian contingent. Xenophon calls him Boeotian and says he invited him to join Cyrus.', anabasis(3, 1), 'Xenophon, Anabasis 3.1.4–8'),
      phase(after, 'As conflict with Sparta escalated in 395 BCE, the Thebans sought an alliance with Athens. The former wartime divide gave way to an anti-Spartan coalition.', hellenica(3, 5), 'Xenophon, Hellenica 3.5.6–16'),
    ],
    relatedStops: ['sardis', 'great-zab', 'byzantium'], relatedPeople: ['proxenus', 'xenophon'],
  },
  {
    id: 'corinth', name: 'Corinth', group: 'aegean', kind: 'polity', coords: [22.879, 37.906],
    note: 'Corinth controlled a strategic position on the Isthmus. It was one of Sparta’s leading wartime allies and soon became its opponent.',
    source: hellenica(3, 5), sourceLabel: 'Xenophon, Hellenica 3.5',
    chronology: [
      phase(before, 'Corinth fought on Sparta’s side in the Peloponnesian War. At the surrender debate in 404 BCE, Corinthian and Theban delegates demanded harsh terms for Athens.', hellenica(2, 2), 'Xenophon, Hellenica 2.2.19–20'),
      phase(during, 'Xenophon records that Corinth and Boeotia abstained from a Spartan campaign against Elis. The timing of that campaign within the early fourth century is disputed.', hellenica(3, 2), 'Xenophon, Hellenica 3.2.21–30'),
      phase(after, 'Corinth became a center of the coalition war against Sparta from 395 BCE. Xenophon describes a period when its political relationship with Argos extended to disputes over citizenship and boundaries.', hellenica(4, 4), 'Xenophon, Hellenica 4.4.1–8'),
    ],
    relatedStops: ['pergamum'], relatedPeople: ['thibron'],
  },
  {
    id: 'argos', name: 'Argos', group: 'aegean', kind: 'polity', coords: [22.720, 37.634],
    note: 'An independent power in the northeastern Peloponnese and a longstanding rival of Sparta.',
    source: thucydides(5, 47), sourceLabel: 'Thucydides, History 5.47',
    chronology: [
      phase(before, 'Argos allied with Athens, Elis and Mantinea in 420 BCE. The Spartans defeated the coalition at Mantinea in 418 BCE.', thucydides(5, 74), 'Thucydides, History 5.74–81'),
      phase(during, 'Argos remained a separate polis in a Peloponnese containing a range of alliances. Xenophon’s account identifies Spartan, Achaean and Arcadian contingents within Cyrus’s army.', anabasis(6, 2), 'Xenophon, Anabasis 6.2.9–13'),
      phase(after, 'Argos joined the coalition against Sparta in the Corinthian War. The removal of boundary markers between Corinth and Argos is reported through the eyes of Corinthian opponents.', hellenica(4, 4), 'Xenophon, Hellenica 4.4.1–8'),
    ],
    relatedStops: ['calpe', 'pergamum'], relatedPeople: ['cheirisophus'],
  },
  {
    id: 'megara', name: 'Megara', group: 'aegean', kind: 'polity', coords: [23.343, 37.995],
    note: 'A polis between Attica and Corinth whose merchants and settlers were also connected to the Black Sea.',
    source: anabasis(6, 2), sourceLabel: 'Xenophon, Anabasis 6.2.1',
    chronology: [
      phase(before, 'Megara fought in Sparta’s coalition. Its relationship with neighboring Athens was a point of dispute before the Peloponnesian War.', thucydides(1, 139), 'Thucydides, History 1.139–144'),
      phase(during, 'The Megarian Pasion brought infantry and light troops to Sardis. At Heraclea the army encountered a community Xenophon describes as a colony of Megara.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.3'),
      phase(after, 'The later history of Heraclea shows how a colony developed its own politics. A local Clearchus seized power in the 360s BCE, decades after the death of the Spartan commander of the same name.', diodorus('15E', 81), 'Diodorus, Library of History 15.81'),
    ],
    relatedStops: ['sardis', 'calpe'], relatedPeople: ['cheirisophus', 'xenophon'], relatedPlaces: ['heraclea'],
  },
  {
    id: 'elis', name: 'Elis', group: 'aegean', kind: 'polity', coords: [21.374, 37.894],
    note: 'The Elean polis controlled the sanctuary at Olympia and competed with Sparta over regional authority.',
    source: hellenica(3, 2), sourceLabel: 'Xenophon, Hellenica 3.2.21–31',
    chronology: [
      phase(before, 'Elis allied with Athens, Argos and Mantinea in 420 BCE. The Eleans excluded Sparta from the Olympic festival during a dispute over a fine.', thucydides(5, 49), 'Thucydides, History 5.47–50'),
      phase(during, 'An early fourth-century Spartan campaign challenged Elean control over dependent communities. Xenophon links the conflict to Olympia and to earlier grievances. Its exact dating is debated.', hellenica(3, 2), 'Xenophon, Hellenica 3.2.21–30'),
      phase(after, 'Sparta forced Elis to relinquish dependent settlements. Xenophon later settled at Scillus near Olympia and used part of his share of the expedition’s proceeds to establish a sanctuary there.', anabasis(5, 3), 'Xenophon, Anabasis 5.3.7–13'),
    ],
    relatedStops: ['cotyora', 'pergamum'], relatedPeople: ['xenophon'],
  },
  {
    id: 'arcadia', name: 'Arcadia', group: 'aegean', kind: 'community', coords: [22.37, 37.60],
    note: 'The central Peloponnese was home to multiple Arcadian communities. Their soldiers formed a major part of the expedition.',
    locationNote: 'Broad regional anchor in central Arcadia.',
    source: anabasis(6, 2), sourceLabel: 'Xenophon, Anabasis 6.2',
    chronology: [
      phase(before, 'Arcadian cities did not share one foreign policy. At Mantinea in 418 BCE, the Mantineans and other Arcadians fought on different sides.', thucydides(5, 67), 'Thucydides, History 5.64–74'),
      phase(during, 'Xenias and Sophaenetus led contingents at Sardis. At Heraclea, Arcadian and Achaean soldiers formed their own division and elected ten commanders.', anabasis(6, 2), 'Xenophon, Anabasis 6.2.9–13'),
      phase(after, 'A broader Arcadian federation emerged in the political upheaval after Sparta’s defeat at Leuctra in 371 BCE. Rivalries among its cities persisted.', hellenica(6, 5), 'Xenophon, Hellenica 6.5.1–12'),
    ],
    relatedStops: ['sardis', 'calpe'], relatedPeople: ['xenophon', 'cheirisophus'], relatedPlaces: ['achaea', 'heraclea'],
  },
  {
    id: 'achaea', name: 'Achaea', group: 'aegean', kind: 'community', coords: [21.99, 38.24],
    note: 'The north coast of the Peloponnese was home to Achaean cities. Achaean soldiers held commands and also organized together within the expedition.',
    locationNote: 'Regional anchor on the south shore of the Gulf of Corinth.',
    source: anabasis(6, 2), sourceLabel: 'Xenophon, Anabasis 6.2',
    chronology: [
      phase(before, 'Achaea contained multiple city communities with strong regional ties. The institutional details of the early confederacy remain uncertain.', 'https://academic.oup.com/edited-volume/61673/chapter-abstract/548065069', 'Oxford Classical Dictionary, Achaean Confederacy'),
      phase(during, 'Socrates the Achaean brought troops to Sardis. After his death, the army elected another Achaean, Xanthicles. Achaeans and Arcadians later voted to form a separate division at Heraclea.', anabasis(3, 1), 'Xenophon, Anabasis 3.1.47'),
      phase(after, 'Achaean forces were active in regional warfare in the 390s BCE. The far larger league familiar from the Hellenistic period developed much later.', hellenica(4, 6), 'Xenophon, Hellenica 4.6.1–2'),
    ],
    relatedStops: ['sardis', 'great-zab', 'calpe'], relatedPeople: ['xenophon'], relatedPlaces: ['arcadia', 'heraclea'],
  },
  {
    id: 'thessaly', name: 'Thessaly', group: 'aegean', kind: 'community', coords: [22.17, 39.50],
    note: 'The Thessalian plain contained competing cities and aristocratic networks. Their rivalries helped Cyrus assemble troops.',
    locationNote: 'Regional anchor in the central plain. The map shows no united Thessalian frontier for 401 BCE.',
    source: anabasis(1, 1), sourceLabel: 'Xenophon, Anabasis 1.1.10',
    chronology: [
      phase(before, 'Near the end of the Peloponnesian War, Lycophron of Pherae defeated opponents including Larissaeans in a bid for wider control.', hellenica(2, 3), 'Xenophon, Hellenica 2.3.4'),
      phase(during, 'Cyrus lent money and troops to his Thessalian guest-friend Aristippus, then called some of the men east. Menon brought a contingent to join Cyrus on the march.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.1–6'),
      phase(after, 'Jason of Pherae later compelled Pharsalus to come to terms and gained leadership of a more united Thessaly in the 370s BCE. That period of unity was brief.', hellenica(6, 1), 'Xenophon, Hellenica 6.1.2–19'),
    ],
    relatedStops: ['sardis', 'tarsus', 'cunaxa'], relatedPeople: ['menon', 'cyrus'], relatedPlaces: ['larissa'],
  },
  {
    id: 'larissa', name: 'Larissa, Thessaly', shortLabel: 'Larissa', group: 'aegean', kind: 'polity', coords: [22.416, 39.635],
    note: 'A Thessalian city on the Peneios. Diodorus associates Menon with Larissa.',
    source: diodorus('14B', 19), sourceLabel: 'Diodorus, Library of History 14.19.8',
    chronology: [
      phase(before, 'The low hill near the river served as Larissa’s acropolis. The wider plain supported a powerful landed elite and competition among neighboring cities.', 'https://topostext.org/place/396224PLar', 'ToposText, Larissa'),
      phase(during, 'Diodorus names Menon of Larissa as the Thessalian commander. Xenophon describes his Thessalian affiliation without identifying his city in the recruitment passage.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.6'),
      phase(after, 'Larissa and other Thessalian cities harassed Agesilaus on his return from Asia during the Corinthian War, aligning with Boeotia against Sparta.', hellenica(4, 3), 'Xenophon, Hellenica 4.3.1–9'),
    ],
    relatedStops: ['tarsus', 'cunaxa'], relatedPeople: ['menon'], relatedPlaces: ['thessaly'],
  },
  {
    id: 'macedon', name: 'Kingdom of Macedon', shortLabel: 'Macedon', group: 'aegean', kind: 'territory', coords: [22.45, 40.84],
    note: 'Archelaus I ruled a northern kingdom rooted in the Thermaic Gulf and the plains around it. Roads, armies and court patronage strengthened royal power before a succession crisis.',
    locationNote: 'Generalized political extent around 401 BCE. Evidence for the degree of royal authority varies across the uplands and coastal cities.',
    source: thucydides(2, 100), sourceLabel: 'Thucydides, History 2.99–100',
    chronology: [
      phase(before, 'Thucydides distinguishes Lower Macedonian royal holdings from allied upland peoples governed by their own kings. The kingdom also negotiated the shifting pressures of Athens, Olynthus and Thrace.', thucydides(2, 99), 'Thucydides, History 2.95–100'),
      phase(during, 'Thucydides credits Archelaus with roads, fortifications and military improvements. Archaeologists debate whether the royal administrative center moved from Aigai to Pella under Archelaus or under Amyntas III.', pella, 'Hellenic Ministry of Culture, Pella'),
      phase(after, 'After Archelaus died around 399 BCE, the young Orestes succeeded him. Diodorus says that his guardian Aeropus killed him and took the throne. Royal succession remained unsettled.', diodorus('14C', 37), 'Diodorus, Library of History 14.37.6'),
    ],
    relatedStops: [], relatedPeople: ['archelaus'], relatedPlaces: ['aigai', 'pella', 'olynthus', 'odrysian-thrace'],
  },
  {
    id: 'aigai', name: 'Aigai', group: 'aegean', kind: 'site', coords: [22.3197, 40.4714],
    note: 'The early Macedonian royal center and burial landscape near modern Vergina, at the foothills of the Pierian range.',
    source: aigai, sourceLabel: 'Hellenic Ministry of Culture, Aigai',
    chronology: [
      phase(before, 'Aigai held an important position on a route connecting Macedonia and southern Greece. Its extensive cemeteries preserve evidence of elite life before the period of the expedition.', 'https://whc.unesco.org/en/list/780/', 'UNESCO, Archaeological Site of Aigai'),
      phase(during, 'Archelaus’s court attracted artists and poets from the Greek world. Aigai remained a royal place as the administrative center began to shift toward Pella, although the exact date is disputed.', aigai, 'Hellenic Ministry of Culture, Aigai'),
      phase(after, 'Aigai retained its dynastic importance as a cemetery and ceremonial center. The surviving monumental palace is later than the period of Cyrus and Archelaus.', 'https://whc.unesco.org/en/list/780/', 'UNESCO, Archaeological Site of Aigai'),
    ],
    relatedStops: [], relatedPeople: ['archelaus'], relatedPlaces: ['macedon', 'pella'],
  },
  {
    id: 'pella', name: 'Pella', group: 'aegean', kind: 'site', coords: [22.519, 40.756],
    note: 'Pella became Macedon’s administrative center near the coast. The chronology of the move from Aigai spans the turn of the fourth century.',
    source: pella, sourceLabel: 'Hellenic Ministry of Culture, Pella',
    chronology: [
      phase(before, 'At the time of Sitalces’s invasion in 429 BCE, Thucydides names Pella among the places reached by the Thracian army.', thucydides(2, 100), 'Thucydides, History 2.100'),
      phase(during, 'One reconstruction places the move of the royal center in Archelaus’s reign. Another places it under Amyntas III, after Archelaus’s death. Pella’s palace remains largely reflect later development.', pella, 'Hellenic Ministry of Culture, Pella'),
      phase(after, 'Pella was a center of royal government and patronage through the later Macedonian and Hellenistic periods, with a large palace and planned urban districts.', pella, 'Hellenic Ministry of Culture, Pella'),
    ],
    relatedStops: [], relatedPeople: ['archelaus'], relatedPlaces: ['macedon', 'aigai', 'olynthus'],
  },
  {
    id: 'olynthus', name: 'Olynthus and the Chalcidians', shortLabel: 'Olynthus', group: 'aegean', kind: 'polity', coords: [23.353, 40.295],
    note: 'A growing center on the Chalcidian peninsula, east of Macedon. The marker locates Olynthus rather than drawing a line around its shifting alliances.',
    source: olynthus, sourceLabel: 'Hellenic Ministry of Culture, Olynthus',
    chronology: [
      phase(before, 'In 432 BCE, communities allied against Athens moved inland to Olynthus, with encouragement from the Macedonian king Perdiccas.', thucydides(1, 58), 'Thucydides, History 1.58'),
      phase(during, 'Olynthus was an important regional center. The Chalcidian federation’s scale and membership are clearer in the sources for the following decades.', 'https://perseus-aa.github.io/items/aa_3949.html', 'Perseus Art and Archaeology, Olynthus'),
      phase(after, 'As the federation grew, neighboring cities appealed to Sparta. Olynthus remained a regional power until Philip II destroyed it in 348 BCE.', olynthus, 'Hellenic Ministry of Culture, Olynthus'),
    ],
    relatedStops: [], relatedPeople: [], relatedPlaces: ['macedon', 'pella', 'odrysian-thrace'],
  },
  {
    id: 'odrysian-thrace', name: 'Odrysian Kingdom', shortLabel: 'Odrysians', group: 'aegean', kind: 'territory', coords: [25.8, 42.42],
    note: 'Odrysian rulers drew tribute and support from parts of Thrace. Xenophon describes overlapping and sometimes rival claims among kings and coastal rulers.',
    locationNote: 'Generalized zone of Odrysian influence. Seuthes’s claims in southeastern Thrace were one part of this wider picture.',
    source: anabasis(7, 2), sourceLabel: 'Xenophon, Anabasis 7.2.31–34',
    chronology: [
      phase(before, 'Thucydides identifies Teres as the founder of a large Odrysian kingdom and notes that many Thracians remained independent. His son Sitalces could muster troops across a wide area.', thucydides(2, 29), 'Thucydides, History 2.29'),
      phase(during, 'Seuthes told the army he wanted to recover the domain of his father Maesades. He sought soldiers and supplies from Medocus and hired the veterans to support his claim.', anabasis(7, 2), 'Xenophon, Anabasis 7.2.31–34'),
      phase(after, 'The Athenian admiral Thrasybulus later reconciled Seuthes and the Odrysian king whom Xenophon calls Amedocus. He allied with both to strengthen Athens’s position on the Thracian coast.', hellenica(4, 8), 'Xenophon, Hellenica 4.8.25–27'),
    ],
    relatedStops: ['byzantium', 'salmydessus'], relatedPeople: ['seuthes', 'xenophon'], relatedPlaces: ['thracian-coast', 'macedon'],
  },
  {
    id: 'thracian-coast', name: 'Southeastern Thrace', shortLabel: 'SE Thrace', group: 'aegean', kind: 'community', coords: [27.76, 41.66],
    note: 'The coast near the Bosporus was a meeting place for Thracian communities, Greek ports and competing rulers. The army spent its last winter there in Seuthes’s service.',
    locationNote: 'Regional anchor west of Salmydessus. Political claims and several places in Book VII are difficult to locate.',
    source: anabasis(7, 5), sourceLabel: 'Xenophon, Anabasis 7.5',
    chronology: [
      phase(before, 'Thucydides describes tribute from some Greek coastal cities to Odrysian rulers alongside local Thracian authority inland. The different arrangements across the coast cannot be reconstructed as one border.', thucydides(2, 97), 'Thucydides, History 2.97'),
      phase(during, 'Xenophon describes campaigning through snow, taking supplies and captives and reaching Salmydessus, where shipwrecks were frequent. That account is from the soldiers’ side of Seuthes’s struggle for control.', anabasis(7, 4), 'Xenophon, Anabasis 7.4–5'),
      phase(after, 'Pay became a serious dispute. Spartan agents offered the soldiers employment in Asia, and their transfer gave them an alternative to remaining in Thrace.', anabasis(7, 7), 'Xenophon, Anabasis 7.6–7'),
    ],
    relatedStops: ['byzantium', 'salmydessus', 'pergamum'], relatedPeople: ['seuthes', 'xenophon', 'thibron'], relatedPlaces: ['odrysian-thrace', 'byzantium-straits'],
  },
  {
    id: 'byzantium-straits', name: 'Byzantium and the Bosporus', shortLabel: 'Byzantium', group: 'aegean', kind: 'polity', coords: [28.98, 41.01],
    note: 'The port on the European side of the Bosporus controlled a passage between the Black Sea and the Aegean. Its position mattered as much to merchants as to armies.',
    source: anabasis(7, 1), sourceLabel: 'Xenophon, Anabasis 7.1',
    chronology: [
      phase(before, 'Athens besieged Byzantium near the end of the Peloponnesian War. While the Spartan governor Clearchus sought money from Pharnabazus, a faction in the city helped the Athenians take it.', hellenica(1, 3), 'Xenophon, Hellenica 1.3.14–22'),
      phase(during, 'Spartan officers again controlled the crossing when the veterans reached the strait. Pharnabazus wanted them out of his Asian province, and Anaxibius promised them pay to cross. The promise did not hold.', anabasis(7, 1), 'Xenophon, Anabasis 7.1.1–25'),
      phase(after, 'During the Corinthian War, the Athenian Thrasybulus secured influence in Byzantium and sold the right to collect a tithe on ships arriving from the Black Sea.', hellenica(4, 8), 'Xenophon, Hellenica 4.8.25–28'),
    ],
    relatedStops: ['calpe', 'byzantium', 'salmydessus'], relatedPeople: ['anaxibius', 'pharnabazus', 'clearchus', 'xenophon'],
    relatedPlaces: ['sparta', 'athens', 'thracian-coast', 'sinope'],
  },
  {
    id: 'ionia', name: 'Ionia', group: 'aegean', kind: 'community', coords: [27.08, 38.25],
    note: 'The Greek-speaking cities on the west coast of Anatolia had distinct local governments and changing relationships with Persian officials.',
    locationNote: 'Regional anchor near the coast. Individual cities and inland authorities had different relationships with the king.',
    source: iranica('greece-i'), sourceLabel: 'Encyclopaedia Iranica, Greco-Persian Political Relations',
    chronology: [
      phase(before, 'The Ionian Revolt of 499–494 BCE followed the extension of Persian rule in western Anatolia. Later Athenian rule and renewed Persian influence reshaped the coastal cities.', iranica('ionian-revolt'), 'Encyclopaedia Iranica, Ionian Revolt'),
      phase(during, 'Xenophon says many cities supported Cyrus against Tissaphernes. Miletus was an exception. Its exiles and the struggle for control gave Cyrus a reason to assemble troops before the inland march.', anabasis(1, 1), 'Xenophon, Anabasis 1.1.6–7'),
      phase(after, 'When Tissaphernes sought control of the cities after Cunaxa, they asked Sparta for aid. The King’s Peace in 386 BCE acknowledged Artaxerxes’ claim to the cities of Asia.', hellenica(5, 1), 'Xenophon, Hellenica 5.1.29–31'),
    ],
    relatedStops: ['sardis', 'pergamum'], relatedPeople: ['cyrus', 'tissaphernes', 'thibron'], relatedPlaces: ['miletus-ionia', 'ephesus', 'sardis-lydia', 'achaemenid-empire'],
  },
  {
    id: 'miletus-ionia', name: 'Miletus', group: 'aegean', kind: 'polity', coords: [27.28, 37.53],
    note: 'A major Ionian harbor and the mother city of Sinope in Xenophon’s account. A struggle over its exiles helped Cyrus recruit.',
    source: anabasis(1, 1), sourceLabel: 'Xenophon, Anabasis 1.1.6–11',
    chronology: [
      phase(before, 'Miletus led the Ionian Revolt and fell to Persian forces in 494 BCE. Its maritime connections extended into the Black Sea.', iranica('ionian-revolt'), 'Encyclopaedia Iranica, Ionian Revolt'),
      phase(during, 'Tissaphernes acted against Milesians he suspected of changing allegiance. Cyrus promised to restore the exiles he had received and called the troops besieging the town to join his expedition.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.1–2'),
      phase(after, 'The army later encountered Sinope and its colonial network on the Black Sea. The peace of 386 BCE placed Miletus, along with other Greek cities in Asia, within the Persian king’s sphere.', hellenica(5, 1), 'Xenophon, Hellenica 5.1.29–31'),
    ],
    relatedStops: ['sardis', 'cotyora'], relatedPeople: ['cyrus', 'tissaphernes'], relatedPlaces: ['ionia', 'sinope'],
  },
  {
    id: 'ephesus', name: 'Ephesus', group: 'aegean', kind: 'polity', coords: [27.364, 37.949],
    note: 'An Ionian harbor and the site of Artemis’s sanctuary. Diodorus makes it a meeting point for the fleets supporting Cyrus.',
    locationNote: 'The marker is near the Artemision, the sanctuary beside the Classical settlement. The better-known later city is farther west.',
    source: diodorus('14B', 19), sourceLabel: 'Diodorus, Library of History 14.19.4–6',
    chronology: [
      phase(before, 'The harbor and the sanctuary of Artemis made Ephesus a major Ionian center. The temple’s location belongs to an earlier urban setting than the Hellenistic and Roman ruins commonly visited today.', 'https://whc.unesco.org/en/list/1018/', 'UNESCO, Ephesus'),
      phase(during, 'Diodorus says Spartan ships joined Cyrus’s admiral at Ephesus. The combined fleets sailed toward Cilicia while Cyrus’s army marched inland from Sardis.', diodorus('14B', 19), 'Diodorus, Library of History 14.19.4–6'),
      phase(after, 'Agesilaus used Ephesus as a training and provisioning base in his campaign against Persian governors. The place again linked a campaign in Asia to resources from across the Aegean.', hellenica(3, 4), 'Xenophon, Hellenica 3.4.16–19'),
    ],
    relatedStops: ['sardis', 'tarsus', 'pergamum'], relatedPeople: ['xenophon', 'proxenus', 'cyrus'], relatedPlaces: ['ionia', 'miletus-ionia'],
  },
  {
    id: 'sardis-lydia', name: 'Sardis and Lydia', shortLabel: 'Sardis', group: 'aegean', kind: 'polity', coords: [28.04, 38.49],
    note: 'The former Lydian royal capital was an Achaemenid administrative center whose connections brought together Cyrus’s Asian levies, coastal contacts and Greek recruits.',
    source: sardis, sourceLabel: 'Archaeological Exploration of Sardis, Lydian and Persian Sardis',
    chronology: [
      phase(before, 'Sardis was the center of Croesus’s kingdom. After the Persian conquest in the sixth century BCE, it remained a provincial capital and a place where Lydian and Persian institutions met.', sardis, 'Archaeological Exploration of Sardis, Lydian and Persian Sardis'),
      phase(during, 'Cyrus used his command in western Anatolia to assemble contingents at Sardis. He presented the expedition as a campaign against the Pisidians, while Tissaphernes warned the king about the size of his force.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.1–6'),
      phase(after, 'Sardis stayed at the center of a contested frontier. In 395 BCE Agesilaus attacked the district and defeated Persian cavalry near the Pactolus. Tissaphernes fell from royal favor after the campaign.', hellenica(3, 4), 'Xenophon, Hellenica 3.4.20–26'),
    ],
    relatedStops: ['sardis', 'tarsus', 'pergamum'], relatedPeople: ['cyrus', 'tissaphernes', 'xenophon', 'proxenus', 'clearchus', 'lysander', 'parysatis'],
    relatedPlaces: ['ionia', 'miletus-ionia', 'ephesus', 'tarsus-cilicia', 'achaemenid-empire'],
  },
  {
    id: 'tarsus-cilicia', name: 'Tarsus and Cilicia', shortLabel: 'Tarsus', group: 'west-asia', kind: 'polity', coords: [34.89, 36.92],
    note: 'The prosperous city on the Cydnus was the seat of Cilicia’s local ruler. Control of the mountain passes and coastal plain made his cooperation important to Cyrus.',
    source: cilicia, sourceLabel: 'Encyclopaedia Iranica, Cilicia',
    chronology: [
      phase(before, 'The Persian court governed Cilicia through local rulers known by the name or title Syennesis. The region supplied horses and tribute, and controlled routes between Anatolia and Syria.', cilicia, 'Encyclopaedia Iranica, Cilicia'),
      phase(during, 'Epyaxa carried messages and helped bring Cyrus and Syennesis together. After troops plundered part of Tarsus and its palace, the ruler provided money in exchange for assurances against further plunder.', anabasis(1, 2), 'Xenophon, Anabasis 1.2.12–27'),
      phase(after, 'The royal court began appointing satraps in Cilicia. The plain and ports became important staging grounds for Persian operations in the Aegean and against Cyprus.', cilicia, 'Encyclopaedia Iranica, Cilicia'),
    ],
    relatedStops: ['tarsus', 'thapsacus'], relatedPeople: ['epyaxa', 'cyrus', 'menon', 'artaxerxes'],
    relatedPlaces: ['sardis-lydia', 'thapsacus-euphrates', 'salamis-cyprus', 'achaemenid-empire'],
  },
  {
    id: 'thapsacus-euphrates', name: 'Thapsacus and the Euphrates', shortLabel: 'Thapsacus', group: 'west-asia', kind: 'site', coords: [38.12, 35.95],
    note: 'A major crossing between Syria and Mesopotamia. Here Cyrus made the real aim of the campaign explicit to the Greek commanders.',
    locationNote: 'The point marks the Euphrates bend near Meskene, one proposal among several. The ancient city’s precise site is disputed.',
    source: thapsacus, sourceLabel: 'R. D. Barnett, Xenophon and the Wall of Media',
    chronology: [
      phase(before, 'The Euphrates separated the Syrian approaches from the road into Mesopotamia. Settlements with boats and access to the river provided strategic crossings. Xenophon describes boats as the usual means of crossing at Thapsacus.', anabasis(1, 4), 'Xenophon, Anabasis 1.4.11–18'),
      phase(during, 'Cyrus told his commanders that he was marching against Artaxerxes. Menon took his troops across while others debated pay and whether to continue. Xenophon reports that the army crossed on foot after the boats were destroyed.', anabasis(1, 4), 'Xenophon, Anabasis 1.4.11–18'),
      phase(after, 'Arrian places Alexander’s crossing of the Euphrates at Thapsacus in 331 BCE. His account describes bridges of boats, illustrating the crossing’s continuing strategic value.', 'https://en.wikisource.org/wiki/The_Anabasis_of_Alexander/Book_III/Chapter_VII', 'Arrian, Anabasis of Alexander 3.7'),
    ],
    relatedStops: ['tarsus', 'thapsacus', 'cunaxa'], relatedPeople: ['cyrus', 'menon', 'artaxerxes', 'parysatis'],
    relatedPlaces: ['tarsus-cilicia', 'achaemenid-empire', 'upper-tigris-assyria'],
  },
  {
    id: 'upper-tigris-assyria', name: 'Upper Tigris and Assyria', shortLabel: 'Upper Tigris', group: 'west-asia', kind: 'community', coords: [43.15, 36.36],
    note: 'Ruins of Assyrian capitals stood amid an inhabited river landscape. The army passed their walls while retreating north under pressure.',
    locationNote: 'The marker uses the usual identification of Xenophon’s Mespila with Nineveh near modern Mosul. Larisa is usually identified with Kalhu, modern Nimrud.',
    source: anabasis(3, 4), sourceLabel: 'Xenophon, Anabasis 3.4.6–12',
    chronology: [
      phase(before, 'Neo-Assyrian kings built their capitals at Kalhu and then Nineveh. A coalition sacked Nineveh in 612 BCE as the Assyrian Empire broke apart. The former capitals and their hinterlands followed different paths afterward.', nineveh, 'Metropolitan Museum of Art, Nineveh'),
      phase(during, 'Xenophon describes massive walls at Larisa and Mespila and repeats stories about how the cities fell. Archaeology helps identify the places and distinguish those stories from the history of the Assyrian collapse.', 'https://oracc2.museum.upenn.edu/nimrud/ancientkalhu/thecity/latekalhu/index.html', 'ORACC, Kalhu in the post-Assyrian period'),
      phase(after, 'The site continued to see occupation and activity, with evidence into the Parthian and Sasanian periods. The later settlement had a very different scale from the Assyrian capital.', nineveh, 'Metropolitan Museum of Art, Nineveh'),
    ],
    relatedStops: ['great-zab', 'mespila', 'carduchian-mountains'], relatedPeople: ['xenophon'],
    relatedPlaces: ['achaemenid-empire', 'carduchian-country'],
  },
  {
    id: 'carduchian-country', name: 'Carduchian Country', shortLabel: 'Carduchian Country', group: 'west-asia', kind: 'community', coords: [42.40, 37.39],
    note: 'Mountain villages north of the Upper Tigris controlled their own passes. The Greeks forced a route through as residents resisted from the heights.',
    locationNote: 'Representative upland anchor. The route, local boundaries and proposed links to modern ethnic names remain uncertain.',
    source: gordyene, sourceLabel: 'Encyclopaedia Iranica, Gordyene',
    chronology: [
      phase(before, 'The written record of these upland communities before the expedition is sparse. Xenophon gives the earliest surviving description of people called Carduchians and depicts villages with livestock, crops and stores.', iranica('Carduchi-latin-form-of-greek-kardokhoi'), 'Encyclopaedia Iranica, Carduchi'),
      phase(during, 'The Greeks hoped for safe passage because the Carduchians resisted the king. Villagers withdrew to higher ground, and fighting over paths and supplies continued for seven days, as far as the Centrites.', anabasis(4, 1), 'Xenophon, Anabasis 4.1–4.3'),
      phase(after, 'Later writers use names such as Gordyene and describe a region that moved among larger powers. The relationships among ancient names, political territories and later identities are debated.', gordyene, 'Encyclopaedia Iranica, Gordyene'),
    ],
    relatedStops: ['mespila', 'carduchian-mountains', 'armenian-highlands'], relatedPeople: ['xenophon', 'cheirisophus'],
    relatedPlaces: ['upper-tigris-assyria', 'armenian-uplands'],
  },
  {
    id: 'armenian-uplands', name: 'Armenian Uplands', shortLabel: 'Armenian Uplands', group: 'west-asia', kind: 'community', coords: [41.64, 39.18],
    note: 'This highland province linked the upper Euphrates, Tigris and Araxes basins. Local villages and imperial commanders shaped the Greeks’ crossing.',
    locationNote: 'Broad highland anchor. The camps, divisions of authority and exact frontiers around 401 BCE are uncertain.',
    source: armenia, sourceLabel: 'Encyclopaedia Iranica, Armina',
    chronology: [
      phase(before, 'Darius I’s inscriptions record Armina as a province of the empire and describe campaigns there. The texts reflect imperial claims and campaigns across a large, varied landscape.', armenia, 'Encyclopaedia Iranica, Armina'),
      phase(during, 'Xenophon names Orontas and also describes Tiribazus as governor of Western Armenia. In the villages, the army found houses dug into the ground, livestock, grain and barley beer during a severe winter.', anabasis(4, 5), 'Xenophon, Anabasis 4.4–4.5'),
      phase(after, 'Armenian troops were still part of Persian forces at Gaugamela in 331 BCE. Arrian names a later Orontas among their commanders. Hellenistic dynasties later claimed links to the Achaemenid elite.', armenia, 'Encyclopaedia Iranica, Armina'),
    ],
    relatedStops: ['carduchian-mountains', 'armenian-highlands', 'mount-theches'], relatedPeople: ['xenophon', 'cheirisophus', 'artaxerxes'],
    relatedPlaces: ['carduchian-country', 'colchis', 'achaemenid-empire'],
  },
  {
    id: 'sinope', name: 'Sinope', group: 'west-asia', kind: 'polity', coords: [35.17, 42.02],
    note: 'A major port on the southern Black Sea whose colonial and trading ties helped determine how the army could move west.',
    source: anabasis(5, 6), sourceLabel: 'Xenophon, Anabasis 5.6',
    chronology: [
      phase(before, 'Greek settlement at Sinope developed in the late seventh century BCE. Trade and maritime connections are visible in the archaeology well before the expedition.', sinope, 'Cambridge Archaeological Journal, Ancient Sinope'),
      phase(during, 'Sinope’s envoys warned the Greeks about a land march through Paphlagonia. The army negotiated for sea transport and later elected Cheirisophus as commander while at Sinope’s harbor of Harmene.', anabasis(6, 1), 'Xenophon, Anabasis 6.1.14–32'),
      phase(after, 'The harbor’s agricultural hinterland grew in the fourth century BCE. Archaeology shows a port tying together local production and long-distance exchange as well as older colonial connections.', sinope, 'Cambridge Archaeological Journal, Ancient Sinope'),
    ],
    relatedStops: ['trapezus', 'cotyora', 'calpe'], relatedPeople: ['xenophon', 'cheirisophus'], relatedPlaces: ['miletus-ionia', 'paphlagonia', 'heraclea'],
  },
  {
    id: 'heraclea', name: 'Heraclea Pontica', shortLabel: 'Heraclea', group: 'west-asia', kind: 'polity', coords: [31.34, 41.32],
    note: 'A Black Sea port on the way to the Bosporus. A dispute over money here split the retreating army.',
    source: anabasis(6, 2), sourceLabel: 'Xenophon, Anabasis 6.2.1–16',
    chronology: [
      phase(before, 'Xenophon identifies the city as a colony of Megara in the country of the Mariandynians. Other ancient traditions also give Boeotians a part in its foundation.', 'https://www.ancienthistorybulletin.org/subscribed-users-area/wp-content/uploads/2024/06/Boyd.pdf', 'Bradley Boyd, Clearchus of Heraclea Pontica'),
      phase(during, 'The citizens offered goods as a welcome gift. Some soldiers demanded cash instead. The city closed its gates, and the Arcadian and Achaean soldiers organized a separate division.', anabasis(6, 2), 'Xenophon, Anabasis 6.2.1–16'),
      phase(after, 'Factions in the city struggled for power later in the fourth century. A local man named Clearchus took power in the 360s BCE, decades after the Spartan Clearchus died.', iranica('clearchus-b'), 'Encyclopaedia Iranica, Clearchus of Heraclea'),
    ],
    relatedStops: ['cotyora', 'calpe'], relatedPeople: ['xenophon', 'cheirisophus'], relatedPlaces: ['megara', 'arcadia', 'achaea', 'sinope'],
  },
  {
    id: 'paphlagonia', name: 'Paphlagonia', group: 'west-asia', kind: 'community', coords: [34.59, 41.23],
    note: 'The country inland from the southern Black Sea ports. The army negotiated with Corylas after clashes there.',
    locationNote: 'Representative inland position. Xenophon gives a ruler’s name but does not define the limits of his power.',
    source: anabasis(6, 1), sourceLabel: 'Xenophon, Anabasis 6.1.1–14',
    chronology: [
      phase(before, 'Herodotus includes the Paphlagonians in a tribute district with neighboring peoples. The fiscal grouping gives no precise account of political authority in their coastal and inland communities.', 'https://adfonteslibrary.org/work-herodotus-histories-3-9', 'Herodotus, Histories 3.90'),
      phase(during, 'Sinopean envoys explained the risks of a land crossing. After clashes around the army’s camp, Corylas sent envoys, gifts and an offer of mutual nonaggression.', anabasis(6, 1), 'Xenophon, Anabasis 6.1.1–14'),
      phase(after, 'Fourth-century archaeology around Sinope records stronger links between the port and its hinterland. This economic evidence reveals a changing landscape without fixing the boundaries of Corylas’s domain.', 'https://eprints.whiterose.ac.uk/id/eprint/144983/', 'Rempel and Doonan, Rural hinterlands of the Black Sea'),
    ],
    relatedStops: ['cotyora', 'calpe'], relatedPeople: ['xenophon'], relatedPlaces: ['sinope'],
  },
  {
    id: 'colchis', name: 'Colchis', group: 'west-asia', kind: 'community', coords: [41.76, 42.15],
    note: 'The eastern Black Sea was home to Colchian communities and connected ports. Xenophon encounters people he calls Colchians much farther southwest around Trapezus.',
    locationNote: 'Regional anchor in the Colchis Lowlands. The map also shows the coastal approach to Trapezus, where Xenophon places Colchian communities.',
    source: pontic, sourceLabel: 'Brennan and Tuplin, Theches',
    chronology: [
      phase(before, 'Archaeological work at Vani and elsewhere reveals elite burial, craft production and Black Sea exchange well before the fourth century BCE.', 'https://whc.unesco.org/en/tentativelists/5235/', 'UNESCO, Vani archaeological site'),
      phase(during, 'Xenophon describes a fight with Colchians before the Greeks reached Trapezus. He calls the city a colony of Sinope in Colchian country and reports both dealings and violent encounters in its hinterland.', anabasis(4, 8), 'Xenophon, Anabasis 4.8.8–24'),
      phase(after, 'Fourth-century evidence from the eastern Black Sea records continuing exchanges around ports and inland settlements. Greek texts and material finds register different aspects of those relationships.', 'https://whc.unesco.org/en/tentativelists/5235/', 'UNESCO, Vani archaeological site'),
    ],
    relatedStops: ['mount-theches', 'trapezus'], relatedPeople: ['xenophon'], relatedPlaces: ['armenian-uplands', 'sinope'],
  },
  {
    id: 'achaemenid-empire', name: 'Achaemenid Empire', group: 'west-asia', kind: 'territory', coords: [51.2, 32.6],
    note: 'A vast empire led by Artaxerxes II, with royal officials, hereditary power and local regimes. Cyrus’s bid for the throne was one of several overlapping struggles.',
    locationNote: 'Generalized imperial extent around 401 BCE. Internal authority differed by place and was contested in parts of the empire.',
    source: achaemenid, sourceLabel: 'Encyclopaedia Iranica, Artaxerxes II',
    chronology: [
      phase(before, 'Darius II entrusted Cyrus with command in western Anatolia. Cyrus helped finance Sparta against Athens while building relationships with Greek commanders and communities.', iranica('greece-i'), 'Encyclopaedia Iranica, Greco-Persian Political Relations'),
      phase(during, 'Cyrus gathered an army in the west and advanced toward Babylonia. He died at Cunaxa, and Artaxerxes kept the throne. Authorities across the empire dealt with the survivors in different ways.', anabasis(1, 8), 'Xenophon, Anabasis 1.8'),
      phase(after, 'Persian officials used fleets and diplomacy as well as military force. The King’s Peace of 386 BCE recognized Artaxerxes’ claim to the Greek cities of Asia and set terms for the Greek states.', hellenica(5, 1), 'Xenophon, Hellenica 5.1.29–31'),
    ],
    relatedStops: ['sardis', 'cunaxa', 'great-zab', 'pergamum'], relatedPeople: ['artaxerxes', 'cyrus', 'tissaphernes', 'pharnabazus', 'parysatis'], relatedPlaces: ['sardis-lydia', 'tarsus-cilicia', 'thapsacus-euphrates', 'armenian-uplands', 'ionia', 'egypt-in-revolt', 'salamis-cyprus'],
  },
  {
    id: 'salamis-cyprus', name: 'Salamis, Cyprus', group: 'west-asia', kind: 'polity', coords: [33.90, 35.18],
    note: 'Evagoras ruled Salamis as one of several Cypriot kings. His diplomacy linked the island to Athens, Egypt and the Persian court.',
    source: cyprus, sourceLabel: 'Encyclopaedia Iranica, Cyprus in the Achaemenid Period',
    chronology: [
      phase(before, 'The Persian kings usually ruled Cyprus through local kingdoms. Isocrates claims Evagoras regained a throne that had been taken by a Phoenician ruler, in a speech honoring Evagoras.', cyprus, 'Encyclopaedia Iranica, Cyprus in the Achaemenid Period'),
      phase(during, 'Evagoras was strengthening Salamis and maintained ties with Athens. After Athens’s defeat, Conon took refuge in Cyprus and later entered Persian service.', hellenica(2, 1), 'Xenophon, Hellenica 2.1.28–29'),
      phase(after, 'Evagoras later went to war with Artaxerxes and made common cause with the Egyptian king Acoris. The settlement left him in Salamis and restored the Persian claim to tribute.', cyprus, 'Encyclopaedia Iranica, Cyprus in the Achaemenid Period'),
    ],
    relatedStops: [], relatedPeople: ['artaxerxes', 'pharnabazus'], relatedPlaces: ['athens', 'egypt-in-revolt', 'achaemenid-empire'],
  },
  {
    id: 'egypt-in-revolt', name: 'Egypt in revolt', group: 'africa', kind: 'community', coords: [30.77, 30.96],
    note: 'Amyrtaeus established power in the Nile Delta as Darius II’s reign ended. Evidence for the transition varies across Egypt.',
    locationNote: 'Representative point in the Nile Delta. Power did not change hands everywhere at once.',
    source: egypt, sourceLabel: 'Cambridge Ancient History, Egypt 404–332 BC',
    chronology: [
      phase(before, 'Egypt became part of the Persian Empire under Cambyses in 525 BCE. Persian rule nevertheless preserved many Egyptian institutions and never went uncontested.', 'https://www.metmuseum.org/essays/egypt-in-the-late-period-ca-712-332-b-c', 'Metropolitan Museum of Art, Egypt in the Late Period'),
      phase(during, 'Amyrtaeus held the Delta around 404 BCE. Documents still recognized Artaxerxes II at Elephantine in 401 BCE, showing that the transition was uneven.', egypt, 'Cambridge Ancient History, Egypt 404–332 BC'),
      phase(after, 'Egypt remained independent under several dynasties and at times backed other opponents of Persian rule. Artaxerxes III reconquered it in 343 BCE.', 'https://www.metmuseum.org/essays/egypt-in-the-late-period-ca-712-332-b-c', 'Metropolitan Museum of Art, Egypt in the Late Period'),
    ],
    relatedStops: [], relatedPeople: ['artaxerxes'], relatedPlaces: ['achaemenid-empire', 'salamis-cyprus'],
  },
];
