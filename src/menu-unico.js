/* PROVA del 21/12/2026, solo in locale: menu a due livelli (riscontro di una UX designer sul sito).
   Primo livello sempre uguale su ogni pagina: Chi siamo, Eventi, Tesserati, Contatti, Manifesto.
   Ogni voce porta a una stanza di Chi siamo (Conosci, Incontra, Costruisci, Trova il tuo posto: i nomi poetici
   restano sulle porte e nei titoli). Secondo livello: dentro una stanza compare sotto il menu la riga delle sue
   sezioni, senza sostituirlo. Futuro sta dentro Eventi come "In arrivo".
   Si accende con ?menu=due e resta acceso nella scheda (sessionStorage); ?menu=0 lo spegne.
   Senza il parametro le pagine restano come sono. */

const CHIAVE = 'locus-menu';
const q = new URLSearchParams(location.search).get('menu');
if (q === 'due') sessionStorage.setItem(CHIAVE, 'due');
if (q === '0') sessionStorage.removeItem(CHIAVE);

// [nome nel menu, stanza, classe]
const PRIMO = [
  ['Chi siamo', 'conosci'],
  ['Eventi', 'incontra'],
  ['Tesserati', 'costruisci', 'hl'],
  ['Contatti', 'posto'],
  ['Manifesto', null],
];
const SECONDO = {
  conosci: [['La risposta', 'cosa'], ['Caroselli', 'caroselli'], ['Instagram', 'instagram'], ['Il manifesto', 'manifesto'], ['Squadra', 'squadra']],
  incontra: [['Format', 'format'], ['Calendario', 'eventi'], ['In arrivo', 'futuro']],
  costruisci: [['Come si entra', 'come-si-entra'], ['Tessera', 'tesserati']],
  posto: [['Scrivici', 'contatti'], ['Newsletter', 'newsletter']],
};

if (sessionStorage.getItem(CHIAVE) === 'due') {
  const pagina = location.pathname.split('/').pop() || 'index.html';
  const inChi = pagina === 'chi-siamo.html';
  const link = (nome, href, { cl, dissolvi } = {}) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = nome;
    if (cl) a.className = cl;
    if (dissolvi) a.dataset.dissolve = '';
    return a;
  };
  // in Chi siamo i link restano ancore (#conosci...), così li gestisce il blocco "stanze" di chi.js
  const primo = (dissolvi) => PRIMO.map(([nome, st, cl]) => {
    const href = st ? (inChi ? '#' + st : 'chi-siamo.html#' + st) : 'manifesto.html';
    const a = link(nome, href, { cl, dissolvi });
    if (!st && pagina === 'manifesto.html') { a.classList.add('on'); a.setAttribute('aria-current', 'page'); }
    return a;
  });

  // prima pagina
  const topnav = document.getElementById('topnav');
  if (topnav) { topnav.replaceChildren(...primo(true)); document.documentElement.classList.add('menu-due'); }

  // manifesto e diario: il menu al posto del solo "← chi siamo"; il sommario resta come secondo livello
  const torna = document.querySelector('.testa .torna-sito');
  if (torna) {
    const nav = document.createElement('nav');
    nav.className = 'menu-due-nav';
    nav.setAttribute('aria-label', 'menu principale');
    nav.append(...primo(false));
    torna.replaceWith(nav);
  }

  // Chi siamo: primo livello nel menu di sempre, secondo livello in una riga sotto
  const menu = inChi && document.getElementById('menu');
  if (menu) {
    menu.replaceChildren(...primo(false));
    const sotto = document.createElement('nav');
    sotto.className = 'sottomenu';
    sotto.setAttribute('aria-label', 'sezioni della stanza');
    document.querySelector('.nav').append(sotto);

    let ora = null;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        sotto.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    const aggiorna = () => {
      const aperta = document.querySelector('.stanza:not([hidden])')?.dataset.stanza || null;
      if (aperta === ora) return;
      ora = aperta;
      io.disconnect();
      sotto.replaceChildren(...(SECONDO[aperta] || []).map(([nome, id]) => link(nome, '#' + id)));
      document.documentElement.classList.toggle('con-sottomenu', !!aperta);
      (SECONDO[aperta] || []).forEach(([, id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    };
    new MutationObserver(aggiorna).observe(document.querySelector('main'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    aggiorna();
  }

  const css = document.createElement('style');
  css.textContent = `
    .menu-due-nav { margin-left: auto; display: flex; gap: clamp(14px, 1.6vw, 28px); white-space: nowrap; overflow-x: auto; scrollbar-width: none; }
    .menu-due-nav::-webkit-scrollbar { display: none; }
    .menu-due-nav a { font-size: 12px; letter-spacing: .2em; text-transform: uppercase; text-decoration: none; color: inherit; opacity: .65; position: relative; padding: 6px 0; transition: opacity .4s; }
    .menu-due-nav a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: currentColor; transform: scaleX(0); transform-origin: right; transition: transform .6s cubic-bezier(.2,.8,.2,1); }
    .menu-due-nav a:hover, .menu-due-nav a.on { opacity: 1; }
    .menu-due-nav a:hover::after, .menu-due-nav a.on::after { transform: scaleX(1); transform-origin: left; }
    .menu-due-nav a.hl { color: #ECFE02; opacity: .95; }
    @media (max-width: 860px) { .menu-due-nav { gap: 14px; } .menu-due-nav a { font-size: 10px; letter-spacing: .12em; } }
    @media (max-width: 700px) {
      .menu-due #topnav { justify-content: flex-start; gap: 18px; overflow-x: auto; white-space: nowrap; scrollbar-width: none; }
      .menu-due #topnav::-webkit-scrollbar { display: none; }
      .menu-due #topnav a:nth-child(2) { display: inline-block; }
    }

    /* secondo livello: una riga più piccola sotto il menu, solo dentro una stanza */
    .sottomenu {
      position: absolute; left: 0; right: 0; top: 100%; display: flex; justify-content: flex-end; gap: clamp(16px, 1.8vw, 30px);
      padding: 10px var(--pad); white-space: nowrap; overflow-x: auto; scrollbar-width: none;
      background: rgba(20, 4, 4, .72); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
      border-top: 1px solid rgba(245, 228, 203, .12);
      opacity: 0; transform: translateY(-6px); pointer-events: none; transition: opacity .5s, transform .5s;
    }
    .sottomenu::-webkit-scrollbar { display: none; }
    .con-sottomenu .sottomenu { opacity: 1; transform: none; pointer-events: auto; }
    .sottomenu a { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; text-decoration: none; color: #ffa898; opacity: .7; padding: 4px 0; position: relative; transition: opacity .4s; }
    .sottomenu a:hover, .sottomenu a.on { opacity: 1; }
    .sottomenu a.on::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: currentColor; }
    .menu-open .sottomenu { opacity: 0; pointer-events: none; }
    @media (max-width: 1360px) { .sottomenu { justify-content: flex-start; } }
    @media (max-width: 700px) { .sottomenu a { font-size: 10px; letter-spacing: .12em; } }
  `;
  document.head.append(css);
}
