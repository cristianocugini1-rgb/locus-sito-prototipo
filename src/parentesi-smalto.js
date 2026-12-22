// Le parentesi dell'ingresso di Chi siamo in 3D (dal 21/12/2026; la prova è in prove-ingresso.html).
// Stesso smalto della L della prima pagina (lMat in main.js) e stesso "studio fotografico" che la L riflette:
// il lucido viene dalle luci che stanno fuori dalla scena, non da una riga disegnata.
// Gli angoli HTML (.porta .ang) restano nella pagina, invisibili: danno posizione e misura, e il loro
// allargarsi al passaggio del mouse (transizione CSS) muove anche gli angoli 3D.
import * as THREE from 'three';

// margineAlto(): dove si fermano in alto gli angoli che volano verso i bordi (sotto la barra di navigazione)
export function avviaSmalto({ margineAlto = () => 22 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'smalto';
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { return null; }
  document.body.appendChild(canvas);
  document.documentElement.classList.add('smalto-3d');
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const Q = new URLSearchParams(location.search);
  const PANNELLO = Number(Q.get('pannello') ?? 1.1);
  const scene = new THREE.Scene();
  // lo studio della L, copiato da studioEnv() di main.js
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = (() => {
    const s = new THREE.Scene();
    s.background = new THREE.Color('#060101');
    const light = (w, h, color, k, pos) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
    };
    light(7, 1.1, '#ffe4c8', 4.5, [0, 5, 2.5]);   // softbox in alto
    light(0.5, 7, '#ffffff', 7, [-5, 0, 3]);      // striscia a sinistra
    light(0.5, 7, '#ffd2a8', 5, [5, 0.5, 1.5]);   // striscia a destra, più calda
    light(1.4, 1.4, '#ffffff', 10, [2.2, 2.2, 5]); // punto luce frontale
    light(4, 3, '#ff5a2a', 1.4, [0, -1, -6]);     // controluce arancio
    light(12, 12, '#3a0806', 0.7, [0, -5, 0]);    // pavimento rosso che rimbalza
    // in più rispetto alla L: un pannello largo davanti e in alto. La L gira e le sue facce trovano da sole le luci;
    // gli angoli stanno fermi e di fronte, e senza questo pannello la faccia davanti riflette solo buio (?pannello=0)
    if (PANNELLO) light(9, 4.2, '#ffe4c8', PANNELLO, [0, 1.4, 6]);
    return pmrem.fromScene(s, 0).texture;
  })();
  // smalto bianco di serie (dal 21/12, scelta di Cristiano); ?smalto=rosso torna allo smalto rosso della L
  const ROSSO = Q.get('smalto') === 'rosso';
  scene.add(new THREE.AmbientLight(ROSSO ? '#ffd9c0' : '#ffffff', ROSSO ? 0.25 : 0.35));
  const key = new THREE.DirectionalLight(ROSSO ? '#ffb27a' : '#ffffff', ROSSO ? 1.6 : 1.3); key.position.set(0.5, 0.6, 1); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff2a10', ROSSO ? 2.2 : 0.5); rim.position.set(-0.6, -0.4, -0.5); scene.add(rim);

  // stessa vernice della L (lMat in main.js), bianca o rossa; trasparente solo per farlo sparire e ricomparire
  const smalto = new THREE.MeshPhysicalMaterial(ROSSO ? {
    color: '#8a0603', metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, specularColor: new THREE.Color('#ffd9c8'),
    sheen: 0.4, sheenColor: new THREE.Color('#ff5030'), sheenRoughness: 0.4,
    iridescence: 0.12, iridescenceIOR: 1.4, envMapIntensity: 1.5, transparent: true,
  } : {
    color: '#f6f4f2', metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, specularColor: new THREE.Color('#ffffff'),
    envMapIntensity: 0.45, transparent: true,
  });

  // camera in prospettiva sistemata in modo che il piano z = 0 coincida con i pixel della pagina:
  // così ogni angolo vede lo studio da un punto un po' diverso, come oggetti veri
  // prospettiva stretta: con 30 gradi i fianchi degli angoli lontani dal centro si vedevano e sembravano storti
  const FOV = 12;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000);
  let W = 0, H = 0;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  // il canvas cambia misura solo quando serve (passa da "pagina" a "schermo" o cambia la sezione)
  const dimensiona = (w, h) => {
    w = Math.round(w); h = Math.round(h);
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const D = (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(W / 2, -H / 2, D);
    camera.near = D * 0.5; camera.far = D * 2;
    camera.lookAt(W / 2, -H / 2, 0);
    camera.updateProjectionMatrix();
  };

  // Due modi di stare nella pagina (21/12/2026, dopo la prova sul telefono):
  // "pagina": il canvas è appoggiato sulla sezione delle porte e scorre con il testo. Sul telefono lo scorrimento
  //   col dito va più veloce del disegno, e un canvas fisso faceva restare indietro le parentesi rispetto alle parole.
  // "schermo": il canvas è fisso e copre lo schermo, solo mentre gli angoli volano ai bordi e svaniscono
  //   (in quel momento la pagina sotto non scorre).
  let modo = 'pagina';
  const sezione = () => document.getElementById('scelta');
  function sistema() {
    if (modo === 'schermo') {
      canvas.style.position = 'fixed'; canvas.style.top = '0px'; canvas.style.height = '100%';
      dimensiona(document.documentElement.clientWidth, innerHeight);
      return { ox: 0, oy: 0 };
    }
    const r = sezione()?.getBoundingClientRect();
    if (!r || !r.height) return null;
    canvas.style.position = 'absolute';
    canvas.style.top = `${Math.round(r.top + scrollY)}px`;
    canvas.style.height = `${Math.round(r.height)}px`;
    dimensiona(document.documentElement.clientWidth, r.height);
    return { ox: 0, oy: r.top };
  }

  // un angolo a forma di L estrusa, come la L del logo: lato lungo in verticale, curva esterna morbida
  const geometrie = new Map();
  function geometria(w, h) {
    const s = Math.max(9.6, Math.min(16.8, w * 0.2)); // spessore (21/12: raddoppiato; 22/12: tutto l'angolo ridotto del 40%, prima 16-28)
    const chiave = `${Math.round(w)}x${Math.round(h)}`;
    if (geometrie.has(chiave)) return geometrie.get(chiave);
    const b = s * 0.3; // la smussatura allarga il profilo: lo disegno più stretto della stessa misura
    const ro = s * 1.3, ri = s * 0.35;
    const L = new THREE.Shape();
    L.moveTo(b, -(h - b));
    L.lineTo(b, -(b + ro));
    L.quadraticCurveTo(b, -b, b + ro, -b);
    L.lineTo(w - b, -b);
    L.lineTo(w - b, -(s - b));
    L.lineTo(s - b + ri, -(s - b));
    L.quadraticCurveTo(s - b, -(s - b), s - b, -(s - b + ri));
    L.lineTo(s - b, -(h - b));
    L.closePath();
    const g = new THREE.ExtrudeGeometry(L, {
      depth: s * 0.5, bevelEnabled: true, bevelThickness: s * 0.45, bevelSize: b, bevelSegments: 10, curveSegments: 24,
    });
    g.translate(0, 0, -s * 0.5);
    geometrie.set(chiave, g);
    return g;
  }

  // un oggetto 3D per ogni angolo HTML, creato quando serve
  const SEGNO = { a1: [1, 1], a2: [-1, 1], a3: [1, -1], a4: [-1, -1] };
  const angoli = new Map(); // elemento .ang -> { mesh, mat, alfa }
  function angoloDi(el) {
    if (angoli.has(el)) return angoli.get(el);
    const mat = smalto.clone();
    const mesh = new THREE.Mesh(geometria(10, 10), mat);
    scene.add(mesh);
    const tipo = ['a1', 'a2', 'a3', 'a4'].find((c) => el.classList.contains(c));
    const a = { mesh, mat, tipo, alfa: 0 };
    angoli.set(el, a);
    return a;
  }

  // fasi: "ingresso" (porte ferme), "volo" (gli angoli della porta scelta vanno ai bordi), "stanza" (lì svaniscono piano)
  let scelta = null, fase = 'ingresso', t0 = 0, durata = 1000;
  const easing = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const api = {
    apri(porta, ms) { scelta = porta; fase = 'volo'; modo = 'schermo'; t0 = performance.now(); durata = ms; },
    senza() { fase = 'stanza'; modo = 'schermo'; },
    mostra() { scelta = null; fase = 'ingresso'; modo = 'pagina'; },
  };

  const MARGINE = 22;
  const INCLINA = Number(Q.get('inclina') ?? 0); // 21/12: dritti, inclinati sembravano storti (?inclina=0.12 per riprovare)
  // velocità delle dissolvenze, legate al tempo e non ai fotogrammi (sul telefono i fotogrammi sono meno):
  // gli angoli arrivati ai bordi svaniscono piano, in circa un secondo e mezzo (scelta di Cristiano del 21/12)
  const SVANISCE = 2.2, VELOCE = 26, NORMALE = 10;
  let prima = performance.now();
  (function giro() {
    requestAnimationFrame(giro);
    const adesso = performance.now();
    const dt = Math.min(0.1, (adesso - prima) / 1000);
    prima = adesso;
    const base = sistema();
    if (!base) { if (canvas.dataset.pieno) { renderer.clear(); canvas.dataset.pieno = ''; } return; }
    const p = fase === 'ingresso' ? 0 : easing(Math.min(1, (performance.now() - t0) / durata));
    const VH = innerHeight, VW = document.documentElement.clientWidth;
    let visibili = 0;
    document.querySelectorAll('.porta .ang').forEach((el) => {
      const a = angoloDi(el);
      const r = el.getBoundingClientRect();
      const mia = scelta && el.closest('.porta') === scelta;
      const vola = mia && fase !== 'ingresso';
      const inScena = r.width > 0 && r.bottom > -50 && r.top < VH + 50;
      const meta = fase === 'ingresso' ? (inScena ? 1 : 0) : fase === 'volo' && mia ? 1 : 0;
      const passo = 1 - Math.exp(-dt * (vola && fase === 'stanza' ? SVANISCE : fase !== 'ingresso' ? VELOCE : NORMALE));
      a.alfa += (meta - a.alfa) * passo;
      if (r.width > 0) { a.w = r.width; a.h = r.height; a.x0 = r.left; a.y0 = r.top; }
      a.mesh.visible = a.alfa > 0.01 && (r.width > 0 || (vola && a.w));
      if (!a.mesh.visible) return;
      visibili++;
      a.mat.opacity = a.alfa;
      a.mat.depthWrite = a.alfa > 0.99;
      const g = geometria(a.w, a.h);
      if (a.mesh.geometry !== g) a.mesh.geometry = g;
      const [sx, sy] = SEGNO[a.tipo];
      // punto d'aggancio: l'angolo esterno del riquadro HTML (in coordinate dello schermo)
      let x = sx > 0 ? a.x0 : a.x0 + a.w, y = sy > 0 ? a.y0 : a.y0 + a.h;
      if (vola) {
        const tx = sx > 0 ? MARGINE : VW - MARGINE, ty = sy > 0 ? margineAlto() : VH - MARGINE;
        x += (tx - x) * p; y += (ty - y) * p;
      }
      a.mesh.position.set(x - base.ox, -(y - base.oy), 0);
      a.mesh.scale.set(sx, sy, 1);
      // ogni angolo è appena girato verso l'esterno, come la L inclinata: così la faccia davanti prende le luci dello studio
      a.mesh.rotation.set(-sy * INCLINA, -sx * INCLINA, 0);
    });
    if (visibili || canvas.dataset.pieno) {
      renderer.render(scene, camera);
      canvas.dataset.pieno = visibili ? '1' : '';
    }
  })();

  return api;
}
