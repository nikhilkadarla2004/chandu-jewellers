/* Real 3D versions of the two jewellery scenes, drawn with three.js (vendor/three, MIT licence).
   js/necklace.js draws the hand-made version first and fetches this file once the page is usable.
   This file reuses the same designs and timings, then swaps its canvas in. If the phone is too slow,
   or anything fails, the hand-made version stays (or comes back).
   They are illustrations, not photos of real pieces. */
import * as T from '../vendor/three/three.module.min.js';

const api = window.CJScenes;
const K = api ? api.mats : null;
const D = 4.6; // camera distance, the same as the hand-made version

const DITHER = 'float dn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (dn >= ALPHA) discard;';

// ---------- A small photo studio to reflect: soft boxes, a warm bounce from the cloth, pin lights for the stones ----------
function studio() {
  const s = new T.Scene();
  function mat(r, g, b, side) {
    const m = new T.MeshBasicMaterial({ side: side || T.DoubleSide, toneMapped: false });
    m.color.setRGB(r, g, b);
    return m;
  }
  s.add(new T.Mesh(new T.BoxGeometry(24, 24, 24), mat(0.20, 0.13, 0.09, T.BackSide)));
  function panel(w, h, x, y, z, k, c) {
    const p = new T.Mesh(new T.PlaneGeometry(w, h), mat(c[0] * k, c[1] * k, c[2] * k));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p);
  }
  panel(6, 6, -6, 7, 6, 7, [1, 0.96, 0.9]);      // key soft box, upper left, on the camera side
  panel(2.4, 8, 8, 1, 5, 4.5, [1, 0.86, 0.66]);  // warm strip on the right
  panel(9, 2.5, 0, 10, 1, 5, [1, 0.95, 0.86]);   // overhead
  panel(10, 4, 0, -9, 4, 1.1, [0.95, 0.42, 0.34]); // light bounced off the maroon cloth
  panel(3, 7, -9, 0, -4, 2.5, [1, 0.9, 0.78]);   // rim lights behind
  panel(3, 7, 9, 2, -5, 2.5, [1, 0.9, 0.78]);
  panel(5, 3, 1.5, 0.5, 10, 0.02, [1, 1, 1]);    // the dark camera side, so facets can go black
  let seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  for (let i = 0; i < 18; i++) {
    const a = rnd() * Math.PI * 2, up = 0.15 + rnd() * 0.8, r = Math.sqrt(1 - up * up);
    panel(0.36, 0.36, Math.cos(a) * r * 10, Math.sin(a) * r * 10, up * 10, 55, [1, 0.97, 0.92]);
  }
  return s;
}

// ---------- Shapes ----------
// The crown of a round brilliant cut: table, 8 stars, 8 kites, 16 upper girdle facets. Each facet is flat.
function brilliant() {
  const pos = [], nor = [], S = Math.PI / 4, H = S / 2;
  const P = (r, a, z) => new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);
  const zt = 0.3, rt = 0.56, zm = 0.17, rm = 0.8;
  const a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
  function face(v) {
    if (v.length === 4) { a.subVectors(v[2], v[0]); b.subVectors(v[3], v[1]); } else { a.subVectors(v[1], v[0]); b.subVectors(v[2], v[0]); }
    n.crossVectors(a, b).normalize();
    if (n.z < 0) n.negate();
    for (let i = 1; i < v.length - 1; i++) {
      const tri = [v[0], v[i], v[i + 1]];
      a.subVectors(tri[1], tri[0]); b.subVectors(tri[2], tri[0]);
      if (a.cross(b).dot(n) < 0) tri.reverse();
      tri.forEach(function (p) { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); });
    }
  }
  const table = [];
  for (let k = 0; k < 8; k++) table.push(P(rt, k * S, zt));
  face(table.slice(0, 4)); face([table[0], table[3], table[4], table[7]]); face(table.slice(4, 8));
  for (let k = 0; k < 8; k++) {
    const t0 = P(rt, k * S, zt), t1 = P(rt, (k + 1) * S, zt), m0 = P(rm, k * S - H, zm), m1 = P(rm, k * S + H, zm);
    face([t0, t1, m1]);
    face([t0, m0, P(1, k * S, 0), m1]);
    face([m1, P(1, k * S, 0), P(1, k * S + H, 0)]);
    face([m1, P(1, k * S + H, 0), P(1, (k + 1) * S, 0)]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  return g;
}
function lathe(points, seg) {
  return new T.LatheGeometry(points.map(function (p) { return new T.Vector2(p[0], p[1]); }), seg).rotateX(Math.PI / 2);
}
// gold back plate: gently domed, rolled rim. Its v coordinate runs from the centre to the edge.
function plateShape() {
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const r = i / 40;
    let h = 0.05 * (1 - r * r);
    if (r > 0.94) h = 0.03 * Math.sin((r - 0.94) / 0.06 * Math.PI) - (r - 0.94) * 0.5;
    pts.push([Math.max(r, 0.0001), h]);
  }
  return lathe(pts, 96);
}
// the engraving on the plate, as a height map: x runs round the plate, y from the centre to the edge
function engraving() {
  const w = 1024, h = 256, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const r = 1 - y / (h - 1);
    for (let x = 0; x < w; x++) {
      const ang = x / w * Math.PI * 2;
      let v = 0.5;
      if (r < 0.66) v += 0.16 * Math.sin(r * 160);
      else if (r > 0.71 && r < 0.92) {
        const u = (r - 0.71) / 0.21, petal = Math.abs(Math.sin(ang * 14));
        v += 0.42 * Math.sin(u * Math.PI) * (0.25 + 0.75 * petal) - 0.1;
      } else if (r < 0.94) v -= 0.3;
      const o = (y * w + x) * 4, q = Math.max(0, Math.min(255, v * 255));
      img.data[o] = img.data[o + 1] = img.data[o + 2] = q; img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = T.RepeatWrapping; t.anisotropy = 4;
  return t;
}
function star() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d'), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.2, 'rgba(255,245,225,.35)'); g.addColorStop(1, 'rgba(255,240,220,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = 'rgba(255,250,240,.9)';
  ctx.fillRect(2, 31, 60, 2); ctx.fillRect(31, 2, 2, 60);
  return new T.CanvasTexture(c);
}

// ---------- Materials ----------
function dithered(m) { // lets each copy fade in on its own, by leaving out a share of its pixels
  m.onBeforeCompile = function (sh) {
    sh.vertexShader = 'attribute float aAlpha;\nvarying float vAlpha;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlpha = aAlpha;');
    sh.fragmentShader = 'varying float vAlpha;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif (vAlpha < 0.995) { ' + DITHER.replace('ALPHA', 'vAlpha') + ' }');
  };
  return m;
}
const GEM_VS = 'varying vec3 vLocal; varying vec3 vN; varying vec3 vWorld;' +
  'void main(){ vLocal = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
// A cut stone. Light is followed into the stone through the facet you are looking at, off two pavilion facets
// and back out, once for each of red, green and blue with a slightly different bend, which gives the fire.
const GEM_FS = [
  'uniform samplerCube env; uniform mat4 modelMatrix; uniform vec3 tint; uniform vec3 body;',
  'uniform float ior; uniform float disp; uniform float f0; uniform float alpha; uniform float flash; uniform float gain; uniform float white; uniform float punch;',
  'varying vec3 vLocal; varying vec3 vN; varying vec3 vWorld;',
  'vec3 look(vec3 d){ return textureCube(env, vec3(-d.x, d.y, d.z)).rgb; }',
  'void main(){',
  '  if (alpha < 0.995) { ' + DITHER.replace('ALPHA', 'alpha') + ' }',
  '  mat3 M = mat3(modelMatrix);',
  '  vec3 N = normalize(vN);',
  '  vec3 V = normalize((cameraPosition - vWorld) * M);',
  '  float F = f0 + (1.0 - f0) * pow(1.0 - max(dot(N, V), 0.0), 5.0);',
  '  vec3 surf = look(normalize(M * reflect(-V, N)));',
  '  vec3 inner = vec3(0.0);',
  '  for (int c = 0; c < 3; c++) {',
  '    float n = ior + disp * (float(c) - 1.0);',
  '    vec3 d = refract(-V, N, 1.0 / n);',
  '    vec3 p = vLocal;',
  '    for (int b = 0; b < 2; b++) {',
  '      vec2 h = p.xy + d.xy * 0.5;',
  '      float a = atan(h.y, h.x);',
  '      float ang = dot(h, h) > 0.3 ? (floor(a / 0.3926991) + 0.5) * 0.3926991 : floor(a / 0.7853982 + 0.5) * 0.7853982;',
  '      d = reflect(d, vec3(-cos(ang) * 0.66, -sin(ang) * 0.66, 0.75));',
  '      p = vec3(h * 0.6, 0.0) + d * 0.25;',
  '    }',
  '    vec3 ne = normalize(vec3(N.xy * 0.6, 1.0));',
  '    vec3 o = refract(d, -ne, n);',
  '    if (dot(o, o) < 0.01) o = reflect(d, -ne);',
  '    float s = look(normalize(M * o))[c];',
  '    inner[c] = d.z > 0.0 ? s : s * 0.12;', // light that leaks out of the back shows as a dark facet
  '  }',
  '  inner = mix(inner, vec3(dot(inner, vec3(0.3333))), white);', // a white stone only keeps a little of the room's colour
  '  vec3 col = surf * F + (1.0 - F) * (pow(inner, vec3(punch)) * gain * tint + body) + flash * vec3(1.0, 0.92, 0.75);',
  '  gl_FragColor = vec4(col, 1.0);',
  '  #include <tonemapping_fragment>',
  '  #include <colorspace_fragment>',
  '}'
].join('\n');
const GEMS = {};
if (K) {
  GEMS[K.DIAMOND] = { tint: [0.97, 0.99, 1.0], body: [0.02, 0.02, 0.025], ior: 2.42, disp: 0.06, f0: 0.17, gain: 2.3, white: 0.6, punch: 1.35 };
  GEMS[K.RUBY] = { tint: [1.0, 0.012, 0.06], body: [0.085, 0.0, 0.008], ior: 1.77, disp: 0.015, f0: 0.08, gain: 3.4, white: 0.3, punch: 1.6 };
  GEMS[K.EMERALD] = { tint: [0.015, 0.75, 0.26], body: [0.0, 0.06, 0.02], ior: 1.58, disp: 0.012, f0: 0.06, gain: 3.0, white: 0.3, punch: 1.5 };
}

function make(name) {
  const model = api.models[name], scrolled = !!model.scrolled, old = api.get(name), still = api.still;
  const END = model.end;
  const canvas = document.createElement('canvas');
  const phone = window.innerWidth < 720;
  let ratio = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
  const renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: ratio < 2 });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  // reflections
  const room = studio();
  const pmrem = new T.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(room, 0.03).texture;
  const cubeRT = new T.WebGLCubeRenderTarget(256, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  new T.CubeCamera(0.1, 50, cubeRT).update(renderer, room);
  pmrem.dispose();

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.set(0, 0, D);
  const key = new T.DirectionalLight(0xfff0da, 4.2);
  key.position.set(-3.2, 4.2, 2.6);
  scene.add(key);
  const fill = new T.DirectionalLight(0xffc9a8, 1.3); // warm light off the cloth, from below right
  fill.position.set(3, -2.5, 2.5);
  scene.add(fill);
  const group = new T.Group();
  scene.add(group);

  // ---------- The pieces: the same list the hand-made version uses ----------
  const pieces = [];
  let seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  model.build(function (x, y, z, r, mat, at, dur, reach) {
    const fly = reach > 0.5, a = rnd() * Math.PI * 2, far = fly ? reach * (0.25 + rnd() * 0.3) : reach * 0.3;
    pieces.push({ x: x, y: y, z: z, r: r, mat: mat, at: at, dur: dur, fly: fly, seed: rnd(),
      sx: x + far * Math.cos(a), sy: y + far * Math.sin(a), sz: z + (fly ? 1.5 + rnd() * 1.2 : 0) });
  });
  const isGem = function (p) { return p.mat === K.RUBY || p.mat === K.EMERALD || p.mat === K.DIAMOND; };
  // seat every stone in its setting; stones on the chain get a small setting of their own
  const cups = pieces.filter(function (p) { return p.mat === K.CUP; });
  pieces.filter(isGem).forEach(function (g) {
    let cup = cups.find(function (c) { return Math.abs(c.x - g.x) < 0.002 && Math.abs(c.y - g.y) < 0.002; });
    if (!cup) {
      cup = { x: g.x, y: g.y, z: g.z - 0.1 * g.r, r: g.r / 0.86, mat: K.CUP, at: Math.max(0, g.at - 0.7), dur: 0.6, fly: false, seed: 0.5 };
      cup.sx = cup.x; cup.sy = cup.y; cup.sz = cup.z;
      pieces.push(cup);
    }
    g.r = cup.r * 0.86; g.z = cup.z + 0.1 * cup.r;
    g.sz = g.z + (g.sz - g.z > 1 ? g.sz - g.z : 2);
  });

  const gold = dithered(new T.MeshPhysicalMaterial({ metalness: 1, roughness: 0.17, envMapIntensity: 1.15 }));
  gold.color.setRGB(1.0, 0.66, 0.24);
  const plateGold = dithered(new T.MeshPhysicalMaterial({ metalness: 1, roughness: 0.3, envMapIntensity: 1.1, bumpMap: engraving(), bumpScale: 2.2, side: T.DoubleSide }));
  plateGold.color.setRGB(1.0, 0.65, 0.23);
  const cupGold = dithered(new T.MeshPhysicalMaterial({ metalness: 1, roughness: 0.2, envMapIntensity: 1.15, side: T.DoubleSide }));
  cupGold.color.setRGB(1.0, 0.64, 0.22);
  // pearl: a soft warm body under a glossy skin, with a faint play of colour
  const pearl = dithered(new T.MeshPhysicalMaterial({
    color: 0xfff6ee, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.16,
    sheen: 0.5, sheenRoughness: 0.5, sheenColor: 0xffd9cc, iridescence: 0.3, iridescenceIOR: 1.25,
    emissive: 0x4a2a22, emissiveIntensity: 0.35, envMapIntensity: 0.4
  }));

  // each material carries the studio itself, so its own strength setting applies
  [gold, plateGold, cupGold, pearl].forEach(function (m) { m.envMap = envMap; });

  function instanced(geo, material, kind) {
    const list = pieces.filter(function (p) { return p.mat === kind; });
    if (!list.length) return null;
    const g = geo.clone();
    const alpha = new T.InstancedBufferAttribute(new Float32Array(list.length), 1);
    alpha.setUsage(T.DynamicDrawUsage);
    g.setAttribute('aAlpha', alpha);
    const mesh = new T.InstancedMesh(g, material, list.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh: mesh, alpha: alpha, list: list };
  }
  const sets = [
    instanced(new T.SphereGeometry(1, 18, 12), gold, K.GOLD),
    instanced(new T.SphereGeometry(1, 36, 24), pearl, K.PEARL),
    instanced(plateShape(), plateGold, K.PLATE),
    instanced(lathe([[0.0001, -0.12], [0.86, -0.12], [1.0, 0.02], [0.985, 0.15], [0.93, 0.2], [0.87, 0.16], [0.845, 0.02], [0.0001, 0.0]], 40), cupGold, K.CUP)
  ].filter(Boolean);
  const pearls = sets.find(function (s) { return s.mesh.material === pearl; });
  if (pearls) {
    const c = new T.Color();
    pearls.list.forEach(function (p, i) { c.setRGB(1, 0.97 - 0.05 * p.seed, 0.95 - 0.07 * p.seed); pearls.mesh.setColorAt(i, c); });
  }

  const cut = brilliant();
  const gems = pieces.filter(isGem).map(function (p) {
    const g = GEMS[p.mat];
    const m = new T.ShaderMaterial({ vertexShader: GEM_VS, fragmentShader: GEM_FS, uniforms: {
      env: { value: cubeRT.texture }, tint: { value: new T.Vector3().fromArray(g.tint) }, body: { value: new T.Vector3().fromArray(g.body) },
      ior: { value: g.ior }, disp: { value: g.disp }, f0: { value: g.f0 }, gain: { value: g.gain }, white: { value: g.white }, punch: { value: g.punch }, alpha: { value: 0 }, flash: { value: 0 }
    } });
    const mesh = new T.Mesh(cut, m);
    mesh.frustumCulled = false;
    group.add(mesh);
    return { p: p, mesh: mesh, u: m.uniforms };
  });

  // soft contact shadows: a dark blur just behind each piece, falling on whatever lies behind it
  const shadowed = pieces.filter(function (p) { return !isGem(p); });
  const blobGeo = new T.PlaneGeometry(2, 2);
  const blobAlpha = new T.InstancedBufferAttribute(new Float32Array(shadowed.length), 1);
  blobAlpha.setUsage(T.DynamicDrawUsage);
  blobGeo.setAttribute('aAlpha', blobAlpha);
  const blobs = new T.InstancedMesh(blobGeo, new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'attribute float aAlpha; varying float vA; varying vec2 vU; void main(){ vA = aAlpha; vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float vA; varying vec2 vU; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, vA * smoothstep(1.0, 0.2, length(vU))); }'
  }), shadowed.length);
  blobs.instanceMatrix.setUsage(T.DynamicDrawUsage);
  blobs.frustumCulled = false;
  group.add(blobs);

  const glints = [0, 1, 2].map(function () {
    const s = new T.Sprite(new T.SpriteMaterial({ map: star(), blending: T.AdditiveBlending, depthTest: false, transparent: true, opacity: 0 }));
    s.scale.setScalar(0.001); group.add(s);
    return s;
  });

  // ---------- Frame ----------
  let W = 0, H = 0, clock = still ? END + 1 : 0, target = clock, time = 0, last = 0, raf = 0;
  let shown = false, onScreen = true, dead = false, yaw = 0, dragYaw = 0, dragging = false, dragX = 0, tiltX = 0, tiltY = 0;
  let fitLift = 0;
  const mtx = new T.Matrix4(), pos = new T.Vector3(), quat = new T.Quaternion(), scl = new T.Vector3(), flat = new T.Quaternion();

  function resize(box) {
    box = box || canvas.getBoundingClientRect();
    const w = Math.round(box.width), h = Math.round(box.height);
    if (!w || !h) return W > 0;
    if (w !== W || h !== H || renderer.getPixelRatio() !== ratio) {
      W = w; H = h;
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      const fit = model.fit(window.innerWidth < 720);
      const scale = Math.min(w * fit.wide / fit.w, h * fit.tall / fit.h); // pixels per unit at the piece
      camera.aspect = w / h;
      camera.fov = 2 * Math.atan(h / scale / 2 / D) * 180 / Math.PI;
      camera.updateProjectionMatrix();
      fitLift = fit.lift + (0.5 - fit.top - fit.tall / 2) * h / scale;
    }
    return true;
  }
  function where(b) { // where a piece is at this moment: b.px, b.py, b.pz, size b.s, how solid b.a, how far along b.e
    const t = Math.min(Math.max((clock - b.at) / b.dur, 0), 1), e = 1 - (1 - t) * (1 - t);
    let x = b.sx + (b.x - b.sx) * e, y = b.sy + (b.y - b.sy) * e;
    const z = b.sz + (b.z - b.sz) * e;
    if (b.fly) { const sw = (1 - e) * 0.7, cs = Math.cos(sw), sn = Math.sin(sw), x0 = x; x = x0 * cs - y * sn; y = x0 * sn + y * cs; }
    const since = clock - b.at - b.dur;
    let s = b.r;
    if (!b.fly) s *= 0.4 + 0.6 * e;
    else if (!still && since > 0 && since < 0.3) s *= 1 - 0.05 * Math.sin(since / 0.3 * Math.PI); // presses into its seat
    b.px = x; b.py = y; b.pz = z; b.s = s; b.e = e; b.since = since;
    b.a = t <= 0 ? 0 : (b.fly ? Math.min(t * 2.5, 1) : Math.min(t * 4, 1));
  }
  function draw() {
    if (dead || !resize()) return;
    let i, b;
    for (i = 0; i < pieces.length; i++) where(pieces[i]);
    sets.forEach(function (set) {
      for (let j = 0; j < set.list.length; j++) {
        b = set.list[j];
        pos.set(b.px, b.py, b.pz); scl.setScalar(b.a > 0 ? b.s : 0.00001);
        set.mesh.setMatrixAt(j, mtx.compose(pos, flat, scl));
        set.alpha.array[j] = b.a;
      }
      set.mesh.instanceMatrix.needsUpdate = true; set.alpha.needsUpdate = true;
    });
    for (i = 0; i < shadowed.length; i++) {
      b = shadowed[i];
      const big = b.mat === K.PLATE;
      pos.set(b.px + b.s * (big ? 0.05 : 0.2), b.py - b.s * (big ? 0.09 : 0.3), b.pz - (big ? 0.02 : 0));
      scl.setScalar(b.s * (big ? 1.1 : 1.32));
      blobs.setMatrixAt(i, mtx.compose(pos, flat, scl));
      blobAlpha.array[i] = b.a * b.e * b.e * (big ? 0.5 : 0.46);
    }
    blobs.instanceMatrix.needsUpdate = true; blobAlpha.needsUpdate = true;
    gems.forEach(function (g) {
      b = g.p;
      g.mesh.position.set(b.px, b.py, b.pz);
      g.mesh.rotation.set(b.fly ? (1 - b.e) * 1.6 : 0, b.fly ? (1 - b.e) * -1.1 : 0, b.seed * 6.283 + (1 - b.e) * 2.4);
      g.mesh.scale.set(b.s, b.s, b.s * 0.9);
      g.mesh.visible = b.a > 0;
      g.u.alpha.value = b.a;
      g.u.flash.value = !still && b.since > -0.05 && b.since < 0.4 ? 0.5 * (1 - Math.abs(b.since) / 0.4) : 0;
    });
    glints.forEach(function (s, k) { // passing glints
      const phase = time * 0.5 + k * 0.31, turn = Math.floor(phase), f = phase - turn;
      b = pieces[Math.abs((turn * 131 + k * 71) % pieces.length)];
      const on = !still && clock > 3 && b.e > 0.99 && b.mat !== K.PLATE && f < 0.5 ? Math.sin(f / 0.5 * Math.PI) : 0;
      s.material.opacity = on * 0.8;
      s.scale.setScalar(Math.max(0.001, 0.2 * on));
      s.position.set(b.px - b.s * 0.3, b.py + b.s * 0.35, b.pz + b.s);
    });
    group.position.y = fitLift;
    group.rotation.set(tiltY * 0.12, yaw + tiltX * 0.1 + (scrolled ? (clock / END - 0.5) * 0.16 : 0), 0);
    renderer.render(scene, camera);
  }

  // slow phones: first drop to one pixel per pixel, then hand back to the hand-made version
  let watch = 0, slow = 0, stage = 0, fps = 0;
  function frame(now) {
    raf = 0;
    const real = last ? now - last : 16;
    const dt = Math.min(real / 1000, 0.05);
    last = now;
    time += dt;
    if (scrolled) clock += (target - clock) * Math.min(1, dt * 7);
    else clock += dt;
    if (!dragging) dragYaw *= Math.pow(0.5, dt);
    const idle = Math.min(Math.max((clock - END + 1.5) / 3, 0), 1);
    yaw = dragYaw + idle * (scrolled ? 0.22 : 0.42) * Math.sin(time * 0.55);
    draw();
    if (stage < 2 && ++watch > 20) {
      slow += real;
      if (watch === 80) {
        fps = 60000 / slow;
        if (fps < 24) {
          if (stage === 0 && ratio > 1) { ratio = 1; stage = 1; watch = 0; slow = 0; }
          else { stage = 2; api.swap(name, old); dispose(); return; }
        } else stage = 2;
      }
    }
    loop();
  }
  function running() { return shown && onScreen && !document.hidden && !still && !dead; }
  function loop() { if (!raf && running()) raf = requestAnimationFrame(frame); }
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
  function refresh() {
    if (running()) return loop();
    halt();
    if (still && shown) { yaw = dragYaw; draw(); }
  }
  function dispose() {
    if (dead) return;
    dead = true; halt();
    try { renderer.dispose(); renderer.forceContextLoss(); } catch (e) { /* already gone */ }
  }

  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', function () { if (shown && !dead) requestAnimationFrame(draw); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { onScreen = en[en.length - 1].isIntersecting; refresh(); }).observe(canvas);
  }
  canvas.addEventListener('pointerdown', function (e) { dragging = true; dragX = e.clientX; });
  canvas.addEventListener('pointermove', function (e) {
    const box = canvas.getBoundingClientRect(); // moving over the piece tips it a little, which moves the light in the stones
    tiltX = (e.clientX - box.left) / box.width - 0.5; tiltY = (e.clientY - box.top) / box.height - 0.5;
    if (dragging) { dragYaw = Math.max(-1.1, Math.min(1.1, dragYaw + (e.clientX - dragX) * 0.008)); dragX = e.clientX; }
    if (still) refresh();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { canvas.addEventListener(ev, function () { dragging = false; }); });
  canvas.addEventListener('webglcontextlost', function () { if (!dead) { dead = true; halt(); api.swap(name, old); } });

  // build the shaders and draw once before the canvas is shown, so the swap does not stutter
  resize(old.canvas.getBoundingClientRect());
  if (!still && !scrolled) clock = old.at();
  if (W) draw();

  return {
    canvas: canvas,
    still: still,
    real3d: true,
    show: function () { shown = true; if (!still && !scrolled && old.at) clock = Math.max(clock, old.at()); requestAnimationFrame(function () { draw(); refresh(); }); },
    hide: function () { shown = false; halt(); },
    progress: function (p) { if (!still) target = p * (END + 0.4); },
    at: function () { return clock; },
    seek: function (t, turn) { clock = target = t; time += 0.4; yaw = turn || 0; draw(); }, // for checking a moment by hand
    stats: function () { renderer.getContext().finish(); return { fps: fps, ratio: ratio, pieces: pieces.length, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; }
  };
}

function upgrade(name) {
  try {
    if (!api.get(name) || api.get(name).real3d) return;
    api.swap(name, make(name));
  } catch (e) {
    if (window.console) console.warn('3D scene kept in its simpler form:', e && e.message);
  }
}

if (api && K) {
  upgrade('necklace');
  const section = document.getElementById('assembly');
  if (section && api.get('pendant')) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); upgrade('pendant'); }
      }, { rootMargin: '120% 0px' });
      io.observe(section);
    } else upgrade('pendant');
  }
}
