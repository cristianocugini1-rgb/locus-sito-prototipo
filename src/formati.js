// Le schede dei format che si aprono al clic.
// Fonti: Locus_Pitch_stakeholder.pdf (ottobre 2026) e le didascalie dei post Instagram già usate nella cronologia.
// Ogni numero ha la sua fonte: se se ne aggiunge uno, va aggiunta anche quella.
const B = import.meta.env.BASE_URL;
const img = (f) => `${B}img/${f}`;

export const FORMATI = {
  meetup: {
    kicker: 'Il primo sabato del mese',
    title: 'Il Meet Up',
    lead: "La porta d'ingresso di Locus: un appuntamento al mese aperto a tutti.",
    about: "Il Meet Up è l'appuntamento da cui si entra in Locus. Si tiene il primo sabato del mese ed è aperto a tutti. Ci si conosce, si lavora ai tavoli insieme ai soci e chi vuole può restare.",
    cover: img('meetup.jpg'),
    stepsTitle: 'Come funziona',
    steps: [
      ['Ci si conosce', 'Locus si presenta a chi arriva per la prima volta: chi siamo, cosa facciamo, come si partecipa.'],
      ['Si lavora insieme', 'Soci e nuovi arrivati si dividono in tavoli di lavoro e chiudono le attività nella stessa giornata.'],
      ['Si resta', 'Chi vuole può tesserarsi, unirsi ai volontari o proporre un progetto coerente con la missione di Locus.'],
    ],
    quote: "È il passaggio tra chi ci segue e chi costruisce Locus: qui chi arriva da Instagram o da un format entra a far parte della comunità.",
    dates: [
      ['7 novembre 2026', 'Meet Up: Conosci. Incontra. Costruisci.', 'Sala Civica Cittadella, via Antonio Bizzozero 15.'],
    ],
    photos: [img('meetup.jpg'), img('evento-tavoli.jpg'), img('collage-locus.jpg')],
    source: 'Fonte: Locus, presentazione agli stakeholder, ottobre 2026 · post Instagram @locus_parma',
    cta: [['Gli appuntamenti', '#futuro'], ['Tesserati', '#tesserati']],
  },

  bolla: {
    kicker: '150 persone a serata',
    title: 'La Grande Bolla',
    lead: 'Una serata di conversazione per uscire dalla propria bolla, divisa in cinque momenti.',
    about: "La Grande Bolla è una serata di conversazione pensata per uscire dalla propria bolla. Ogni edizione ha un tema. Ci si siede a tavoli misti, con persone che di solito non si incontrano e un facilitatore per ogni tavolo, e si parte da tre posizioni semplificate sul tema. Poi la discussione si sposta sul palco con tre ospiti e un moderatore. Alla fine il microfono passa al pubblico. Si tengono sei edizioni l'anno, con circa 150 persone a serata.",
    cover: img('ospiti-bolla.jpg'),
    stepsTitle: 'Una serata in cinque momenti',
    steps: [
      ['Un tema per sera', ''],
      ['I tavoli', 'Persone che di solito non si incontrano, con un facilitatore per tavolo.'],
      ['Il menù', 'Tre posizioni semplificate da cui partire.'],
      ['Il palco', 'Tre ospiti e un moderatore.'],
      ['Il microfono', 'Passa al pubblico.'],
    ],
    numbers: [
      ['6', "edizioni l'anno"],
      ['150', 'persone a serata'],
      ['1.500', 'presenze in dieci edizioni'],
    ],
    // la cronologia: data, tema, luogo, locandina. Date e luoghi dalle locandine (Drive di Locus, COMUNICAZIONE; il Successo dal post Instagram del 3/12/2026).
    // "Il Bere": la locandina dice 16 gennaio 2024, ma è un giovedì solo nel 2025 e così il Cibo torna l'undicesima (2025 approvato da Cristiano il 21/12).
    // "La Protesta": la cartella del Drive dice 20.09.2025, la locandina 20 novembre 2025 (un giovedì): vale la locandina.
    datesTitle: 'Tutte le edizioni',
    datesNote: 'Tocca una locandina per vederla intera.',
    dates: [
      ['3 ottobre 2024', "L'Intelligenza Artificiale", 'Italia Veloce, via Dalmazia 3. Con Dailab.', img('bolla/2024-10-ai.jpg')],
      ['16 gennaio 2025', 'Il Bere', 'Colonne 28.', img('bolla/2025-01-bere.jpg')],
      ['27 marzo 2025', 'La Felicità', 'Colonne 28.', img('bolla/2025-03-felicita.jpg')],
      ['26 giugno 2025', 'Il Sesso', 'Colonne 28.', img('bolla/2025-06-sesso.jpg')],
      ['24 luglio 2025', 'La Droga', 'Da Avèrt. Con Dailab.', img('bolla/2025-07-droga.jpg')],
      ['23 ottobre 2025', 'I Soldi', 'Colonne 28.', img('bolla/2025-10-soldi.jpg')],
      ['20 novembre 2025', 'La Protesta', 'Colonne 28.', img('bolla/2025-11-protesta.jpg')],
      ['26 febbraio 2026', 'Il Perdono', 'Borgo Santa Brigida 5/A.', img('bolla/2026-02-perdono.jpg')],
      ['23 aprile 2026', 'Libertà', '"Pensati libero. Poi iscriviti." Borgo Santa Brigida 5/a.', img('locandina-liberta.jpg')],
      ['25 giugno 2026', 'Vol. 10: La Bellezza', 'Da Avèrt, al Parco Vero Pellegrini.', img('locandina-bellezza.jpg')],
      ['29 ottobre 2026', 'Vol. 11: Il Cibo', 'Ospiti di The Hub.', img('locandina-cibo.jpg')],
      ['9 dicembre 2026', 'Vol. 12: Il Successo', 'Conquista, equilibrio o trappola? Da The Hub.', img('bolla/2026-12-successo.jpg')],
    ],
    photos: [img('tavoli-cibo.jpg'), img('grazie-bolla-11.jpg'), img('evento-palco.jpg')],
    source: 'Fonte: Locus, presentazione agli stakeholder, ottobre 2026 (numeri) · locandine delle edizioni e post Instagram @locus_parma (date e luoghi)',
    cta: [['Gli appuntamenti', '#futuro'], ['Gli eventi passati', '#eventi']],
  },

  debate: {
    kicker: 'Da novembre 2026',
    title: 'Speed Debate',
    lead: 'Un dopocena per conoscersi discutendo, seduti a tavolini da due.',
    about: "Lo Speed Debate è un modo per conoscersi discutendo. Dopo cena ci si siede a tavolini da due e si fanno tre round da quindici minuti, ognuno con una persona nuova. A ogni round si gira una carta con una domanda su cui prendere posizione, mentre i telefoni restano da parte. Alla fine due ospiti con idee opposte si confrontano sul palco. Il primo appuntamento è a novembre 2026.",
    cover: img('evento-tavoli.jpg'),
    numbersList: true,
    numbersTitle: 'Le regole',
    numbers: [
      ['0', "telefoni in vista: all'ingresso li mascheriamo"],
      ['1', 'carta per round, con una domanda su cui prendere posizione'],
      ['2', 'ospiti con idee opposte, che alla fine si confrontano sul palco'],
      ['3', 'round da 15 minuti, ognuno con una persona nuova'],
    ],
    photos: [img('evento-tavoli.jpg'), img('serata-schermo.jpg')],
    source: 'Fonte: Locus, presentazione agli stakeholder, ottobre 2026',
    cta: [['Gli appuntamenti', '#futuro']],
  },

  giovedi: {
    kicker: 'Serate aperte',
    title: 'Il Giovedì del Locus',
    lead: 'Una serata tranquilla per conoscersi e ritrovarsi, con musica, ospiti e qualcosa da bere insieme.',
    about: 'Il Giovedì del Locus è la serata più informale: musica, ospiti e qualcosa da bere, per conoscersi e ritrovarsi senza fretta.',
    cover: img('giovedi-talk-drinks.jpg'),
    dates: [
      ['19 marzo 2026', 'Il primo Giovedì del Locus', 'La serata del lancio. Borgo Santa Brigida 5A.'],
      ['Primavera 2026', 'Al Bar AlRovescio', 'Al circolo Raquette, con The Parmigianer e il jazz dal vivo.'],
    ],
    photos: [img('primo-giovedi.jpg'), img('giovedi-talk-drinks.jpg'), img('strada-parma.jpg')],
    source: 'Fonte: post Instagram @locus_parma',
    cta: [['Gli appuntamenti', '#futuro'], ['Seguici su Instagram', 'https://www.instagram.com/locus_parma/']],
  },
};
