// Il fondo rosso di Chi siamo (due aloni morbidi: uno segue il puntatore, uno respira in alto a destra),
// condiviso dal 21/12/2026 con la schermata di caricamento e con la prima pagina.
// ALONI_GLSL è il calcolo del colore: restituisce il colore come appare sullo schermo (sRGB).
// avviaFondo(canvas) lo disegna da solo su un canvas (WebGL diretto, senza Three.js) e restituisce la funzione per fermarlo.

// #800200 nei valori lineari, come lo passa chi.js allo shader
export const ROSSO_LOCUS = [0.2158605, 0.0006070, 0];

export const ALONI_GLSL = /* glsl */ `
  float alHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float alNoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
    return mix(mix(alHash(i), alHash(i+vec2(1,0)), u.x), mix(alHash(i+vec2(0,1)), alHash(i+vec2(1,1)), u.x), u.y); }
  // uv: posizione sullo schermo da 0 a 1 (in basso a sinistra 0,0); asp: larghezza diviso altezza; mouse in uv
  vec3 aloni(vec2 uv, float asp, vec2 mouse, float t, float scroll, vec3 tinta){
    vec2 a = vec2(asp, 1.0);
    vec2 p = uv * a;
    float g1 = 1.0 - smoothstep(0.0, 0.85, length(p - mouse * a));
    vec2 c2 = vec2(0.82, 0.78) * a + vec2(sin(t*0.12), cos(t*0.1)) * 0.08;
    float g2 = 1.0 - smoothstep(0.0, 1.1, length(p - c2));
    float n = alNoise(p * 2.2 + vec2(t * 0.04, -scroll * 0.6));
    return vec3(0.13, 0.024, 0.02) + tinta * (g1 * g1 * 0.42 + g2 * g2 * 0.56) * (0.75 + n * 0.5);
  }
`;

// il puntatore, già ammorbidito come in Chi siamo (si avvicina piano)
const mouseVero = [0.5, 0.5];
export const mouseMorbido = [0.5, 0.5];
addEventListener('pointermove', (e) => { mouseVero[0] = e.clientX / innerWidth; mouseVero[1] = 1 - e.clientY / innerHeight; }, { passive: true });
export function avanzaMouse() {
  mouseMorbido[0] += (mouseVero[0] - mouseMorbido[0]) * 0.04;
  mouseMorbido[1] += (mouseVero[1] - mouseMorbido[1]) * 0.04;
}

export function avviaFondo(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
  if (!gl) return () => {};
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, 'precision highp float;\n' + src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 position; varying vec2 vUv; void main(){ vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, ALONI_GLSL + `
    uniform float uTime, uAsp; uniform vec2 uMouse; uniform vec3 uColor; varying vec2 vUv;
    void main(){ gl_FragColor = vec4(aloni(vUv, uAsp, uMouse, uTime, 0.0, uColor), 1.0); }`));
  gl.linkProgram(p);
  gl.useProgram(p);
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(p, 'position');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(p, n);
  gl.uniform3f(U('uColor'), ...ROSSO_LOCUS);
  const pixel = Math.min(devicePixelRatio, 1.5);
  const dimensiona = () => {
    canvas.width = Math.round(innerWidth * pixel); canvas.height = Math.round(innerHeight * pixel);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  dimensiona();
  addEventListener('resize', dimensiona);
  const t0 = performance.now();
  let vivo = true;
  (function giro() {
    if (!vivo) return;
    avanzaMouse();
    gl.uniform1f(U('uTime'), (performance.now() - t0) / 1000);
    gl.uniform1f(U('uAsp'), innerWidth / innerHeight);
    gl.uniform2f(U('uMouse'), ...mouseMorbido);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    requestAnimationFrame(giro);
  })();
  return () => { vivo = false; removeEventListener('resize', dimensiona); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
