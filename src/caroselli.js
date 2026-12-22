/* ------------------------------------------------------------------ */
/* 22/12/2026: gli ultimi caroselli di Locus nella stanza Conosci.      */
/* Le copertine scorrono in un nastro; toccandone una il carosello si   */
/* apre e si sfoglia slide per slide (frecce, tastiera, dito).          */
/* Dati in public/caroselli.json, immagini in public/caroselli/<id>/.   */
/* ------------------------------------------------------------------ */
const B = import.meta.env.BASE_URL;
const nastro = document.getElementById('car-strip');
const IG = 'https://www.instagram.com/locus_parma/';
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long' });
const pad = (n) => String(n).padStart(2, '0');
let elenco = [];

if (nastro) {
  fetch(`${B}caroselli.json`, { cache: 'no-cache' })
    .then((r) => r.json())
    .then(({ caroselli }) => { elenco = caroselli || []; costruisci(); })
    .catch(() => { nastro.closest('section')?.setAttribute('hidden', ''); });
}

function costruisci() {
  nastro.innerHTML = elenco.map((c, i) => `
    <button class="post car" type="button" data-i="${i}" aria-label="Sfoglia il carosello: ${esc(c.titolo)}">
      <span class="pimg"><img src="${B}caroselli/${c.id}/copertina.jpg" alt="${esc(c.titolo)}" loading="lazy" draggable="false" /></span>
      <span class="pcap"><time>${fmt(c.data)}</time><em>${esc(c.titolo)}</em><small>${c.slide} slide · sfoglia</small></span>
    </button>`).join('') + `
    <a class="post end" href="${IG}" target="_blank" rel="noopener"><span>Tutti i caroselli sono su Instagram</span><b>@locus_parma</b><i>↗</i></a>`;
  trascina(nastro);
  nastro.addEventListener('click', (e) => {
    const b = e.target.closest('.car');
    if (b && !nastro.dataset.mosso) apri(Number(b.dataset.i));
  });
}

// col mouse il nastro si trascina, col dito scorre normale (come quello dei post)
function trascina(el) {
  let hold = null, v = 0;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    hold = { x: e.clientX, s: el.scrollLeft, last: e.clientX }; v = 0; delete el.dataset.mosso;
    el.classList.add('drag');
  });
  addEventListener('pointermove', (e) => {
    if (!hold) return;
    v = e.clientX - hold.last; hold.last = e.clientX;
    if (Math.abs(e.clientX - hold.x) > 8) el.dataset.mosso = '1';
    el.scrollLeft = hold.s - (e.clientX - hold.x);
  });
  addEventListener('pointerup', () => {
    if (!hold) return;
    hold = null;
    setTimeout(() => delete el.dataset.mosso, 0);
    (function scivola() { v *= 0.94; el.scrollLeft -= v; if (Math.abs(v) > 0.4) requestAnimationFrame(scivola); else el.classList.remove('drag'); })();
  });
}

/* il visore */
const vis = document.createElement('div');
vis.id = 'car-vis';
vis.setAttribute('role', 'dialog');
vis.setAttribute('aria-modal', 'true');
vis.setAttribute('aria-hidden', 'true');
vis.setAttribute('data-lenis-prevent', '');
vis.innerHTML = `
  <button class="cv-x" type="button" aria-label="chiudi">&times;</button>
  <div class="cv-palco">
    <button class="cv-f cv-prima" type="button" aria-label="slide precedente">&larr;</button>
    <figure class="cv-slide"><img alt="" draggable="false" /></figure>
    <button class="cv-f cv-dopo" type="button" aria-label="slide successiva">&rarr;</button>
  </div>
  <div class="cv-piede">
    <p class="cv-titolo"></p>
    <p class="cv-conta" aria-live="polite"></p>
    <a class="cv-ig" target="_blank" rel="noopener">Su Instagram <i>↗</i></a>
  </div>`;
document.body.appendChild(vis);
const img = vis.querySelector('.cv-slide img');
let cur = null, k = 0, aperto = false;

function mostra() {
  const c = elenco[cur];
  img.src = `${B}caroselli/${c.id}/${pad(k + 1)}.jpg`;
  img.alt = `${c.titolo}, slide ${k + 1} di ${c.slide}`;
  vis.querySelector('.cv-conta').textContent = `${k + 1} / ${c.slide}`;
  vis.querySelector('.cv-prima').disabled = k === 0;
  vis.querySelector('.cv-dopo').disabled = k === c.slide - 1;
  // la prossima si carica prima, così sfogliando non si aspetta
  if (k + 1 < c.slide) new Image().src = `${B}caroselli/${c.id}/${pad(k + 2)}.jpg`;
}
function apri(i) {
  cur = i; k = 0;
  const c = elenco[i];
  vis.querySelector('.cv-titolo').textContent = c.titolo;
  vis.querySelector('.cv-ig').href = c.link;
  mostra();
  vis.classList.add('on');
  vis.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('cv-aperto');
  if (!aperto) { history.pushState({ ...(history.state || {}), carosello: true }, ''); aperto = true; }
  vis.querySelector('.cv-dopo').focus({ preventScroll: true });
}
function chiudi(daIndietro) {
  if (!vis.classList.contains('on')) return;
  vis.classList.remove('on');
  vis.setAttribute('aria-hidden', 'true');
  document.documentElement.classList.remove('cv-aperto');
  if (aperto && !daIndietro) { aperto = false; history.back(); }
  aperto = false;
}
const vai = (d) => {
  const n = k + d;
  if (cur === null || n < 0 || n >= elenco[cur].slide) return;
  k = n; mostra();
};
vis.querySelector('.cv-prima').addEventListener('click', () => vai(-1));
vis.querySelector('.cv-dopo').addEventListener('click', () => vai(1));
vis.querySelector('.cv-x').addEventListener('click', () => chiudi());
vis.addEventListener('click', (e) => { if (e.target === vis || e.target.classList.contains('cv-palco')) chiudi(); });
addEventListener('keydown', (e) => {
  if (!vis.classList.contains('on')) return;
  if (e.key === 'ArrowRight') vai(1);
  else if (e.key === 'ArrowLeft') vai(-1);
  else if (e.key === 'Escape') { e.stopImmediatePropagation(); chiudi(); }
}, true);
// il tasto indietro chiude solo il carosello: chi.js (stanze, schede) non deve sentirlo
addEventListener('popstate', (e) => { if (vis.classList.contains('on')) { e.stopImmediatePropagation(); chiudi(true); } }, true);
// col dito: scorrere a sinistra o a destra cambia slide
let x0 = null;
img.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
img.addEventListener('pointerup', (e) => {
  if (x0 === null) return;
  const dx = e.clientX - x0; x0 = null;
  if (Math.abs(dx) > 40) vai(dx < 0 ? 1 : -1);
  else if (e.pointerType !== 'mouse') vai(1); // un tocco sulla slide va avanti, come su Instagram
});
