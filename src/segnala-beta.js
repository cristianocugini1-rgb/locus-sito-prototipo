// Bottone "Segnala Beta" (22/12/2026): in alto a destra, sotto il menu, su tutte le pagine pubbliche.
// Apre beta.html in una scheda nuova con la pagina già scelta, così il tester non perde il punto in cui era.
// Per toglierlo a fine beta: cancellare questo file e la riga <script ... segnala-beta.js> dalle pagine.

const PAGINA = { '': 'prima pagina', index: 'prima pagina', 'chi-siamo': 'chi siamo', manifesto: 'manifesto', diario: 'diario', articolo: 'diario' };
const SEZIONE = { eventi: 'eventi', futuro: 'eventi', format: 'format', tesserati: 'come si entra', instagram: 'instagram', contatti: 'contatti', newsletter: 'newsletter' };

const file = location.pathname.split('/').pop().replace(/\.html$/, '');
function pagina() {
  const h = location.hash.slice(1);
  return SEZIONE[h] || PAGINA[file] || 'tutto il sito';
}

const css = document.createElement('style');
css.textContent = `
.segnala-beta {
  position: fixed; z-index: 35; right: 20px; top: calc(env(safe-area-inset-top) + 70px);
  display: inline-flex; align-items: center; gap: 7px; padding: 7px 13px 7px 11px;
  font-family: inherit; font-weight: 600; font-size: 12px; line-height: 1; letter-spacing: .06em; text-transform: uppercase;
  color: #ECFE02; text-decoration: none; border: 1px solid rgba(236, 254, 2, .55); border-radius: 999px;
  background: rgba(20, 4, 4, .62); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  transition: background .25s, color .25s, border-color .25s;
}
.segnala-beta i { width: 6px; height: 6px; border-radius: 50%; background: #ECFE02; }
.segnala-beta:hover, .segnala-beta:focus-visible { background: #ECFE02; color: #210605; border-color: #ECFE02; outline: none; }
.segnala-beta:hover i, .segnala-beta:focus-visible i { background: #210605; }
@media (max-width: 600px) { .segnala-beta { right: 14px; top: calc(env(safe-area-inset-top) + 92px); font-size: 11px; padding: 6px 11px 6px 9px; } }
@media print { .segnala-beta { display: none; } }
`;
document.head.append(css);

const a = document.createElement('a');
a.className = 'segnala-beta';
a.target = '_blank';
a.rel = 'noopener';
a.innerHTML = '<i aria-hidden="true"></i>Segnala problema';
a.setAttribute('aria-label', 'Segnala un problema o un\'idea sulla versione beta del sito');
const aggiorna = () => { a.href = `${import.meta.env.BASE_URL}beta.html?pagina=${encodeURIComponent(pagina().replace(/ /g, '-'))}`; };
aggiorna();
a.addEventListener('pointerdown', aggiorna);
a.addEventListener('focus', aggiorna);
document.body.append(a);
