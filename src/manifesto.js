// La pagina del Manifesto di Locus: il manifesto programmatico come un libro da sfogliare.
// È il libro del Diario (stessa copertina rigida, pagine che si curvano, sommario trascinabile, src/diario.css),
// con il testo scritto qui sotto invece degli articoli dell'archivio. Ogni capitolo è una doppia pagina:
// a sinistra il numero e una frase del capitolo, a destra il titolo e il testo intero.
// ?modo=rigida mostra le pagine che girano senza curvarsi; ?p=3 apre il libro a quella pagina.
import { esc } from './testo.js';

// IL TESTO DEL MANIFESTO: il "Manifesto programmatico di Locus" del direttivo, parola per parola (arrivato il 21/12/2026).
// Diviso in capitoli per il libro: i titoli e le frasi in evidenza sono presi dal testo stesso.
const MANIFESTO = {
  "citazione": "Pertanto così mi pare da credere sia l’uomo nato, certo non per marcire giacendo, ma per stare facendo…",
  "autore": "L. B. Alberti",
  "capitoli": [
    {
      "titolo": "Riempire il vuoto",
      "frase": "rimettere al centro l’unico spazio in cui concretamente si costruisce il futuro: la città.",
      "testo": [
        "Locus è un’associazione culturale nata a Parma da un gruppo di ragazze e ragazzi in cerca di uno spazio per le proprie idee. Locus vuole rispondere a un bisogno: riempire il vuoto. Vogliamo trasformare questa mancanza di esperienze, spazi e comunità in occasione di incontro e creazione di una nuova collettività. La soluzione che proponiamo è rimettere al centro l’unico spazio in cui concretamente si costruisce il futuro: la città. Questo pensiero che ci guida noi lo chiamiamo pedagogia dei luoghi."
      ]
    },
    {
      "titolo": "Libero ma non vuoto",
      "frase": "in un mondo di corsa, noi scegliamo di prendere fiato, guardarci intorno, parlarci e conoscere.",
      "testo": [
        "Il progetto nasce per coloro che sentono di non avere ancora costruito il proprio luogo e di non avere luoghi da costruire. L’obiettivo che guida Locus è dunque la creazione di uno spazio cittadino libero ma non vuoto, in cui ogni singola persona abbia modo di esprimere le proprie opinioni, conoscere e far conoscere ciò che è locale in tutte le sue forme, creare una comunità che include e contamina. Questa comunità avrà al centro il tempo libero, organizzato e condiviso: in un mondo di corsa, noi scegliamo di prendere fiato, guardarci intorno, parlarci e conoscere."
      ]
    },
    {
      "titolo": "La città, anzitutto",
      "frase": "prendersi la responsabilità di trattare le sfide del futuro anzitutto nella dimensione locale",
      "testo": [
        "Nell’opinione dei soci, fondare un’associazione oggi vuol dire prendersi la responsabilità di trattare le sfide del futuro anzitutto nella dimensione locale, traducendo la riflessione in attività funzionali alla crescita della comunità cittadina. Questo obiettivo verrà perseguito con l’apertura di spazi di condivisione allo stesso tempo liberi e protetti. In particolare, Locus si propone di gestire e organizzare il tempo libero all’interno degli spazi cittadini, al fine di:"
      ]
    },
    {
      "titolo": "Gli spazi della città",
      "frase": "gestire e organizzare il tempo libero all’interno degli spazi cittadini",
      "testo": [],
      "lista": [
        "organizzare eventi che abbiano al centro la valorizzazione degli spazi, tramite mostre, concerti, attività performative ed artistiche, momenti conviviali in genere;",
        "coinvolgere le energie degli associati e della cittadinanza per la riqualificazione degli spazi urbani;",
        "creare un luogo che sia punto d’incontro, di contaminazione ed inclusione di tutte le persone che sentono l’esigenza di esprimersi e non hanno altri luoghi per farlo."
      ]
    },
    {
      "titolo": "Libera e paritaria",
      "frase": "ogni energia è necessaria a costruire il nuovo che vogliamo.",
      "testo": [
        "La partecipazione all’associazione è assolutamente libera e paritaria. Dato il carattere in divenire del progetto, nessuna persona verrà respinta o marginalizzata perché ogni energia è necessaria a costruire il nuovo che vogliamo. È obbligatorio, coerentemente con questa visione, che nessuna associata e nessun associato discrimini, respinga, marginalizzi."
      ]
    },
    {
      "titolo": "Viva, comune, croccante",
      "frase": "Vogliamo rendere questa città di nuovo viva, comune, croccante.",
      "testo": [
        "Vogliamo rendere questa città di nuovo viva, comune, croccante. Ciò che ci guida è il pensiero che ciò che c’è là fuori è anche nostro e che dipende solo da noi costruirlo. Nessuna energia nella nostra città deve andare sprecata per mancanza di spazi. Solo lavorando tutti insieme riusciremo ad imparare cosa siamo, dove viviamo e cosa ci unisce: solo così la città diventerà veramente il nostro luogo."
      ]
    }
  ]
};
const CAPITOLI = MANIFESTO.capitoli;

const BASE = import.meta.env.BASE_URL;
const due = (n) => String(n).padStart(2, '0');

const $ = (s) => document.querySelector(s);
const libro = $('#libro');
const palco = $('#palco');
const telefono = matchMedia('(max-width: 760px)');
const params = new URLSearchParams(location.search);
const modo = params.get('modo') === 'rigida' ? 'rigida' : 'curva';
const K = 14; // strisce della pagina che si curva

let elementi = [];
let N = 0;

// la frase in evidenza: se comincia a metà periodo, la apre il segno di omissione
const virgolette = (f) => `«${/^[a-zà-ù]/.test(f) ? '…' : ''}${esc(f)}»`;
function sinistra(e) {
  if (e.tipo === 'chiuso') return '';
  if (e.tipo === 'copertina') return `<div class="pg sx"></div>`; // il risguardo: carta bianca
  if (e.tipo === 'fine') return `<div class="pg sx"><span class="grande">${due(CAPITOLI.length)}</span><p class="somm">capitoli, scritti da chi ha fondato Locus.</p><p class="leggi">Manifesto programmatico di Locus · Parma</p></div>`;
  return `<div class="pg sx"><span class="grande">${due(e.n)}</span><p class="somm impegno">${virgolette(e.frase)}</p><div class="piede"><span>Il manifesto di Locus</span><span>${due(e.n)} di ${due(CAPITOLI.length)}</span></div></div>`;
}
function destra(e) {
  if (e.tipo === 'chiuso') return '';
  if (e.tipo === 'copertina') return `<div class="pg dx copertina"><p class="meta" style="margin:0">Manifesto programmatico</p><span class="grande">Il mani&shy;festo.</span><blockquote class="epigrafe"><p>${esc(MANIFESTO.citazione)}</p><cite>${esc(MANIFESTO.autore)}</cite></blockquote><div class="piede"><span>Locus · Parma</span><span>sfoglia &rarr;</span></div></div>`;
  if (e.tipo === 'fine') return `<div class="pg dx fine"><h2>Se ti ritrovi in queste righe, c'è un posto per te.</h2><p class="somm" style="margin-top:8%">Vieni al Meet Up, il primo sabato del mese, oppure fai la tessera.</p><p class="leggi"><a href="chi-siamo.html#tesserati">Entra in Locus &rarr;</a></p><p class="leggi" style="margin-top:4%"><a href="chi-siamo.html#scrivici">Cosa ne pensi? Scrivici &rarr;</a></p></div>`;
  const corpo = e.testo.map((t) => `<p>${esc(t)}</p>`).join('') + (e.lista ? `<ul>${e.lista.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : '');
  return `<div class="pg dx impegno"><p class="meta">Capitolo ${due(e.n)}</p><h2>${esc(e.titolo)}.</h2><div class="corpo">${corpo}</div></div>`;
}

/* ---------------- misure ---------------- */
let W = 300;
function misura() {
  const r = palco.getBoundingClientRect();
  const H = Math.min(r.height - 40, 900);
  // pixel interi: con misure a metà pixel il browser ricampiona e le scritte si sfocano
  W = Math.round(telefono.matches ? Math.min(r.width * 0.86, (r.height - 10) * 0.72) : Math.min(H * 0.72, (r.width - 20) / 2));
  libro.style.setProperty('--W', `${W}px`);
  libro.style.setProperty('--H', `${Math.round(W / 0.72)}px`);
}

/* ---------------- costruzione ---------------- */
let fogli = [];
function costruisci() {
  libro.innerHTML = `<div class="rilegatura"></div><div class="pila sx"></div><div class="pila dx"></div><div class="base dx">${destra(elementi[N - 1])}</div>`;
  fogli = [];
  for (let j = 0; j < N - 1; j++) {
    const f = document.createElement('div');
    f.className = 'foglio';
    const fronte = destra(elementi[j]);
    const retro = sinistra(elementi[j + 1]);
    if (j === 0) {
      // la copertina: un piatto rigido, anche quando le pagine si curvano
      f.classList.add('piatto-copertina');
      f.innerHTML = `<div class="faccia fronte"><div class="tavola"><img src="${BASE}img/logo-locus-bianco.png" alt="locus" /><p class="t-tit">Manifesto</p><p class="t-motto">viva, comune, croccante</p></div><i class="ombra"></i></div>`
        + `<div class="faccia retro"><div class="risguardo">${retro}</div><i class="ombra"></i></div>`;
      f._strisce = null;
    } else if (modo === 'rigida') {
      f.innerHTML = `<div class="faccia fronte">${fronte}<i class="ombra"></i></div><div class="faccia retro">${retro}<i class="ombra"></i></div>`;
      f._strisce = null;
    } else {
      // strisce annidate: ognuna mostra una fetta della pagina e porta dentro di sé la successiva
      let html = '';
      for (let k = K - 1; k >= 0; k--) {
        html = `<div class="striscia" style="width:calc(var(--W) / ${K} + 1.5px);left:${k === 0 ? '0' : 'calc(var(--W) / ' + K + ')'}">`
          + `<div class="faccia fronte"><div class="taglio" style="left:calc(var(--W) / ${K} * ${-k})">${fronte}</div><i class="ombra"></i></div>`
          + `<div class="faccia retro"><div class="taglio" style="left:calc(var(--W) / ${K} * ${-(K - 1 - k)})">${retro}</div><i class="ombra"></i></div>`
          + html + '</div>';
      }
      // a pagina ferma si mostra il foglio intero: le strisce servono solo mentre gira (niente righe tra una e l'altra)
      f.innerHTML = `<div class="piano"><div class="faccia fronte">${fronte}</div><div class="faccia retro">${retro}</div></div>` + html;
      f._strisce = [...f.querySelectorAll('.striscia')];
    }
    f._ombre = f.querySelectorAll('.ombra');
    f._t = -1;
    libro.appendChild(f);
    fogli.push(f);
  }
}

/* ---------------- sommario ---------------- */
const voci = $('#voci');
const segno = $('#segno');
let li = [];
let centri = [];
function scriviSommario() {
  voci.innerHTML = elementi.map((e, i) => `<li data-i="${i}"><span class="num">${e.tipo === 'impegno' ? due(e.n) : e.tipo === 'fine' ? '∞' : '·'}</span><span class="tit">${esc(e.voce)}</span></li>`).join('');
  li = [...voci.children];
}
function misuraVoci() {
  const base = $('#sommario').getBoundingClientRect();
  centri = li.map((x) => {
    const r = x.getBoundingClientRect();
    return telefono.matches ? r.left + r.width / 2 - base.left : r.top + r.height / 2 - base.top;
  });
}
// da posizione del puntatore a numero di pagina (anche a metà tra due voci)
function daPuntatore(v) {
  if (v <= centri[0]) return 0;
  for (let i = 0; i < N - 1; i++) if (v <= centri[i + 1]) return i + (v - centri[i]) / (centri[i + 1] - centri[i]);
  return N - 1;
}
function aPosizione(p) {
  const i = Math.min(Math.floor(p), N - 2);
  return centri[i] + (centri[i + 1] - centri[i]) * (p - i);
}

/* ---------------- disegno ---------------- */
let cur = 0, meta = 0, ultimo = -1;
function disegna(forza) {
  if (!N) return;
  for (let j = 0; j < fogli.length; j++) {
    const f = fogli[j];
    const t = Math.max(0, Math.min(1, cur - j));
    if (!forza && t === f._t) continue;
    f._t = t;
    f.style.zIndex = t <= 0 ? 100 - j : t >= 1 ? j + 1 : 300;
    f.style.visibility = telefono.matches && t >= 1 && cur - j > 1.2 ? 'hidden' : '';
    const A = 180 * t;
    if (!f._strisce) {
      // fermo e chiuso: niente trasformazione 3D, così il foglio resta nitido
      f.style.transform = t <= 0 ? 'none' : `rotateY(${-A}deg)`;
      const o = 0.28 * Math.sin(Math.PI * t);
      f._ombre[0].style.opacity = o; f._ombre[1].style.opacity = o;
    } else {
      const piatto = t <= 0 || t >= 1;
      f.classList.toggle('piatto', piatto);
      f.style.transform = !piatto ? '' : t <= 0 ? 'none' : `rotateY(${-A}deg)`;
      if (piatto) continue;
      // la curva: il bordo libero anticipa la piega, al massimo a metà giro
      const b = 75 * Math.sin(Math.PI * t);
      let prima = 0;
      for (let k = 0; k < K; k++) {
        const u = k / (K - 1);
        const phi = Math.max(0, Math.min(180, A - b * 0.45 + b * u));
        f._strisce[k].style.transform = `rotateY(${-(phi - prima)}deg)`;
        prima = phi;
        const o = 0.32 * Math.sin((phi * Math.PI) / 180);
        f._ombre[2 * k].style.opacity = o; f._ombre[2 * k + 1].style.opacity = o;
      }
    }
  }
  // lo spessore delle pagine: cresce a sinistra e cala a destra mentre si sfoglia
  libro.style.setProperty('--psx', `${Math.max(0, cur - 1) * 2.4}px`);
  libro.style.setProperty('--pdx', `${2 + (N - 1 - Math.max(cur, 1)) * 2.4}px`);
  // chiuso, il libro sta al centro; aprendosi si sposta per far posto alla pagina di sinistra
  libro.style.setProperty('--sposta', `${Math.round(-(1 - Math.min(1, cur)) * W * 0.5)}px`);
  if (centri.length) {
    segno.style[telefono.matches ? 'left' : 'top'] = `${aPosizione(cur) - 7.5}px`;
    segno.style[telefono.matches ? 'top' : 'left'] = '';
  }
  const vicino = Math.round(cur);
  if (vicino !== ultimo) {
    ultimo = vicino;
    li.forEach((x, i) => x.classList.toggle('su', i === vicino));
    const tipo = elementi[vicino].tipo;
    $('#didascalia').textContent = tipo === 'chiuso' ? 'scorri o tocca la copertina per aprire il manifesto' : '';
  }
}

let trascina = null; // 'sommario' | 'libro'
let gira = false;
function ciclo() {
  const k = trascina ? 0.3 : 0.11;
  cur += (meta - cur) * k;
  if (Math.abs(meta - cur) < 0.0008) cur = meta;
  disegna(false);
  if (cur !== meta || trascina) requestAnimationFrame(ciclo);
  else gira = false;
}
function vai(p) {
  if (!N) return;
  meta = Math.max(0, Math.min(N - 1, p));
  if (!gira) { gira = true; requestAnimationFrame(ciclo); }
}

/* ---------------- comandi ---------------- */
const sommario = $('#sommario');
sommario.addEventListener('pointerdown', (e) => {
  if (!N) return;
  trascina = 'sommario';
  sommario.classList.add('preso');
  sommario.setPointerCapture(e.pointerId);
  misuraVoci();
  const base = sommario.getBoundingClientRect();
  vai(daPuntatore(telefono.matches ? e.clientX - base.left : e.clientY - base.top));
});
sommario.addEventListener('pointermove', (e) => {
  if (trascina !== 'sommario') return;
  const base = sommario.getBoundingClientRect();
  meta = daPuntatore(telefono.matches ? e.clientX - base.left : e.clientY - base.top);
});
const lascia = () => {
  if (!trascina) return;
  sommario.classList.remove('preso'); libro.classList.remove('preso');
  trascina = null;
  vai(Math.round(meta));
};
sommario.addEventListener('pointerup', lascia);
sommario.addEventListener('pointercancel', lascia);

// trascinare il libro: verso sinistra si va avanti
let x0 = 0, p0 = 0, mosso = 0, vx = 0, ux = 0;
libro.addEventListener('pointerdown', (e) => {
  if (!N) return;
  trascina = 'libro'; libro.classList.add('preso');
  libro.setPointerCapture(e.pointerId);
  x0 = ux = e.clientX; p0 = meta; mosso = 0; vx = 0;
  vai(meta);
});
libro.addEventListener('pointermove', (e) => {
  if (trascina !== 'libro') return;
  mosso = Math.max(mosso, Math.abs(e.clientX - x0));
  vx = e.clientX - ux; ux = e.clientX;
  meta = Math.max(0, Math.min(N - 1, p0 - (e.clientX - x0) / (W * 1.1)));
});
libro.addEventListener('pointerup', (e) => {
  if (trascina !== 'libro') return;
  libro.classList.remove('preso');
  trascina = null;
  if (mosso < 6) return tocco(e);
  // un colpo deciso finisce di girare la pagina anche se non è arrivata a metà
  const dove = Math.abs(vx) > 4 ? (vx < 0 ? Math.ceil(meta) : Math.floor(meta)) : Math.round(meta);
  vai(dove);
});
libro.addEventListener('pointercancel', lascia);

function tocco(e) {
  // un link nella pagina (l'ultima porta al tesseramento): si segue
  const link = document.elementFromPoint(e.clientX, e.clientY)?.closest('a');
  if (link) { location.href = link.href; return; }
  const r = libro.getBoundingClientRect();
  vai(Math.round(meta) + (e.clientX > r.left + r.width / 2 ? 1 : -1));
}

let somma = 0, fermo;
addEventListener('wheel', (e) => {
  e.preventDefault();
  somma += e.deltaY;
  vai(meta + e.deltaY / 500);
  clearTimeout(fermo);
  fermo = setTimeout(() => { vai(somma > 0 ? Math.ceil(meta - 0.15) : Math.floor(meta + 0.15)); somma = 0; }, 160);
}, { passive: false });
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') vai(Math.round(meta) + 1);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') vai(Math.round(meta) - 1);
});

addEventListener('resize', () => { misura(); misuraVoci(); disegna(true); });
telefono.addEventListener('change', () => { misura(); misuraVoci(); disegna(true); });

/* ---------------- avvio ---------------- */
function prepara() {
  elementi = [
    { tipo: 'chiuso', voce: 'Copertina' },
    { tipo: 'copertina', voce: 'Il manifesto' },
    ...CAPITOLI.map((x, i) => ({ tipo: 'impegno', voce: x.titolo, n: i + 1, ...x })),
    { tipo: 'fine', voce: 'Un posto per te' },
  ];
  N = elementi.length;
  scriviSommario();
  misura();
  costruisci();
  misuraVoci();
  if (params.has('p')) cur = meta = Math.max(0, Math.min(N - 1, parseFloat(params.get('p')) || 0)); // ?p=2 per le prove
  disegna(true);
  document.fonts.ready.then(() => { misuraVoci(); disegna(true); });
}
prepara();
