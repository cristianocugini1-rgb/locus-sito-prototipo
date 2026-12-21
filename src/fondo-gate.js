// La schermata di caricamento della prima pagina: parte subito con il fondo di Chi siamo,
// senza aspettare Three.js, e si spegne quando la schermata è sparita (dopo la dissolvenza di 1,6 s).
import { avviaFondo } from './fondo-rosso.js';

const gate = document.getElementById('gate');
const ferma = avviaFondo(document.getElementById('gate-fondo'));
new MutationObserver((_, oss) => {
  if (!gate.classList.contains('out')) return;
  oss.disconnect();
  setTimeout(ferma, 1800);
}).observe(gate, { attributes: true, attributeFilter: ['class'] });
