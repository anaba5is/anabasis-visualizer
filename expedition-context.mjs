const anabasis = (book, chapter) =>
  `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${book}/Chapter_${chapter}`;

export const stopCircumstances = {
  sardis: {
    title: 'How Cyrus found recruits',
    text: 'Cyrus drew troops from city garrisons and summoned men already besieging Miletus. He asked Milesian exiles to join him and promised to restore them to their city if he succeeded. For those recruits, the expedition offered a way home.',
    source: anabasis(1, 2),
    sourceLabel: 'Xenophon, Anabasis 1.2.1–3',
  },
  tarsus: {
    title: 'A steep road into Cilicia',
    text: 'A wagon road crossed the mountains into the Cilician plain. Xenophon describes it as so steep that an army could scarcely pass if anyone defended it. Syennesis withdrew from the heights after hearing that Menon had already reached Cilicia and that warships were approaching by sea.',
    source: anabasis(1, 2),
    sourceLabel: 'Xenophon, Anabasis 1.2.21–23',
  },
  thapsacus: {
    title: 'Grain runs short along the Euphrates',
    text: 'After the crossing, the army followed the Euphrates through dry country. Xenophon reports that some pack animals died for lack of fodder. When grain ran short, the only market selling flour or meal was attached to Cyrus’s army, and soldiers fell back on meat.',
    source: anabasis(1, 5),
    sourceLabel: 'Xenophon, Anabasis 1.5.1–6',
  },
  cunaxa: {
    title: 'Dust on the Babylonian plain',
    text: 'Xenophon says the royal army was still out of sight at noon. A pale cloud of dust appeared first. As the troops drew closer, he recalls a dark haze across the plain and then the glint of metal. This is the battle’s opening as seen from Cyrus’s side.',
    source: anabasis(1, 8),
    sourceLabel: 'Xenophon, Anabasis 1.8.1–9',
  },
  'great-zab': {
    title: 'Without a guide or a market',
    text: 'After the generals were seized, the army faced questions that choosing new leaders could only begin to answer. Xenophon asks who would sell the soldiers food, who would guide them home, and how they would cross the rivers between them and Greece.',
    source: anabasis(3, 1),
    sourceLabel: 'Xenophon, Anabasis 3.1.1–3',
  },
  mespila: {
    title: 'A story told about the ruins',
    text: 'Xenophon describes a brick wall on a base of dressed stone. He also passes on a story that a Persian king besieged the city and Zeus helped take it. His account preserves what the soldiers saw alongside a legend about how the city fell.',
    source: anabasis(3, 4),
    sourceLabel: 'Xenophon, Anabasis 3.4.10–12',
  },
  'carduchian-mountains': {
    title: 'Food in abandoned villages',
    text: 'As families fled to the heights, the Greeks found food and bronze vessels in the houses they left behind. Xenophon says the soldiers left the vessels to improve their chances of peaceful passage, while taking the food. His account gives the army’s reasons for seizing those supplies.',
    source: anabasis(4, 1),
    sourceLabel: 'Xenophon, Anabasis 4.1.8–11',
  },
  'armenian-highlands': {
    title: 'Frozen sandals and snow glare',
    text: 'Xenophon describes men holding dark material in front of their eyes against the glare and loosening their sandals at night because the footwear could freeze onto their feet. A patch of ground warmed by a spring gave some exhausted soldiers a place to stop.',
    source: anabasis(4, 5),
    sourceLabel: 'Xenophon, Anabasis 4.5.12–16',
  },
  'mount-theches': {
    title: 'How to place a lost viewpoint',
    text: 'Historians can test proposed ridges against the view of the sea and the onward journey to Trapezus. The guide’s five-day journey is a weak distance clue because the army took time to ravage the country. Several ridges remain plausible.',
    source: 'https://doi.org/10.1017/S0066154623000054',
    sourceLabel: 'Shane Brennan and Christopher Tuplin, Theches: an elusive mountain',
  },
  trapezus: {
    title: 'Assembling a fleet',
    text: 'Cheirisophus sought ships from a Spartan admiral. Meanwhile the Trapezuntians lent a warship to the army. Its commander, Dexippus, sailed away with it, while the Athenian Polycrates used another ship to bring passing vessels into port. Relying on borrowed ships left the army vulnerable to delays and desertion.',
    source: anabasis(5, 1),
    sourceLabel: 'Xenophon, Anabasis 5.1.1–4, 5.1.11–16',
  },
  cotyora: {
    title: 'Who had control of the gates?',
    text: 'Sinope’s envoy accused the soldiers of forcing their way into Cotyora. Xenophon admitted they entered after the town refused to admit the sick. In his defense to the envoy, he said the troops guarded the gates to keep access to the sick men in their own hands.',
    source: anabasis(5, 5),
    sourceLabel: 'Xenophon, Anabasis 5.5.7–13, 5.5.19–21',
  },
  calpe: {
    title: 'What the coast could grow',
    text: 'Xenophon lists wheat, barley, millet, sesame, figs and vines around Calpe, and singles out olives as absent. His account emphasizes fertile soil and populated villages, the very features that made a permanent settlement seem feasible to the soldiers.',
    source: anabasis(6, 4),
    sourceLabel: 'Xenophon, Anabasis 6.4.4–8',
  },
  byzantium: {
    title: 'What happened to the men left behind',
    text: 'Xenophon says the Spartan governor Cleander arranged for sick soldiers to be lodged in city houses. His successor Aristarchus took office with instructions from Anaxibius to sell members of the expedition who remained in Byzantium. Xenophon puts the number sold into slavery at four hundred or more.',
    source: anabasis(7, 2),
    sourceLabel: 'Xenophon, Anabasis 7.2.5–7',
  },
  salmydessus: {
    title: 'A winter on the Thracian lowlands',
    text: 'During Seuthes’s campaign, Xenophon reports that water and wine froze and men suffered frostbite around the ears and nose. He connects the cold to Thracian dress, including fox-skin caps that covered the ears and long cloaks for riders.',
    source: anabasis(7, 4),
    sourceLabel: 'Xenophon, Anabasis 7.4.2–4',
  },
  pergamum: {
    title: 'Hellas and her local contacts',
    text: 'At Pergamum, a woman named Hellas hosted Xenophon and told him where to find the Persian landholder Asidates. She sent her cousin and an associate named Daphnagoras to guide the soldiers. Xenophon’s account gives a local household a decisive role in the army’s last raid.',
    source: anabasis(7, 8),
    sourceLabel: 'Xenophon, Anabasis 7.8.8–12',
  },
};
