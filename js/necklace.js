/* 3D jewellery scenes, plain WebGL, no libraries:
   the necklace in the home banner and the pendant that assembles as you scroll.
   Every piece is a flat square shaded to look solid; positions are worked out here each frame.
   They are illustrations, not photos of real pieces.
   window.CJNecklace is null when WebGL is not available, and the banner then shows photos only.
   On capable devices js/necklace3d.js (three.js) is fetched afterwards and takes over both scenes. */
(function () {
  'use strict';

  var GOLD = 0, PEARL = 1, RUBY = 2, SHADOW = 3, SPARK = 4, EMERALD = 5, DIAMOND = 6, CUP = 7, PLATE = 8;
  function isGem(m) { return m === RUBY || m === EMERALD || m === DIAMOND; }

  // ---------- Shaders ----------
  var VS = 'attribute vec2 p; attribute vec2 uv; attribute vec4 m; attribute float blur; uniform vec2 res;' +
    'varying vec2 v; varying vec4 k; varying float bl;' +
    'void main(){ v = uv; k = m; bl = blur; gl_Position = vec4(p.x / res.x * 2.0 - 1.0, 1.0 - p.y / res.y * 2.0, 0.0, 1.0); }';
  var FS = [
    'precision mediump float;',
    'varying vec2 v; varying vec4 k; varying float bl;', // k = material + seed, alpha, flash, radius in pixels; bl = out of focus
    'uniform float time; uniform vec2 tilt;',
    // a small photo studio: warm floor, two soft boxes, a rim light
    'vec3 studio(vec3 r){',
    '  vec3 c = mix(vec3(0.16,0.05,0.06), vec3(0.62,0.50,0.38), smoothstep(-0.7,0.5,r.y));',
    '  c = mix(c, vec3(0.20,0.10,0.09), smoothstep(0.05,0.45,r.y) * (1.0 - smoothstep(0.45,0.8,r.y)) * 0.55);',
    '  c += vec3(1.0,0.96,0.88) * smoothstep(0.80,0.97, dot(r, normalize(vec3(-0.55,0.65,0.52)))) * 1.25;',
    '  c += vec3(1.0,0.86,0.62) * smoothstep(0.82,0.99, dot(r, normalize(vec3(0.75,0.15,0.45)))) * 0.75;',
    '  c += vec3(1.0,0.93,0.82) * smoothstep(0.55,0.95, r.y) * 0.35;',
    '  return c;',
    '}',
    // A round brilliant cut seen from above. Outside the table: 8 kite facets, 8 stars, 16 girdle facets.
    // Through the table you see the pavilion: alternating wedges and the eight dark arrows.
    // Each facet is one flat mirror, so it is wholly light or dark and flips as the light moves.
    'vec4 gem(vec2 q, float seed){',
    '  float r = length(q) / 0.95; float ang = atan(q.y, q.x);',
    '  float S = 0.7853982; float H = 0.3926991;',
    '  float i8 = floor(ang / S + 0.5); float a8 = ang - i8 * S;',        // around the nearest main axis
    '  float j8 = floor(ang / S); float ao = ang - (j8 + 0.5) * S;',      // around the gap between two axes
    '  float lp = tilt.x * 5.0 + tilt.y * 2.5 + time * 0.2 + seed * 6.2832;',
    '  float T = 0.54; float RM = 0.76; float b; float side = abs(a8) * r;',
    '  if (r * cos(ao) < T * 0.9239) {',
    '    float id = step(abs(a8), H * 0.5) + (r < 0.17 ? 0.0 : (r < 0.36 ? 2.0 : 4.0));',
    '    b = 0.5 + 0.5 * cos(id * 2.4 + lp * 1.7 + 1.4 * cos(i8 * S - lp * 0.6));',
    '    float shaft = (1.0 - smoothstep(0.03, 0.055, side)) * step(0.1, r);',
    '    float head = (1.0 - smoothstep(0.0, 0.02, side - (0.5 - r) * 0.6)) * step(0.36, r);',
    '    b = mix(b * 0.8 + 0.2, 0.03, max(shaft, head) * (0.75 + 0.25 * sin(lp + i8)));',
    '  } else if (r < 1.0) {',
    '    float w = r < RM ? (r - T) / (RM - T) : (1.0 - r) / (1.0 - RM);',
    '    if (abs(a8) < H * w) b = 0.5 + 0.5 * cos(1.0 + lp + 1.6 * cos(i8 * S - lp * 0.6));',
    '    else if (r < RM) b = 0.5 + 0.5 * cos(2.6 + lp * 1.3 + 1.6 * cos((j8 + 0.5) * S - lp * 0.6));',
    '    else b = 0.5 + 0.5 * cos(4.1 + step(0.0, ao) * 2.2 + lp * 0.8 + 1.6 * cos((j8 + 0.5) * S - lp * 0.6));',
    '  } else b = 0.55;',
    '  float lit = smoothstep(0.32, 0.6, b);',
    '  vec3 c = mix(vec3(0.20,0.22,0.28), vec3(1.0), lit);',
    // fire: a few facets pick up a spectral tint
    '  vec3 hue = 0.55 + 0.45 * cos(6.2832 * (b * 2.0 + seed + vec3(0.0,0.33,0.67)));',
    '  c = mix(c, hue * 1.15, smoothstep(0.5, 0.62, b) * (1.0 - smoothstep(0.7, 0.8, b)) * 0.4);',
    '  return vec4(c, lit);',
    '}',
    'void main(){',
    '  float d = length(v); float a = k.y; int mat = int(k.x + 0.05); float seed = fract(k.x + 0.05) * 1.1;',
    '  if (mat == 3) { a *= smoothstep(1.0, 0.25, d); gl_FragColor = vec4(0.0,0.0,0.0,a); return; }',
    '  if (mat == 4) {',
    '    float s = max(0.0, 1.0 - d) * 0.45 + max(0.0, 1.0 - abs(v.x)*9.0) * max(0.0, 1.0 - abs(v.y)) + max(0.0, 1.0 - abs(v.y)*9.0) * max(0.0, 1.0 - abs(v.x));',
    '    s = clamp(s, 0.0, 1.0) * a; gl_FragColor = vec4(vec3(1.0,0.97,0.9)*s, s); return;',
    '  }',
    '  float px = 1.5 / max(k.w, 1.5) + bl * 0.55;',
    '  a *= (1.0 - smoothstep(1.0 - px, 1.0, d)) * (1.0 - 0.35 * bl);',
    '  if (a <= 0.003) discard;',
    '  vec3 n = vec3(v.x, -v.y, sqrt(max(0.0, 1.0 - d*d)));',
    '  vec3 r = reflect(vec3(0.0,0.0,-1.0), n);',
    '  vec3 L = normalize(vec3(-0.5,0.7,0.55));',
    '  float rim = pow(1.0 - n.z, 2.5);',
    '  vec3 c;',
    '  if (mat == 0) {', // gold bead
    '    c = studio(r) * vec3(1.12,0.80,0.33) + vec3(0.16,0.09,0.01) + pow(max(dot(r,L),0.0), 40.0) * vec3(1.0,0.92,0.7);',
    '    c *= 1.0 - 0.3 * rim;',
    '  } else if (mat == 1) {', // pearl: soft body, broad glow, no hard dot
    '    vec3 body = mix(vec3(0.97,0.94,0.88), vec3(1.0,0.90,0.86), seed);',
    '    float w = clamp(dot(n, L) * 0.62 + 0.42, 0.0, 1.0);',
    '    c = body * (0.46 + 0.60 * w * w);',
    '    c += vec3(0.30,0.14,0.13) * (1.0 - w) * 0.3;', // light bounced up from the cloth
    '    c += (0.5 + 0.5 * cos(6.2832 * (n.z * 0.9 + seed + vec3(0.0,0.33,0.67)))) * 0.05 * (1.0 - n.z);', // orient
    '    c = mix(c, studio(r) * body, 0.10);',
    '    float hl = dot(r, L);',
    '    c += vec3(1.0,0.98,0.95) * (smoothstep(0.84, 0.995, hl) * 0.40 + pow(max(hl, 0.0), 5.0) * 0.14);',
    '    c *= 1.0 - 0.30 * pow(1.0 - n.z, 2.6);',
    '  } else if (mat == 6) {', // diamond
    '    vec4 g = gem(v, seed);',
    '    c = mix(g.rgb, vec3(0.62,0.65,0.72), bl);',
    '    c += smoothstep(0.93, 1.0, d) * 0.25;',
    '  } else if (mat == 7) {', // gold setting
    '    float t = clamp((d - 0.86) / 0.14, -1.0, 1.0);',
    '    vec2 dir = v / max(d, 0.001);',
    '    vec3 m2 = normalize(vec3(dir.x * t, -dir.y * t, sqrt(1.0 - t*t) + 0.15));',
    '    vec3 q = reflect(vec3(0.0,0.0,-1.0), m2);',
    '    c = studio(q) * vec3(1.12,0.80,0.33) + vec3(0.18,0.11,0.02) + pow(max(dot(q,L),0.0), 30.0) * 0.8;',
    '    if (d < 0.74) c = vec3(0.20,0.10,0.02) * (0.35 + d);',
    '  } else if (mat == 8) {', // gold back plate, domed, with an engraved petal band and fine rings
    '    float ang = atan(v.y, v.x); vec2 dir = v / max(d, 0.001); vec2 tang = vec2(-dir.y, dir.x);',
    '    float band = smoothstep(0.70, 0.74, d) * (1.0 - smoothstep(0.90, 0.94, d));',
    '    vec2 slope = v * 0.32 + tang * cos(ang * 28.0) * band * 0.2 + dir * sin(d * 150.0) * 0.16 * (1.0 - band) + dir * smoothstep(0.93, 1.0, d) * 0.9;',
    '    vec3 m3 = normalize(vec3(slope.x, -slope.y, 1.0));',
    '    vec3 q2 = reflect(vec3(0.0,0.0,-1.0), m3);',
    '    c = studio(q2) * vec3(1.10,0.78,0.31) + vec3(0.17,0.10,0.015);',
    '    c *= 0.95 + 0.05 * sin(ang * 28.0) * band;',
    '    c *= 0.78 + 0.22 * smoothstep(0.0, 0.7, d);', // the centre sits in the shade of the stones
    '  } else {', // ruby and emerald: deep body, facets from near black to bright
    '    vec3 base = mat == 2 ? vec3(0.78,0.02,0.11) : vec3(0.01,0.50,0.25);',
    '    vec4 g = gem(v, seed);',
    '    c = base * (0.42 + 0.78 * g.a) + vec3(1.0,0.9,0.9) * pow(g.a, 8.0) * 0.2;',
    '    c += vec3(1.0) * smoothstep(0.80, 0.97, dot(r, L)) * 0.35;',
    '    c = mix(c, base * 0.7, bl);',
    '  }',
    '  c += k.z * vec3(1.0,0.9,0.7);',
    '  gl_FragColor = vec4(min(c, 1.0) * a, a);',
    '}'
  ].join('\n');

  function createScene(model, scrolled) {
    var canvas = document.createElement('canvas');
    var opts = { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' };
    var gl = null;
    try { gl = canvas.getContext('webgl', opts); } catch (e) { /* not supported */ }
    if (!gl) return null;

    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- The pieces ----------
    var beads = [], seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    // reach > 0.5: the piece arrives from in front of the lens, large and out of focus, and drifts into its seat.
    // Smaller reach: it grows where it stands (the gold work).
    function add(x, y, z, r, mat, at, dur, reach) {
      var fly = reach > 0.5, a = rnd() * Math.PI * 2, far = fly ? reach * (0.25 + rnd() * 0.3) : reach * 0.3;
      beads.push({ x: x, y: y, z: z, r: r, mat: mat, at: at, dur: dur, fly: fly, seed: rnd(),
        sx: x + far * Math.cos(a), sy: y + far * Math.sin(a), sz: z + (fly ? 1.5 + rnd() * 1.2 : 0) });
    }
    model.build(add);
    var END = model.end;

    // ---------- GL setup ----------
    var res, uTime, uTilt, verts, STRIDE = 9;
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
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      verts = new Float32Array(MAXQ * 6 * STRIDE);
      gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
      [['p', 2, 0], ['uv', 2, 2], ['m', 4, 4], ['blur', 1, 8]].forEach(function (l) {
        var at = gl.getAttribLocation(prog, l[0]);
        gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, l[1], gl.FLOAT, false, STRIDE * 4, l[2] * 4);
      });
      res = gl.getUniformLocation(prog, 'res'); uTime = gl.getUniformLocation(prog, 'time'); uTilt = gl.getUniformLocation(prog, 'tilt');
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      return true;
    }
    if (!setup()) return null;

    // ---------- Frame ----------
    var W = 0, H = 0, clock = still ? END + 1 : 0, last = 0, raf = 0, shown = false, onScreen = true;
    var target = still ? END + 1 : 0, time = 0, tiltX = 0, tiltY = 0;
    var dragYaw = 0, dragging = false, dragX = 0, yaw = 0, n = 0, items = beads.map(function () { return {}; });
    var CORNERS = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
    function quad(x, y, r, mat, alpha, flash, blur, rot) {
      var cs = Math.cos(rot), sn = Math.sin(rot);
      for (var c = 0; c < 12; c += 2) {
        var u = CORNERS[c], w = CORNERS[c + 1];
        verts[n++] = x + u * r; verts[n++] = y + w * r;
        verts[n++] = u * cs - w * sn; verts[n++] = u * sn + w * cs;
        verts[n++] = mat; verts[n++] = alpha; verts[n++] = flash; verts[n++] = r; verts[n++] = blur;
      }
    }
    function resize() {
      var box = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(box.width * dpr), h = Math.round(box.height * dpr);
      if (!w || !h) return false;
      if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, W, H); }
      return true;
    }
    function draw() {
      if (!resize()) return;
      var fit = model.fit(window.innerWidth < 720);
      var top = H * fit.top, tall = H * fit.tall;
      var scale = Math.min(W * fit.wide / fit.w, tall / fit.h);
      var cx = W / 2, cy = top + tall / 2;
      var cos = Math.cos(yaw), sin = Math.sin(yaw), i, b, it;
      for (i = 0; i < beads.length; i++) {
        b = beads[i]; it = items[i];
        var t = Math.min(Math.max((clock - b.at) / b.dur, 0), 1), e = 1 - (1 - t) * (1 - t);
        var x = b.sx + (b.x - b.sx) * e, y = b.sy + (b.y - b.sy) * e + fit.lift, z = b.sz + (b.z - b.sz) * e;
        if (b.fly) { // a slow curl on the way in
          var sw = (1 - e) * 0.7, cs = Math.cos(sw), sn = Math.sin(sw), x0 = x;
          x = x0 * cs - y * sn; y = x0 * sn + y * cs;
        }
        var rx = x * cos + z * sin, rz = -x * sin + z * cos;
        var f = 4.6 / (4.6 - Math.min(rz, 3.1));
        var since = clock - b.at - b.dur, r = b.r * f * scale;
        if (!b.fly) r *= 0.4 + 0.6 * e;
        else if (!still && since > 0 && since < 0.3) r *= 1 - 0.05 * Math.sin(since / 0.3 * Math.PI); // presses into its seat
        it.x = cx + rx * f * scale; it.y = cy - y * f * scale; it.z = rz; it.r = r;
        it.mat = b.mat + b.seed * 0.85; it.kind = b.mat;
        it.a = b.fly ? Math.min(t * 2.5, 1) : Math.min(t * 4, 1);
        it.e = e;
        it.blur = b.fly ? 1 - e : 0;
        it.rot = isGem(b.mat) ? b.seed * 6.283 + (b.fly ? (1 - e) * 2.4 : 0) : 0;
        it.flash = !still && b.fly && since > -0.05 && since < 0.4 ? 0.4 * (1 - Math.abs(since) / 0.4) : 0;
      }
      var order = items.slice().sort(function (p, q) { return p.z - q.z; });
      n = 0;
      // each piece casts a soft shadow on whatever lies behind it, so stones sit in their settings
      for (i = 0; i < order.length; i++) {
        it = order[i];
        if (it.a <= 0) continue;
        var big = it.kind === PLATE;
        quad(it.x + it.r * (big ? 0.06 : 0.22), it.y + it.r * (big ? 0.1 : 0.34), it.r * (big ? 1.1 : 1.3), SHADOW, it.a * it.e * it.e * (big ? 0.5 : 0.42), 0, 0, 0);
        quad(it.x, it.y, it.r, it.mat, it.a, it.flash, it.blur, it.rot);
      }
      if (!still && clock > 3) {
        for (var s = 0; s < 4; s++) { // passing glints
          var phase = time * 0.5 + s * 0.27, turn = Math.floor(phase), k = phase - turn;
          it = items[Math.abs((turn * 131 + s * 71) % items.length)];
          if (it.e > 0.99 && it.kind !== PLATE && k < 0.5) quad(it.x - it.r * 0.3, it.y - it.r * 0.35, scale * 0.08 * Math.sin(k / 0.5 * Math.PI), SPARK, Math.sin(k / 0.5 * Math.PI) * 0.85, 0, 0, 0);
        }
      }
      gl.uniform2f(res, W, H);
      gl.uniform1f(uTime, time);
      gl.uniform2f(uTilt, yaw * 1.6 + tiltX + (scrolled ? clock * 0.12 : 0), tiltY);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts.subarray(0, n));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, n / STRIDE);
    }
    function frame(now) {
      raf = 0;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      time += dt;
      // the banner plays by the clock; the pendant follows the scroll position, forwards and back
      if (scrolled) clock += (target - clock) * Math.min(1, dt * 7);
      else clock += dt;
      if (!dragging) dragYaw *= Math.pow(0.5, dt); // drift back after a drag
      var idle = Math.min(Math.max((clock - END + 1.5) / 3, 0), 1);
      yaw = dragYaw + idle * (scrolled ? 0.22 : 0.42) * Math.sin(time * 0.55);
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
      var box = canvas.getBoundingClientRect(); // moving over the piece moves the light on the stones
      tiltX = (e.clientX - box.left) / box.width - 0.5; tiltY = (e.clientY - box.top) / box.height - 0.5;
      if (!dragging) return;
      dragYaw = Math.max(-1.1, Math.min(1.1, dragYaw + (e.clientX - dragX) * 0.008));
      dragX = e.clientX;
      if (still) refresh();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { canvas.addEventListener(ev, function () { dragging = false; }); });

    return {
      canvas: canvas,
      still: still,
      show: function () { shown = true; if (!still && !scrolled) clock = 0; requestAnimationFrame(function () { draw(); refresh(); }); },
      hide: function () { shown = false; halt(); },
      progress: function (p) { if (!still) target = p * (END + 0.4); },
      at: function () { return clock; }
    };
  }

  // places things at even spacing along a curve given as fn(u) -> [x, y, z], u from 0 to 1
  function walk(fn, step, each) {
    var N = 600, prev = fn(0), len = 0, next = 0, i = 0, k;
    for (k = 1; k <= N; k++) {
      var p = fn(k / N);
      len += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]);
      if (len >= next) { each(p, i++, k / N); next += step; }
      prev = p;
    }
  }

  // ---------- The banner necklace: a pearl strand with an inner gold chain and a round pendant ----------
  function buildNecklace(add) {
    function curve(k) {
      return function (t) {
        var s = Math.sin(Math.PI * t);
        return [-Math.cos(Math.PI * t) * 0.98 * k, 1.15 - 2.1 * k * Math.pow(s, 0.85), -0.35 + 0.6 * s];
      };
    }
    function down(u) { return 1 - Math.abs(u - 0.5) * 2; }
    walk(curve(0.83), 0.033, function (p, i, u) { add(p[0] * 0.98, p[1], p[2] - 0.05, 0.018, GOLD, 0.2 + down(u) * 1.3, 0.55, 0.25); });
    walk(curve(0.83), 0.2, function (p, i, u) { if (i) add(p[0] * 0.98, p[1], p[2], 0.04, i % 2 ? RUBY : EMERALD, 1.8 + down(u) * 1.8, 1.2, 2.2); });
    // graduated pearls with small gold spacers
    walk(curve(1.0), 0.0925, function (p, i, u) {
      var at = 0.7 + down(u) * 2.4 + (u > 0.5 ? 0.07 : 0);
      if (i % 2 === 0) add(p[0], p[1], p[2] + 0.04, 0.066 + 0.014 * down(u), PEARL, at, 1.3, 2.6);
      else add(p[0], p[1], p[2] + 0.02, 0.024, GOLD, at + 0.3, 0.6, 0.3);
    });
    // pendant
    var py = -1.2, pz = 0.33, i, a;
    add(0, py, pz, 0.3, PLATE, 3.0, 0.9, 0.2);
    for (i = 0; i < 30; i++) { a = i / 30 * Math.PI * 2; add(Math.cos(a) * 0.3, py + Math.sin(a) * 0.3, pz + 0.02, 0.021, GOLD, 3.3 + i * 0.015, 0.6, 0.2); }
    add(0, py, pz + 0.05, 0.125, CUP, 3.4, 0.6, 0.1);
    add(0, py, pz + 0.08, 0.105, RUBY, 4.4, 1.2, 3.0);
    for (i = 0; i < 8; i++) {
      a = i / 8 * Math.PI * 2 + 0.39;
      add(Math.cos(a) * 0.205, py + Math.sin(a) * 0.205, pz + 0.04, 0.058, CUP, 3.5 + i * 0.03, 0.6, 0.1);
      add(Math.cos(a) * 0.205, py + Math.sin(a) * 0.205, pz + 0.06, 0.047, DIAMOND, 3.9 + i * 0.07, 1.1, 2.6);
    }
    for (i = 0; i < 5; i++) {
      a = Math.PI * (1.25 + i / 4 * 0.5);
      add(Math.cos(a) * 0.335, py + Math.sin(a) * 0.335, pz, 0.016, GOLD, 4.3 + i * 0.04, 0.6, 0.2);
      add(Math.cos(a) * 0.4, py + Math.sin(a) * 0.4 - 0.01, pz, 0.046, PEARL, 4.6 + i * 0.08, 1.1, 2.4);
    }
  }

  // ---------- Close-up pendant: gold first, then the stones set into it, then the pearls ----------
  function buildPendant(add) {
    var i, TAU = Math.PI * 2;
    function ring(count, radius, fn) { for (var k = 0; k < count; k++) { var a = k / count * TAU + Math.PI / 2; fn(Math.cos(a) * radius, Math.sin(a) * radius, k); } }
    // the gold: back plate, beaded border, an inner beaded ring, then the settings
    add(0, 0, 0, 0.95, PLATE, 0, 1.0, 0.2);
    ring(74, 0.955, function (x, y, k) { add(x, y, 0.03, 0.031, GOLD, 0.5 + k * 0.012, 0.6, 0.3); });
    ring(44, 0.365, function (x, y, k) { add(x, y, 0.05, 0.021, GOLD, 0.8 + k * 0.014, 0.6, 0.3); });
    add(0, 0, 0.08, 0.31, CUP, 1.2, 0.7, 0.1);
    ring(12, 0.52, function (x, y, k) { add(x, y, 0.05, 0.112, CUP, 1.3 + k * 0.03, 0.6, 0.1); });
    add(0, 1.07, 0.04, 0.105, CUP, 1.4, 0.6, 0.1);
    // a pearl strand carries it
    [-1, 1].forEach(function (sgn) {
      walk(function (u) { u *= 1.5; return [sgn * (0.09 + 1.0 * u * u + 0.05 * u), 1.19 + 0.78 * u, -0.08]; }, 0.076, function (p, k) {
        if (k % 2) add(p[0], p[1], p[2], 0.05, PEARL, 1.3 + k * 0.06, 1.1, 2.6);
        else add(p[0], p[1], p[2], 0.022, GOLD, 1.1 + k * 0.05, 0.6, 0.3);
      });
    });
    // the stones: diamonds round the ring, the emerald at the top, the ruby last
    ring(12, 0.52, function (x, y, k) { add(x, y, 0.1, 0.092, DIAMOND, 2.3 + ((k * 5) % 12) * 0.12, 1.1, 3.0); });
    add(0, 1.07, 0.08, 0.085, EMERALD, 3.6, 1.0, 2.8);
    add(0, 0, 0.14, 0.265, RUBY, 4.0, 1.3, 3.2);
    // pearl drops along the bottom, the middle one largest
    for (i = 0; i < 7; i++) {
      var a = Math.PI * (1.22 + i / 6 * 0.56), mid = 1 - Math.abs(i - 3) / 3;
      var len = 1.2 + 0.1 * mid, pr = 0.066 + 0.022 * mid;
      for (var k = 0, r = 1.0; r < len - pr; k++, r += 0.042) add(Math.cos(a) * r, Math.sin(a) * r, -0.03, 0.018, GOLD, 4.3 + i * 0.05 + k * 0.04, 0.5, 0.3);
      add(Math.cos(a) * len, Math.sin(a) * len, 0, pr, PEARL, 4.7 + ((i * 3) % 7) * 0.1, 1.1, 2.8);
    }
  }

  var models = {
    necklace: { build: buildNecklace, end: 6.2, fit: function (phone) {
      // on phones the shop name and buttons cover the lower part of the banner, so sit higher
      return phone ? { top: 0.035, tall: 0.52, wide: 0.92, w: 2.35, h: 2.95, lift: 0.14 }
                   : { top: 0.1, tall: 0.82, wide: 0.84, w: 2.35, h: 2.95, lift: 0.14 };
    } },
    pendant: { build: buildPendant, end: 6.0, scrolled: true, fit: function () {
      return { top: 0.02, tall: 0.96, wide: 0.94, w: 2.5, h: 3.3, lift: -0.2 };
    } }
  };
  var necklace = createScene(models.necklace);
  window.CJNecklace = necklace;
  if (!necklace) return;

  // The scenes on the page now. js/necklace3d.js swaps in its own, and can hand them back.
  var live = { necklace: necklace, pendant: null }, onScroll = function () {};
  window.CJScenes = {
    mats: { GOLD: GOLD, PEARL: PEARL, RUBY: RUBY, EMERALD: EMERALD, DIAMOND: DIAMOND, CUP: CUP, PLATE: PLATE },
    models: models,
    still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    get: function (name) { return live[name]; },
    swap: function (name, scene) {
      var old = live[name];
      if (!old || !scene || old === scene || !old.canvas.parentNode) return false;
      ['role', 'aria-label'].forEach(function (a) { if (old.canvas.hasAttribute(a)) scene.canvas.setAttribute(a, old.canvas.getAttribute(a)); });
      old.canvas.parentNode.replaceChild(scene.canvas, old.canvas);
      old.hide();
      live[name] = scene;
      scene.show();
      onScroll();
      return true;
    }
  };

  // ---------- Scroll section: the pendant comes together ----------
  var section = document.getElementById('assembly');
  var pendant = section ? createScene(models.pendant, true) : null;
  if (pendant) {
    live.pendant = pendant;
    var stage = section.querySelector('.assembly-stage');
    var steps = section.querySelectorAll('.assembly-step');
    pendant.canvas.setAttribute('role', 'img');
    pendant.canvas.setAttribute('aria-label', '3D illustration of stones setting into a gold pendant');
    stage.appendChild(pendant.canvas);
    section.hidden = false;
    if (pendant.still) section.classList.add('is-still');
    onScroll = function () {
      var box = section.getBoundingClientRect(), pin = section.querySelector('.assembly-pin');
      var room = box.height - pin.offsetHeight;
      var p = room > 0 ? Math.min(1, Math.max(0, ((parseFloat(getComputedStyle(pin).top) || 0) - box.top) / room)) : 1;
      if (pendant.still) p = 1;
      p = Math.min(1, p / 0.88); // hold the finished piece for a moment before moving on
      live.pendant.progress(p);
      var now = p < 0.3 ? 0 : p < 0.7 ? 1 : p < 0.93 ? 2 : 3;
      Array.prototype.forEach.call(steps, function (el, i) { el.classList.toggle('active', i === now); });
    };
    window.addEventListener('scroll', function () { onScroll(); }, { passive: true });
    window.addEventListener('resize', function () { onScroll(); });
    onScroll();
    pendant.show();
  }

  // ---------- Real 3D (three.js, about 170 KB compressed): fetched only once the page is usable ----------
  function upgrade() {
    var c = navigator.connection || {};
    if (/[?&]3d=off/.test(location.search) || !window.WebGL2RenderingContext) return;
    if (c.saveData || /2g/.test(c.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 3)) return;
    var s = document.createElement('script');
    s.type = 'module'; s.src = 'js/necklace3d.js';
    document.head.appendChild(s);
  }
  function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 600); })(upgrade, { timeout: 2500 }); }
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
})();
