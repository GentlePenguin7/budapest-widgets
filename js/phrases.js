// Survival Hungarian. `say` is a rough English sound-alike; stressed syllable in CAPS
// (Hungarian always stresses the first syllable). The 🔊 button uses the phone's own Hungarian voice.

export const PHRASE_GROUPS = [
  {
    title: 'Hello & manners',
    phrases: [
      { hu: 'Szia! / Sziasztok!', say: 'SEE-ya / SEE-yas-tok', en: 'Hi / bye (to one person / to a group). Casual.' },
      { hu: 'Jó napot!', say: 'YOH nah-poht', en: 'Good day. Polite, for shops and staff.' },
      { hu: 'Jó estét!', say: 'YOH esh-tayt', en: 'Good evening.' },
      { hu: 'Köszönöm!', say: 'KUH-suh-nuhm', en: 'Thank you.' },
      { hu: 'Kérem.', say: 'KAY-rem', en: "Please / you're welcome / here you go." },
      { hu: 'Bocsánat!', say: 'BO-chah-not', en: 'Sorry! (bumped into someone)' },
      { hu: 'Elnézést!', say: 'EL-nay-zaysht', en: 'Excuse me (to get attention).' },
      { hu: 'Igen. / Nem.', say: 'EE-gen / nem', en: 'Yes. / No.' },
    ],
  },
  {
    title: 'At the bar',
    phrases: [
      { hu: 'Egy sört kérek.', say: 'edj SHURT kay-rek', en: 'A beer, please.' },
      { hu: 'Két forralt bort kérek.', say: 'kayt FOR-rolt bort kay-rek', en: 'Two mulled wines, please.' },
      { hu: 'Még egyet!', say: 'MAYG edj-et', en: 'One more!' },
      { hu: 'Egészségedre!', say: 'EG-ays-shay-ged-reh', en: 'Cheers! (to one person)' },
      { hu: 'Egészségünkre!', say: 'EG-ays-shay-gewnk-reh', en: 'Cheers! (to all of us)' },
      { hu: 'Finom!', say: 'FEE-nom', en: 'Delicious!' },
    ],
  },
  {
    title: 'Paying & getting around',
    phrases: [
      { hu: 'A számlát, kérem.', say: 'ah SAHM-laht, kay-rem', en: 'The bill, please.' },
      { hu: 'Kártyával fizethetek?', say: 'KAHR-tyah-vol FEE-zet-he-tek', en: 'Can I pay by card?' },
      { hu: 'Mennyibe kerül?', say: 'MEN-nyee-beh keh-rewl', en: 'How much is it?' },
      { hu: 'Hol van a mosdó?', say: 'hol von ah MOSH-doh', en: "Where's the toilet?" },
      { hu: 'Beszél angolul?', say: 'BES-ayl ON-go-lool', en: 'Do you speak English?' },
      { hu: 'Nem értem.', say: 'nem AYR-tem', en: "I don't understand." },
      { hu: 'Segítség!', say: 'SHEG-eet-shayg', en: 'Help!' },
    ],
  },
  {
    title: 'On the menu',
    phrases: [
      { hu: 'forralt bor', say: 'FOR-rolt bor', en: 'Mulled wine. Christmas markets run on it.' },
      { hu: 'pálinka', say: 'PAH-leen-ko', en: 'Fruit brandy. Strong. Sip it.' },
      { hu: 'fröccs', say: 'fruhch', en: 'Wine spritzer (wine + soda water).' },
      { hu: 'lángos', say: 'LAHN-gosh', en: 'Fried dough, usually with sour cream and cheese.' },
      { hu: 'gulyás', say: 'GOO-yahsh', en: 'Goulash. In Hungary it is a soup.' },
      { hu: 'pörkölt / paprikás', say: 'PUR-kuhlt / POP-ree-kahsh', en: 'The stew the world calls goulash. Paprikás has sour cream (usually chicken).' },
      { hu: 'nokedli', say: 'NO-ked-lee', en: 'Little dumplings, the proper side for pörkölt.' },
      { hu: 'hortobágyi palacsinta', say: 'HOR-to-bah-djee PO-lo-cheen-to', en: 'Savoury crêpes with meat in a creamy paprika sauce.' },
      { hu: 'hurka-kolbász', say: 'HOOR-ko KOL-bahs', en: 'Blood sausage and roast sausage, butcher-shop style.' },
      { hu: 'somlói galuska', say: 'SHOM-loh-ee GO-loosh-ko', en: 'Somló trifle: walnut sponge, chocolate sauce, cream, rum.' },
      { hu: 'pogácsa', say: 'PO-gah-cho', en: 'Small salty scone. Perfect with beer.' },
      { hu: 'Unicum', say: 'OO-nee-koom', en: 'The bitter herbal liqueur in the round bottle.' },
      { hu: 'kürtőskalács', say: 'KEWR-tuhsh-ko-lahch', en: 'Chimney cake. Sweet spiral of dough.' },
      { hu: 'csapolt sör', say: 'CHAH-polt shur', en: 'Draught beer.' },
      { hu: 'tojásos galuska tarjával', say: 'TOH-yah-shosh GO-loosh-ko TOR-yah-vol', en: "Egg dumplings with pork neck. Szisi's personal favourite (order it at Parasztkonyha)." },
    ],
  },
];

export const PRONUNCIATION = [
  ['sz', 's'],
  ['s', 'sh'],
  ['cs', 'ch'],
  ['zs', 'zh'],
  ['gy', 'dj'],
  ['ny', 'ny (canyon)'],
  ['a', 'o (hot)'],
  ['á', 'ah'],
  ['ö / ő', 'u (fur)'],
  ['ü / ű', 'ew'],
];

export const LORE =
  'Local lore: many Hungarians still avoid clinking beer glasses. The story goes back to 1849, when Austrian officers toasted the execution of Hungarian generals with beer. Clinking wine or pálinka is fine.';
