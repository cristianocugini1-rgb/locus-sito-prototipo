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
  scene.add(new THREE.AmbientLight('#ffd9c0', 0.25));
  const key = new THREE.DirectionalLight('#ffb27a', 1.6); key.position.set(0.5, 0.6, 1); scene.add(key);
  const rim = new THREE.DirectionalLight('#ff2a10', 2.2); rim.position.set(-0.6, -0.4, -0.5); scene.add(rim);

  // lo smalto rosso lucido della L (lMat in main.js), trasparente solo per farlo sparire e ricomparire
  const smalto = new THREE.MeshPhysicalMaterial({
    color: '#8a0603', metalness: 0, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, specularColor: new THREE.Color('#ffd9c8'),
    sheen: 0.4, sheenColor: new THREE.Color('#ff5030'), sheenRoughness: 0.4,
    iridescence: 0.12, iridescenceIOR: 1.4, envMapIntensity: 1.5, transparent: true,
  });

  // camera in prospettiva sistemata in modo che il piano z = 0 coincida con i pixel della pagina:
  // così ogni angolo vede lo studio da un punto un po' diverso, come oggetti veri
  // prospettiva stretta: con 30 gradi i fianchi degli angoli lontani dal centro si vedevano e sembravano storti
  const FOV = 12;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 20000);
  let W = 0, H = 0;
  const dimensiona = () => {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const D = (H / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    camera.position.set(W / 2, -H / 2, D);
    camera.near = D * 0.5; camera.far = D * 2;
    camera.lookAt(W / 2, -H / 2, 0);
    camera.updateProjectionMatrix();
  };
  dimensiona();
  addEventListener('resize', dimensiona);

  // un angolo a forma di L estrusa, come la L del logo: lato lungo in verticale, curva esterna morbida
  const geometrie = new Map();
  function geometria(w, h) {
    const s = Math.max(16, Math.min(28, w * 0.2)); // spessore (21/12: raddoppiato, Cristiano li trovava sottili)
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

  // la stanza: gli angoli della porta scelta volano ai bordi dello schermo mentre la stanza si apre
  let scelta = null, stanzaAperta = false, t0 = 0, durata = 1000, verso = 1;
  const easing = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const api = {
    apri(porta, ms) { scelta = porta; stanzaAperta = true; t0 = performance.now(); durata = ms; verso = 1; },
    senza() { scelta = null; stanzaAperta = true; },
    mostra() { scelta = null; stanzaAperta = false; },
    chiudi(ms) {
      if (!stanzaAperta) return;
      t0 = performance.now(); durata = ms; verso = -1;
      setTimeout(() => { stanzaAperta = false; scelta = null; }, ms);
    },
  };

  const MARGINE = 22;
  const INCLINA = Number(Q.get('inclina') ?? 0); // 21/12: dritti, inclinati sembravano storti (?inclina=0.12 per riprovare)
  (function giro() {
    requestAnimationFrame(giro);
    const ora = performance.now();
    let p = Math.min(1, (ora - t0) / durata);
    p = easing(verso > 0 ? p : 1 - p);
    let visibili = 0;
    document.querySelectorAll('.porta .ang').forEach((el) => {
      const a = angoloDi(el);
      const r = el.getBoundingClientRect();
      const inScena = r.width > 0 && r.bottom > -50 && r.top < H + 50;
      const mia = scelta && el.closest('.porta') === scelta;
      // si vedono sull'ingresso; a stanza aperta restano solo quelli della porta scelta
      const meta = inScena && (!stanzaAperta || mia) ? 1 : 0;
      a.alfa += (meta - a.alfa) * (stanzaAperta && !mia ? 0.35 : 0.15);
      a.mesh.visible = a.alfa > 0.01 && r.width > 0;
      if (!a.mesh.visible) return;
      visibili++;
      a.mat.opacity = a.alfa;
      a.mat.depthWrite = a.alfa > 0.99;
      const g = geometria(r.width, r.height);
      if (a.mesh.geometry !== g) a.mesh.geometry = g;
      const [sx, sy] = SEGNO[a.tipo];
      // punto d'aggancio: l'angolo esterno del riquadro HTML
      let x = sx > 0 ? r.left : r.right, y = sy > 0 ? r.top : r.bottom;
      if (mia) {
        const tx = sx > 0 ? MARGINE : W - MARGINE, ty = sy > 0 ? margineAlto() : H - MARGINE;
        x += (tx - x) * p; y += (ty - y) * p;
      }
      a.mesh.position.set(x, -y, 0);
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
