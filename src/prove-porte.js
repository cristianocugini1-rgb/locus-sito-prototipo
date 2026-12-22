/* PROVA del 22/12/2026, solo in locale: le tre porte della home (Conosci, Incontra, Costruisci) come
   riquadri con la foto, sullo stile dei format di Incontra, al posto delle parentesi.
   Si accende con ?porte=quadri e resta accesa nella scheda (sessionStorage); ?porte=0 la spegne.
   Deve girare prima di chi.js: toglie gli angoli .ang, così le parentesi 3D non partono sulle porte. */

const CHIAVE = 'locus-porte';
const q = new URLSearchParams(location.search).get('porte');
if (q === 'quadri') sessionStorage.setItem(CHIAVE, 'quadri');
if (q === '0') sessionStorage.removeItem(CHIAVE);

const FOTO = {
  conosci: ['img/strada-parma.jpg', 'Il media, contro la frattura'],
  incontra: ['img/evento-palco.jpg', 'I format, contro la solitudine'],
  costruisci: ['img/tavoli-cibo.jpg', "Il modello, contro l'anestesia"],
};

if (sessionStorage.getItem(CHIAVE) === 'quadri') {
  document.documentElement.classList.add('porte-quadri');
  document.querySelectorAll('#scelta .porta').forEach((p) => {
    const [foto, riga] = FOTO[p.dataset.stanza] || [];
    p.querySelectorAll('.ang').forEach((a) => a.remove());
    const ph = document.createElement('span');
    ph.className = 'ph';
    if (foto) ph.style.backgroundImage = `url(${foto})`;
    p.prepend(ph);
    if (riga) {
      const r = document.createElement('span');
      r.className = 'riga';
      r.textContent = riga;
      p.querySelector('.nome').before(r);
    }
    const apri = document.createElement('span');
    apri.className = 'entra';
    apri.innerHTML = 'entra <i>&rarr;</i>';
    p.append(apri);
  });

  const css = document.createElement('style');
  css.textContent = `
    .porte-quadri .parentesi { gap: 22px; }
    .porte-quadri .porta {
      height: auto; min-height: clamp(380px, 52svh, 480px); padding: 34px 30px; border-radius: 0;
      justify-content: flex-end; align-items: flex-start; text-align: left; overflow: hidden; cursor: pointer;
      background: linear-gradient(160deg, rgba(128, 2, 0, .45), rgba(20, 4, 4, .9));
      border: 1px solid rgba(245, 228, 203, .12); transition: border-color .5s, opacity .6s;
    }
    .porte-quadri .porta::before { display: none; }
    .porte-quadri .porta::after { content: ''; position: absolute; inset: 0; z-index: -1; background: linear-gradient(180deg, rgba(20, 4, 4, .15) 0%, rgba(20, 4, 4, .92) 74%); }
    .porte-quadri .porta .ph {
      position: absolute; inset: 0; z-index: -2; background-size: cover; background-position: center;
      opacity: .42; transform: scale(1.08); filter: saturate(.8); transition: opacity .8s, transform 1.4s var(--ease);
    }
    .porte-quadri .porta:hover .ph, .porte-quadri .porta:focus-visible .ph { opacity: .62; transform: scale(1); }
    .porte-quadri .porta:hover { border-color: rgba(245, 228, 203, .4); }
    .porte-quadri .porta .n { top: 26px; left: 30px; right: auto; }
    .porte-quadri .porta .riga { font-size: 12px; letter-spacing: .22em; text-transform: uppercase; color: #ffa898; margin-bottom: 12px; }
    .porte-quadri .porta .frase { max-width: 28ch; }
    .porte-quadri .porta .entra { margin-top: 22px; display: inline-flex; gap: 10px; align-items: center; font-size: 12px; letter-spacing: .25em; text-transform: uppercase; opacity: .75; transition: opacity .5s, gap .6s var(--ease); }
    .porte-quadri .porta .entra i { font-style: normal; }
    .porte-quadri .porta:hover .entra { opacity: 1; gap: 16px; }
    @media (max-width: 860px) {
      .porte-quadri .parentesi { grid-template-columns: 1fr; gap: 16px; }
      .porte-quadri .parentesi .porta:last-child { grid-column: auto; width: auto; justify-self: stretch; }
      .porte-quadri .porta { min-height: 260px; padding: 26px 22px; }
    }
  `;
  document.head.append(css);
}
