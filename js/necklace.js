/* 3D necklace for the home banner. Plain WebGL, no libraries.
   Every bead is a flat square shaded to look like a sphere; positions are worked out here each frame.
   It is an illustration, not a photo of a real piece.
   window.CJNecklace is null when WebGL is not available, and the banner then shows photos only. */
window.CJNecklace = (function () {
  'use strict';

  var canvas = document.createElement('canvas');
  var opts = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' };
  var gl = null;
  try { gl = canvas.getContext('webgl', opts); } catch (e) { /* not supported */ }
  if (!gl) return null;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var GOLD = 0, PEARL = 1, RUBY = 2, SHADOW = 3, SPARK = 4, EMERALD = 5;

  // ---------- Shaders ----------
  var VS = 'attribute vec2 p; attribute vec2 uv; attribute vec4 m; uniform vec2 res; varying vec2 v; varying vec4 k;' +
    'void main(){ v = uv; k = m; gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0); }';
  var FS = [
    'precision mediump float;',
    'varying vec2 v; varying vec4 k;', // k = material, alpha, flash, radius in pixels
    // a small photo studio: warm floor, two soft boxes, a rim light
    'vec3 studio(vec3 r){',
    '  vec3 c = mix(vec3(0.16,0.05,0.06), vec3(0.62,0.50,0.38), smoothstep(-0.7,0.5,r.y));',
    '  c = mix(c, vec3(0.20,0.10,0.09), smoothstep(0.05,0.45,r.y) * (1.0 - smoothstep(0.45,0.8,r.y)) * 0.55);',
    '  c += vec3(1.0,0.96,0.88) * smoothstep(0.80,0.97, dot(r, normalize(vec3(-0.55,0.65,0.52)))) * 1.25;',
    '  c += vec3(1.0,0.86,0.62) * smoothstep(0.82,0.99, dot(r, normalize(vec3(0.75,0.15,0.45)))) * 0.75;',
    '  c += vec3(1.0,0.93,0.82) * smoothstep(0.55,0.95, r.y) * 0.35;',
    '  return c;',
    '}',
    'void main(){',
    '  float d = length(v); float a = k.y; int mat = int(k.x + 0.5);',
    '  if (mat == 3) { a *= smoothstep(1.0, 0.2, d); gl_FragColor = vec4(0.0,0.0,0.0,a); return; }',
    '  if (mat == 4) {',
    '    float s = max(0.0, 1.0 - d) * 0.45 + max(0.0, 1.0 - abs(v.x)*9.0) * max(0.0, 1.0 - abs(v.y)) + max(0.0, 1.0 - abs(v.y)*9.0) * max(0.0, 1.0 - abs(v.x));',
    '    s = clamp(s, 0.0, 1.0) * a; gl_FragColor = vec4(vec3(1.0,0.95,0.82)*s, s); return;',
    '  }',
    '  float px = 1.5 / max(k.w, 1.5);',
    '  a *= 1.0 - smoothstep(1.0 - px, 1.0, d);',
    '  if (a <= 0.003) discard;',
    '  vec3 n = vec3(v.x, -v.y, sqrt(max(0.0, 1.0 - d*d)));',
    '  vec3 r = reflect(vec3(0.0,0.0,-1.0), n);',
    '  vec3 L = normalize(vec3(-0.5,0.7,0.55));',
    '  float diff = max(dot(n, L), 0.0); float rim = pow(1.0 - n.z, 2.5);',
    '  vec3 c;',
    '  if (mat == 0) {', // gold
    '    c = studio(r) * vec3(1.12,0.82,0.36) + vec3(0.16,0.09,0.01) + pow(max(dot(r,L),0.0), 40.0) * vec3(1.0,0.92,0.7);',
    '  } else if (mat == 1) {', // pearl
    '    c = vec3(0.93,0.89,0.83) * (0.50 + 0.48 * (dot(n,L)*0.5+0.5));',
    '    c += rim * mix(vec3(0.95,0.62,0.70), vec3(0.60,0.78,0.95), n.x*0.5+0.5) * 0.45;',
    '    c = mix(c, studio(r), 0.16);',
    '    c += pow(max(dot(r,L),0.0), 18.0) * 0.55 + vec3(0.30,0.16,0.08) * max(-n.y,0.0) * rim;',
    '  } else {', // cut stones
    '    vec3 base = mat == 2 ? vec3(0.62,0.02,0.12) : vec3(0.02,0.40,0.24);',
    '    float facet = abs(sin(atan(v.y, v.x) * 4.0)) * step(0.45, d);',
    '    c = base * (0.45 + 0.75 * diff + 0.35 * facet) + base * pow(max(n.z,0.0), 3.0) * 0.6;',
    '    c += pow(max(dot(r,L),0.0), 60.0) * 1.0 + studio(r) * rim * 0.35;',
    '  }',
    '  c += k.z * vec3(1.0,0.85,0.55);',
    '  gl_FragColor = vec4(min(c, 1.0) * a, a);',
    '}'
  ].join('\n');

  // ---------- The necklace ----------
  var beads = [], seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function add(x, y, z, r, mat, at, dur, reach) {
    // each bead starts somewhere on a wide shell around the scene and flies to its place
    var a = rnd() * Math.PI * 2, b = Math.acos(2 * rnd() - 1), far = reach * (0.7 + rnd() * 0.6);
    beads.push({ x: x, y: y, z: z, r: r, mat: mat, at: at, dur: dur,
      sx: x + far * Math.sin(b) * Math.cos(a), sy: y + far * Math.sin(b) * Math.sin(a), sz: z + far * Math.cos(b) * 0.8 });
  }
  // U-shaped drop of a long haram; t = 0 at the top left, 1 at the top right
  function curve(t, k) {
    var s = Math.sin(Math.PI * t);
    return [-Math.cos(Math.PI * t) * 0.98 * k, 1.15 - (1.15 - (1.15 - 2.1 * k)) * Math.pow(s, 0.85), -0.35 + 0.6 * s];
  }
  function along(k, step, fn) {
    var N = 600, pts = [curve(0, k)], len = [0], i;
    for (i = 1; i <= N; i++) {
      pts.push(curve(i / N, k));
      len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    }
    var total = len[N], count = Math.floor(total / step), j = 1;
    for (i = 0; i <= count; i++) {
      var want = (total - count * step) / 2 + i * step;
      while (j < N && len[j] < want) j++;
      var f = (want - len[j - 1]) / ((len[j] - len[j - 1]) || 1), p = pts[j - 1], q = pts[j];
      var u = count ? i / count : 0.5;
      fn([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f], i, u, 1 - Math.abs(u - 0.5) * 2);
    }
  }

  // two fine gold chains draw themselves in from the clasp downwards
  along(1.0, 0.036, function (p, i, u, down) { add(p[0], p[1], p[2] - 0.02, 0.021, GOLD, down * 1.3, 0.55, 0.25); });
  along(0.83, 0.033, function (p, i, u, down) { add(p[0] * 0.98, p[1], p[2] - 0.05, 0.018, GOLD, 0.2 + down * 1.3, 0.55, 0.25); });
  // pearls with gold spacers, one after another
  along(1.0, 0.09, function (p, i, u, down) {
    var at = 0.9 + down * 2.2 + (u > 0.5 ? 0.06 : 0);
    if (i % 2 === 0) add(p[0], p[1], p[2] + 0.04, 0.074, PEARL, at, 1.25, 2.6);
    else add(p[0], p[1], p[2] + 0.02, 0.036, GOLD, at, 1.1, 2.0);
    // small drops along the lower half
    if (i % 2 === 0 && down > 0.42) {
      add(p[0] * 1.075, p[1] - 0.105, p[2] + 0.02, 0.022, GOLD, at + 0.5, 1.0, 1.6);
      add(p[0] * 1.105, p[1] - 0.165, p[2] + 0.02, 0.038, PEARL, at + 0.6, 1.1, 2.4);
    }
  });
  along(0.83, 0.17, function (p, i, u, down) { add(p[0] * 0.98, p[1], p[2], 0.033, i % 2 ? RUBY : EMERALD, 1.6 + down * 1.8, 1.1, 2.2); });
  // pendant: centre stone, gold halo, petals, pearl fringe
  var py = -1.17, pz = 0.33, i, a;
  add(0, py, pz + 0.08, 0.125, RUBY, 4.0, 1.3, 3.0);
  for (i = 0; i < 18; i++) { a = i / 18 * Math.PI * 2; add(Math.cos(a) * 0.165, py + Math.sin(a) * 0.165, pz + 0.05, 0.04, GOLD, 3.5 + i * 0.025, 1.0, 1.8); }
  for (i = 0; i < 10; i++) { a = i / 10 * Math.PI * 2 + 0.31; add(Math.cos(a) * 0.255, py + Math.sin(a) * 0.245, pz, 0.045, i % 2 ? PEARL : RUBY, 3.7 + i * 0.04, 1.1, 2.4); }
  add(0, py + 0.27, pz, 0.06, EMERALD, 4.1, 1.1, 2.4);
  for (i = 0; i < 9; i++) {
    a = Math.PI * (1.17 + i / 8 * 0.66);
    add(Math.cos(a) * 0.34, py + Math.sin(a) * 0.33, pz - 0.01, 0.022, GOLD, 4.1 + i * 0.03, 0.9, 1.4);
    add(Math.cos(a) * 0.41, py + Math.sin(a) * 0.41, pz - 0.01, 0.04, PEARL, 4.3 + i * 0.05, 1.1, 2.4);
  }
  var END = 6.0;

  // ---------- GL setup ----------
  var res, buf, locs, verts;
  var MAXQ = beads.length * 2 + 12;
  function setup() {
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var v = shader(gl.VERTEX_SHADER, VS), f = shader(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return false;
    var prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    verts = new Float32Array(MAXQ * 6 * 8);
    gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
    locs = [['p', 2, 0], ['uv', 2, 2], ['m', 4, 4]];
    locs.forEach(function (l) {
      var at = gl.getAttribLocation(prog, l[0]);
      gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, l[1], gl.FLOAT, false, 32, l[2] * 4);
    });
    res = gl.getUniformLocation(prog, 'res');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  if (!setup()) return null;

  // ---------- Frame ----------
  var W = 0, H = 0, clock = still ? END + 1 : 0, last = 0, raf = 0, shown = false, onScreen = true;
  var dragYaw = 0, dragging = false, dragX = 0, yaw = 0, n = 0, items = beads.map(function () { return {}; });
  var CORNERS = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
  function quad(x, y, r, mat, alpha, flash) {
    for (var c = 0; c < 12; c += 2) {
      verts[n++] = x + CORNERS[c] * r; verts[n++] = y + CORNERS[c + 1] * r;
      verts[n++] = CORNERS[c]; verts[n++] = CORNERS[c + 1];
      verts[n++] = mat; verts[n++] = alpha; verts[n++] = flash; verts[n++] = r;
    }
  }
  function resize() {
    var box = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
    if (!w || !h) return false;
    if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); }
    return true;
  }
  function draw() {
    if (!resize()) return;
    // on phones the shop name and buttons cover the lower part of the banner, so sit higher
    var phone = window.innerWidth < 720;
    var top = H * (phone ? 0.035 : 0.1), tall = H * (phone ? 0.52 : 0.82);
    var scale = Math.min(W * (phone ? 0.92 : 0.84) / 2.35, tall / 2.95);
    var cx = W / 2, cy = top + tall / 2;
    var cos = Math.cos(yaw), sin = Math.sin(yaw), i, b, it;
    for (i = 0; i < beads.length; i++) {
      b = beads[i]; it = items[i];
      var t = Math.min(Math.max((clock - b.at) / b.dur, 0), 1), e = 1 - Math.pow(1 - t, 3);
      var x = b.sx + (b.x - b.sx) * e, y = b.sy + (b.y - b.sy) * e + 0.14, z = b.sz + (b.z - b.sz) * e;
      // swirl on the way in
      var sw = (1 - e) * 2.2, cs = Math.cos(sw), sn = Math.sin(sw), x2 = x * cs - y * sn, y2 = x * sn + y * cs;
      var rx = x2 * cos + z * sin, rz = -x2 * sin + z * cos;
      var f = 4.6 / (4.6 - Math.min(rz, 3));
      it.x = cx + rx * f * scale; it.y = cy - y2 * f * scale; it.z = rz; it.r = b.r * f * scale; it.mat = b.mat;
      it.a = Math.min(t * 4, 1);
      var since = clock - b.at - b.dur;
      it.flash = !still && since > -0.05 && since < 0.45 ? 0.55 * (1 - Math.abs(since) / 0.45) : 0;
    }
    var order = items.slice().sort(function (p, q) { return p.z - q.z; });
    n = 0;
    for (i = 0; i < order.length; i++) { it = order[i]; if (it.a > 0) quad(it.x + scale * 0.05, it.y + scale * 0.09, it.r * 1.5, SHADOW, it.a * 0.22, 0); }
    for (i = 0; i < order.length; i++) { it = order[i]; if (it.a > 0) quad(it.x, it.y, it.r, it.mat, it.a, it.flash); }
    if (!still && clock > 3) {
      for (var s = 0; s < 5; s++) { // passing glints
        var phase = clock * 0.55 + s * 0.2, turn = Math.floor(phase), k = phase - turn;
        it = items[Math.abs((turn * 131 + s * 71) % items.length)];
        if (it.a > 0.9 && k < 0.6) quad(it.x - it.r * 0.3, it.y - it.r * 0.35, scale * 0.09 * Math.sin(k / 0.6 * Math.PI), SPARK, Math.sin(k / 0.6 * Math.PI) * 0.9, 0);
      }
    }
    gl.uniform2f(res, W, H);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts.subarray(0, n));
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, n / 8);
  }
  function frame(now) {
    raf = 0;
    var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now;
    clock += dt;
    if (!dragging) dragYaw *= Math.pow(0.5, dt); // drift back after a drag
    var idle = Math.min(Math.max((clock - END + 1.5) / 3, 0), 1);
    yaw = dragYaw + idle * 0.42 * Math.sin((clock - END) * 0.55);
    draw();
    loop();
  }
  function running() { return shown && onScreen && !document.hidden && !still; }
  function loop() { if (!raf && running()) raf = requestAnimationFrame(frame); }
  function halt() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
  function refresh() {
    if (running()) return loop();
    halt();
    if (still && shown) { yaw = dragYaw; draw(); }
  }

  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', function () { if (shown) requestAnimationFrame(draw); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { onScreen = en[en.length - 1].isIntersecting; refresh(); }).observe(canvas);
  }
  // drag sideways to turn it; vertical swipes still scroll the page
  canvas.addEventListener('pointerdown', function (e) { dragging = true; dragX = e.clientX; });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    dragYaw = Math.max(-1.1, Math.min(1.1, dragYaw + (e.clientX - dragX) * 0.008));
    dragX = e.clientX;
    if (still) refresh();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { canvas.addEventListener(ev, function () { dragging = false; }); });

  return {
    canvas: canvas,
    still: still,
    show: function () { shown = true; if (!still) clock = 0; requestAnimationFrame(function () { draw(); refresh(); }); },
    hide: function () { shown = false; halt(); }
  };
})();
