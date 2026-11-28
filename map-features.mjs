const physicalNames = 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-physical-labels/';
const satrapies = 'https://www.iranicaonline.org/articles/achaemenid-satrapies/';
const theches = 'https://doi.org/10.1017/S0066154623000054';
const anabasis = (book, ch) => `https://en.wikisource.org/wiki/Anabasis_(Dakyns)/Book_${book}/Chapter_${ch}`;

const geography = {
  'North Atlantic Ocean': ['The northern Atlantic separates eastern North America from Europe and northwestern Africa. The Mediterranean opens onto it through the Strait of Gibraltar.'],
  'South Atlantic Ocean': ['The southern Atlantic lies between South America and Africa. The equator separates its northern and southern basins on this map.'],
  'North Pacific Ocean': ['The northern Pacific lies between East Asia and northwestern North America. The Bering Strait connects it with Arctic waters.'],
  'South Pacific Ocean': ['The southern Pacific stretches from Oceania to western South America. The world atlas marks archaeological sites and communities on both sides of this ocean.'],
  'Indian Ocean': ['Bounded to the north by South Asia, this ocean opens into the Arabian Sea to the northwest and the Bay of Bengal to the northeast.'],
  'Arctic Ocean': ['The polar ocean lies between the northern coasts of Eurasia and North America.'],
  'Southern Ocean': ['The waters around Antarctica connect the southern reaches of the Atlantic, Indian, and Pacific oceans.'],
  'Caspian Sea': ['This inland basin lies east of the Caucasus. Its surface has no natural outlet to the world ocean.'],
  'Red Sea': ['The sea between northeastern Africa and the Arabian Peninsula reaches the Gulf of Aden through the Bab el-Mandeb strait.'],
  'Arabian Sea': ['The northwestern Indian Ocean lies between the Arabian Peninsula and the Indian subcontinent.'],
  'Bay of Bengal': ['The northeastern Indian Ocean lies east of the Indian subcontinent and west of mainland Southeast Asia.'],
  'Caribbean Sea': ['The Caribbean lies between the Central American coast, northern South America, and the Antillean islands.'],
  'Coral Sea': ['This southwestern Pacific basin lies off northeastern Australia, between the continent and several island chains of Oceania.'],
  'Black Sea': ['The Greeks called it the Pontos Euxeinos. In Xenophon’s account, the soldiers first see the sea from a height before reaching the Greek city of Trapezus.', anabasis(4, 7)],
  'Mediterranean Sea': ['Its eastern basin connects the Aegean, the coasts of Cilicia and the Levant, and Egypt. Cyrus’s fleet reached Cilicia while the army approached overland.', anabasis(1, 2)],
  'Aegean Sea': ['The Aegean lies between mainland Greece and western Anatolia. Cyrus’s relations with the cities of the Anatolian coast helped him conceal the preparations for his expedition.', anabasis(1, 1)],
  'Armenia': ['Xenophon names Orontas as ruler of Armenia. The retreat crossed the Armenian highlands in winter, and the relationship between the commands described in the text remains debated.', anabasis(3, 5)],
  'Mesopotamia': ['The region of the Tigris and Euphrates. Cyrus followed the Euphrates toward the Babylonian plain, and the survivors later marched north along the Tigris.', anabasis(3, 4)],
  'Thrace': ['In Book VII the soldiers cross to Thrace and enter the service of Seuthes, who seeks to recover territory once ruled by his father.', anabasis(7, 2)],
  'Babylonia': ['The lower Tigris and Euphrates form the setting for Cyrus’s final approach to Cunaxa. Babylon remained an important center under the Achaemenid kings.', satrapies],
  'Syria': ['Xenophon names a governor, Belesys, and describes the army passing his palace and park before it reached the Euphrates.', anabasis(1, 4)],
  'Cilicia': ['A coastal region south of the Taurus. Syennesis ruled from Tarsus when Cyrus crossed the mountains into the plain.', anabasis(1, 2)],
  'Lydia': ['Sardis was the principal Achaemenid seat in Lydia and the departure point for Cyrus’s army.', satrapies],
  'Phrygia': ['Xenophon describes the march through inland Phrygia and the halt at Celaenae. Hellespontine Phrygia was a distinct command centered at Dascylium.', satrapies],
  'Cappadocia': ['An inland Anatolian region attested in Achaemenid records. The map label indicates its broad setting.', satrapies],
  'Bithynia': ['The army passed along the southern Black Sea coast and considered the merits of the harbor at Calpe, in Bithynia.', anabasis(6, 4)],
  'Colchis': ['Xenophon describes the passage through Colchian country before the soldiers reached Trapezus on the Black Sea coast.', anabasis(4, 8)],
  'Paphlagonia': ['When the soldiers raid Paphlagonia for supplies, Corylas sends envoys to propose an agreement with them.', anabasis(6, 1)],
  'Mysia': ['The final book describes Xenophon reaching Pergamum in Mysia before the remaining troops joined Thibron.', anabasis(7, 8)],
  'Caucasus Mountains': ['The Greater Caucasus extends from the eastern Black Sea toward the Caspian basin. It lies beyond the northern side of the expedition map.'],
  'Taurus Mountains': ['The Taurus separates the Anatolian interior from the Cilician coastal plain. Xenophon describes the steep wagon road used to descend into Cilicia.', anabasis(1, 2)],
  'Zagros Mountains': ['The Zagros rises east of the Mesopotamian plain and runs southeast into Iran. Its western foothills form a transition from the Tigris basin to the Iranian highlands.', 'https://www.cambridge.org/core/books/cambridge-history-of-iran/7373EE2A8C31D3285A8D75CE04D2E0F0?pageNum=1'],
  'Pontic Mountains': ['These ranges run behind the southern Black Sea coast. The exact ridge where the soldiers first saw the sea remains disputed.', theches],
  'Euphrates': ['The expedition reached the Euphrates at Thapsacus, then followed it through dry country toward Babylonia. The location of Thapsacus is debated.', anabasis(1, 4)],
  'Tigris': ['The retreat followed the Tigris north through Mesopotamia. Xenophon describes the ruins known to the soldiers as Larisa and Mespila along this part of the journey.', anabasis(3, 4)],
  'Sea of Marmara': ['This inland sea links the Aegean to the Black Sea through the Hellespont and the Bosporus.'],
  'Bosporus': ['The strait joins the Black Sea and the Sea of Marmara. In Book VII, the soldiers pass from the Asian side to Byzantium.', anabasis(7, 1)],
  'Hellespont': ['Now the Dardanelles, this strait links the Sea of Marmara and the Aegean. The last book mentions Lampsacus on its Asian shore.', anabasis(7, 8)],
  'Maeander': ['The river winds west through Anatolia toward the Aegean. Xenophon places its sources near Celaenae in his account of Cyrus’s march.', anabasis(1, 2)],
  'Pyramus': ['Now generally identified with the Ceyhan, this river crosses the Cilician plain. Xenophon names it among the rivers crossed after Tarsus.', anabasis(1, 4)],
  'Aras': ['The Aras runs east from the Anatolian highlands toward the Kura basin. The line on the map follows its modern course.'],
};

export function geographicNote(name) {
  const record = geography[name];
  if (!record) return undefined;
  const [note, source = physicalNames] = record;
  return { name, note, source, citation: source === physicalNames ? 'Natural Earth geography' : 'Read source' };
}

// Representative axes for picking the mapped ranges at campaign scale.
export const rangeAxes = {
  'Caucasus Mountains': [[38.5, 44.4], [40.8, 43.6], [43.2, 42.8], [46, 42.1], [48.1, 40.9]],
  'Taurus Mountains': [[29.3, 36.8], [31.6, 36.8], [33.2, 36.9], [35.3, 37.5], [37.1, 38.1]],
  'Zagros Mountains': [[44.8, 36.2], [46.8, 34.8], [48.5, 33.3], [50.7, 31.1], [52.9, 29.2]],
  'Pontic Mountains': [[34.2, 41.1], [36.7, 40.4], [38.9, 40.4], [40.7, 40.8], [42.1, 41.1]],
};

export function nearbyMapFeature(point, view, features, radius) {
  let nearest;
  let distance = radius;
  for (const { name, lines } of features) {
    for (const line of lines) {
      let previous;
      for (const coordinate of line) {
        const current = view.locate(coordinate);
        if (current.visible && previous?.visible) {
          const dx = current.x - previous.x;
          const dy = current.y - previous.y;
          const length = dx * dx + dy * dy;
          const t = length ? Math.max(0, Math.min(1, ((point.x - previous.x) * dx + (point.y - previous.y) * dy) / length)) : 0;
          const gap = Math.hypot(point.x - previous.x - t * dx, point.y - previous.y - t * dy);
          if (gap < distance) {
            distance = gap;
            nearest = name;
          }
        }
        previous = current;
      }
    }
  }
  return nearest;
}
