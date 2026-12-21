// Pagina per i tester della beta (dal 21/12/2026). Ogni segnalazione entra nella tabella Supabase
// public.beta_segnalazioni: la leggono il gestionale (scheda Beta) e Claude, per l'analisi.
// Si può aprire già puntata su una pagina: beta.html?pagina=chi-siamo
import { inserisci } from './dati.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const PAGINE = [
  ['caricamento', 'Caricamento iniziale'],
  ['prima pagina', 'Prima pagina'],
  ['chi siamo', 'Chi siamo'],
  ['manifesto', 'Il manifesto'],
  ['format', 'Format'],
  ['eventi', 'Eventi e Cosa arriva'],
  ['come si entra', 'Come si entra e Tesserati'],
  ['diario', 'Diario e articoli'],
  ['newsletter', 'Newsletter'],
  ['contatti', 'Scrivici e contatti'],
  ['instagram', 'Instagram'],
  ['menu', 'Menu e spostamenti'],
  ['tutto il sito', 'Tutto il sito'],
];
const ALIAS = { index: 'prima pagina', 'chi-siamo': 'chi siamo', 'come-si-entra': 'come si entra', articolo: 'diario', scrivici: 'contatti' };

// colore e suggerimento di ogni tipo; "problema" dice se chiedere quanto pesa
const TIPI = [
  { id: 'non funziona', nome: 'Non funziona', desc: 'Un bottone, un link, una pagina che non risponde', c: '#ff5a3c', problema: true,
    aiuto: 'Cosa stavi facendo? Cosa ti aspettavi che succedesse? Cosa è successo invece?' },
  { id: 'lento', nome: 'È lento o scatta', desc: 'Caricamenti lunghi, animazioni a scatti', c: '#FD7303', problema: true,
    aiuto: 'In quale punto rallenta? Sempre o solo a volte? Avevi altre app o schede aperte?' },
  { id: 'non si capisce', nome: 'Non si capisce', desc: 'Non sai dove andare o cosa fare', c: '#f2b84b', problema: true,
    aiuto: 'Cosa cercavi? Dove ti sei perso? Cosa ti avrebbe aiutato?' },
  { id: 'aspetto', nome: 'Si vede male', desc: 'Testi sovrapposti, tagliati, troppo piccoli', c: '#c58cff', problema: true,
    aiuto: 'Cosa si vede male e in che punto della pagina? Se puoi, descrivi cosa c\'è intorno.' },
  { id: 'testo', nome: 'Errore nel testo', desc: 'Refusi, date sbagliate, informazioni vecchie', c: '#7fc8ff', problema: true,
    aiuto: 'Copia qui la frase sbagliata e scrivi come dovrebbe essere.' },
  { id: 'idea', nome: 'Ho un\'idea', desc: 'Qualcosa da aggiungere o fare diversamente', c: '#ECFE02', problema: false,
    aiuto: 'Raccontaci l\'idea: cosa aggiungeresti o cambieresti, e perché.' },
  { id: 'mi piace', nome: 'Mi piace', desc: 'Una cosa riuscita, da non toccare', c: '#7be0a2', problema: false,
    aiuto: 'Cosa ti è piaciuto? Ci aiuta a sapere cosa non toccare.' },
];
const GRAVITA = [
  [1, 'Fastidio', 'Si va avanti lo stesso'],
  [2, 'Ostacola', 'Fa perdere tempo o pazienza'],
  [3, 'Blocca', 'Non si riesce ad andare avanti'],
];
const DISPOSITIVI = [['telefono', 'Telefono'], ['tablet', 'Tablet'], ['computer', 'Computer']];
const VOTI_DETTI = ['', 'Da rifare', 'Non mi convince', 'Così così', 'Mi piace', 'Bellissimo'];

/* ricordi del dispositivo: codice tester casuale, nome, email, segnalazioni inviate */
const MEMO = 'locus-beta';
const memo = (() => { try { return JSON.parse(localStorage.getItem(MEMO)) || {}; } catch { return {}; } })();
const salva = () => { try { localStorage.setItem(MEMO, JSON.stringify(memo)); } catch { /* navigazione privata */ } };
if (!memo.tester) { memo.tester = Math.random().toString(36).slice(2, 10); salva(); }
memo.inviate ||= [];

const nome = $('#nome');
const email = $('#email');
nome.value = memo.nome || '';
email.value = memo.email || '';
nome.addEventListener('change', () => { memo.nome = nome.value.trim(); salva(); });
email.addEventListener('change', () => { memo.email = email.value.trim(); salva(); });

/* dispositivo riconosciuto da solo */
const ua = navigator.userAgent;
const tablet = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua));
const telefono = !tablet && /Mobi|iPhone|Android/i.test(ua);
const scelto = { pagina: null, tipo: null, gravita: null, dispositivo: tablet ? 'tablet' : telefono ? 'telefono' : 'computer', voto: null };

/* gruppi di scelta accessibili: un solo elemento attivo, frecce per spostarsi */
function gruppo(box, voci, chiave, disegna, dopo) {
  box.innerHTML = voci.map((v) => disegna(v)).join('');
  const bottoni = [...box.children];
  const aggiorna = () => bottoni.forEach((b, i) => {
    const su = b.dataset.v === String(scelto[chiave]);
    b.setAttribute('aria-checked', su);
    b.tabIndex = su || (scelto[chiave] == null && i === 0) ? 0 : -1;
  });
  bottoni.forEach((b, i) => {
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.onclick = () => { scelto[chiave] = isNaN(b.dataset.v) ? b.dataset.v : Number(b.dataset.v); aggiorna(); dopo?.(); };
    b.onkeydown = (e) => {
      const passo = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!passo) return;
      e.preventDefault();
      const n = bottoni[(i + passo + bottoni.length) % bottoni.length];
      n.focus(); n.click();
    };
  });
  aggiorna();
  return aggiorna;
}

gruppo($('#pagine'), PAGINE, 'pagina', ([v, n]) => `<button class="scelta" data-v="${v}">${n}</button>`);
const aggiornaTipi = gruppo($('#tipi'), TIPI, 'tipo', (t) => `<button class="tipo" data-v="${t.id}" style="--c:${t.c}">
  <strong><i></i>${t.nome}</strong><span>${t.desc}</span></button>`, cambiaTipo);
const aggiornaGravita = gruppo($('#gravita'), GRAVITA, 'gravita', ([v, n, d]) => `<button class="grav" data-v="${v}">
  <strong><span class="tacche">${[1, 2, 3].map((k) => `<i class="${k <= v ? 'su' : ''}"></i>`).join('')}</span>${n}</strong><span>${d}</span></button>`);
gruppo($('#dispositivi'), DISPOSITIVI, 'dispositivo', ([v, n]) => `<button class="scelta" data-v="${v}">${n}</button>`);

// pagina già scelta dal link
const daLink = new URLSearchParams(location.search).get('pagina');
if (daLink) {
  const v = ALIAS[daLink] || daLink.replace(/-/g, ' ');
  $(`#pagine [data-v="${CSS.escape(v)}"]`)?.click();
}

function cambiaTipo() {
  const t = TIPI.find((x) => x.id === scelto.tipo);
  const chiedi = !!t?.problema;
  $('#blocco-gravita').hidden = !chiedi;
  if (!chiedi) { scelto.gravita = null; aggiornaGravita(); }
  $('#n-racconta').textContent = chiedi ? 4 : 3;
  $('#n-dispositivo').textContent = chiedi ? 5 : 4;
  $('#testo').placeholder = t ? t.aiuto : '';
}

const testo = $('#testo');
testo.addEventListener('input', () => { $('#caratteri').textContent = testo.value.length; });

/* invio */
const schermo = () => `${innerWidth}x${innerHeight} @${Math.round((devicePixelRatio || 1) * 100) / 100}`;
function chi() {
  const e = email.value.trim();
  if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { errore: 'Controlla l\'email in alto, oppure lasciala vuota.' };
  memo.nome = nome.value.trim(); memo.email = e; salva();
  return { nome: memo.nome || null, email: e || null };
}
function scrivi(el, msg, tipo) { el.textContent = msg; el.className = `esito ${tipo || ''}`; }
let timer;
function avvisa(msg) {
  const a = $('#avviso');
  a.textContent = msg; a.classList.add('su');
  clearTimeout(timer); timer = setTimeout(() => a.classList.remove('su'), 3200);
}

$('#modulo').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const esito = $('#esito');
  if ($('#miele').value) return;
  const t = TIPI.find((x) => x.id === scelto.tipo);
  const mancante = !scelto.pagina ? ['Scegli dove l\'hai notato.', '#pagine'] : !t ? ['Scegli di che cosa si tratta.', '#tipi']
    : t.problema && !scelto.gravita ? ['Dicci quanto pesa.', '#gravita'] : testo.value.trim().length < 2 ? ['Scrivi due righe per raccontarlo.', '#testo'] : null;
  if (mancante) { scrivi(esito, mancante[0], 'no'); const dove = $(mancante[1]); (dove.querySelector('button') || dove).focus(); return; }
  const persona = chi();
  if (persona.errore) { scrivi(esito, persona.errore, 'no'); email.focus(); return; }
  const b = $('#invia');
  b.disabled = true; scrivi(esito, 'Invio in corso…');
  try {
    await inserisci('beta_segnalazioni', {
      tester: memo.tester, pagina: scelto.pagina, tipo: t.id, gravita: t.problema ? scelto.gravita : null,
      testo: testo.value.trim(), dispositivo: scelto.dispositivo, browser: ua.slice(0, 400), schermo: schermo(), ...persona,
    });
    memo.inviate.push({ quando: Date.now(), pagina: scelto.pagina, tipo: t.id, testo: testo.value.trim().slice(0, 140) });
    salva();
    testo.value = ''; $('#caratteri').textContent = 0;
    scelto.tipo = null; scelto.gravita = null; aggiornaTipi(); cambiaTipo();
    scrivi(esito, '');
    avvisa(memo.inviate.length === 1 ? 'Ricevuta, grazie! Continua pure.' : `Ricevuta! Sono ${memo.inviate.length} le tue segnalazioni.`);
    elenco();
  } catch {
    scrivi(esito, 'Non è partita. Riprova tra poco: il testo è ancora qui.', 'no');
  } finally { b.disabled = false; }
});

function elenco() {
  const box = $('#inviate');
  box.hidden = !memo.inviate.length;
  $('#quante').textContent = memo.inviate.length;
  const nomePag = Object.fromEntries(PAGINE);
  $('#lista').innerHTML = memo.inviate.slice().reverse().map((s) => {
    const t = TIPI.find((x) => x.id === s.tipo) || { nome: s.tipo, c: '#F5E4CB' };
    const ora = new Date(s.quando).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    return `<li><i style="background:${t.c}"></i><span><b>${esc(t.nome)}</b> · ${esc(nomePag[s.pagina] || s.pagina)}<br><em>${esc(s.testo)}</em></span><small>${ora}</small></li>`;
  }).join('');
}
elenco();

/* giudizio finale */
const detto = $('#voto-detto');
const aggiornaVoti = gruppo($('#voti'), [1, 2, 3, 4, 5], 'voto', (v) => `<button class="voto" data-v="${v}" aria-label="${v}, ${VOTI_DETTI[v]}">${v}</button>`,
  () => { detto.textContent = VOTI_DETTI[scelto.voto]; illumina(scelto.voto); });
function illumina(fino) { [...$('#voti').children].forEach((b) => b.classList.toggle('acceso', Number(b.dataset.v) < (fino || 0))); }
[...$('#voti').children].forEach((b) => {
  b.onmouseenter = () => { illumina(Number(b.dataset.v)); detto.textContent = VOTI_DETTI[b.dataset.v]; };
  b.onmouseleave = () => { illumina(scelto.voto); detto.textContent = scelto.voto ? VOTI_DETTI[scelto.voto] : '\u00a0'; };
});
aggiornaVoti();

function mostraGrazie() {
  const r = $('#giudizio');
  r.classList.add('fatto');
  if (!r.querySelector('.grazie')) r.insertAdjacentHTML('beforeend', '<div class="grazie"><h3>Grazie davvero</h3><p>Il tuo giudizio è arrivato. Se ti viene in mente altro, puoi continuare a mandare segnalazioni qui sopra.</p></div>');
}
if (memo.giudizio) mostraGrazie();

$('#modulo-finale').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const esito = $('#esito-finale');
  const parti = [['Mi è piaciuto', '#piaciuto'], ['Cambierei', '#cambieresti'], ['Lo consiglierei?', '#consiglio']]
    .map(([t, s]) => [t, $(s).value.trim()]).filter(([, v]) => v);
  if (!scelto.voto) { scrivi(esito, 'Dai un voto da 1 a 5.', 'no'); $('#voti button').focus(); return; }
  if (!parti.length) { scrivi(esito, 'Scrivi almeno una delle due righe.', 'no'); $('#piaciuto').focus(); return; }
  const persona = chi();
  if (persona.errore) { scrivi(esito, persona.errore, 'no'); email.focus(); return; }
  const b = $('#invia-finale');
  b.disabled = true; scrivi(esito, 'Invio in corso…');
  try {
    await inserisci('beta_segnalazioni', {
      tester: memo.tester, pagina: 'generale', tipo: 'giudizio', voto: scelto.voto,
      testo: parti.map(([t, v]) => `${t}: ${v}`).join('\n\n'), dispositivo: scelto.dispositivo, browser: ua.slice(0, 400), schermo: schermo(), ...persona,
    });
    memo.giudizio = Date.now(); salva();
    mostraGrazie();
    avvisa('Giudizio ricevuto. Grazie!');
  } catch {
    scrivi(esito, 'Non è partito. Riprova tra poco: il testo è ancora qui.', 'no');
  } finally { b.disabled = false; }
});
