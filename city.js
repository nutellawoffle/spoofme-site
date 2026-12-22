/* SpoofMe · little cities drawn from a number. No map tiles, no requests. */
(() => {
  "use strict";
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const mix = (a, b, t) => a + (b - a) * t;
  const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const LIGHT = { road: "#FFFFFF", block: "#F1F0EC", bld: "#E5E3DD", park: "#CFEBCB", water: "#B4E0F4", art: "#FFFFFF", edge: "#E2E1DB", hwy: "#FFE9B3", hedge: "#EDD28F", text: "#8D8C93", halo: "#FFFFFF" };
  const DARK = { road: "#26282F", block: "#15161A", bld: "#1C1E23", park: "#13231B", water: "#0C1A29", art: "#343741", edge: "#15161A", hwy: "#454130", hedge: "#15161A", text: "#767985", halo: "#0D0E11" };
  const L = {}, D = {}; for (const k in LIGHT) { L[k] = hex(LIGHT[k]); D[k] = hex(DARK[k]); }
  const tone = d => { const o = {}; for (const k in L) o[k] = `rgb(${L[k].map((c, i) => Math.round(mix(c, D[k][i], d)))})`; return o; };
  const T0 = tone(0), T1 = tone(1);

  function City(seed, o = {}) {
    const R = rng(seed), W = o.size || 2800, bend = o.bend == null ? 1 : o.bend;
    const ph = [R(), R(), R(), R()].map(x => x * 6.28);
    const wx = (u, v) => u + bend * (52 * Math.sin(v / 560 + ph[0]) + 34 * Math.sin((u * .6 + v) / 820 + ph[1]));
    const wy = (u, v) => v + bend * (48 * Math.sin(u / 610 + ph[2]) + 36 * Math.sin((u - v * .7) / 760 + ph[3]));
    const at = (u, v) => [wx(u, v), wy(u, v)];
    const lines = () => { const a = [0]; while (a[a.length - 1] < W) a.push(a[a.length - 1] + 230 + R() * 170); return a; };
    const U = o.U || lines(), V = o.V || lines();
    const cells = [], lerpP = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
    const add = (path, q, box) => q.forEach((p, i) => { const [x, y] = at(p[0], p[1]); i ? path.lineTo(x, y) : path.moveTo(x, y); box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); if (i === q.length - 1) path.closePath(); });
    const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const inset = (q, d) => { const c = [0, 1].map(k => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4); return q.map(p => { const l = Math.max(1, Math.hypot(p[0] - c[0], p[1] - c[1])); return [p[0] + (c[0] - p[0]) * d * 1.41 / l, p[1] + (c[1] - p[1]) * d * 1.41 / l]; }); };
    const parkBox = o.park;                          // [u0,v0,u1,v1] one big park
    for (let i = 0; i + 1 < U.length; i++) for (let j = 0; j + 1 < V.length; j++) {
      const c = { b: new Path2D(), h: new Path2D(), p: new Path2D(), box: [1e9, 1e9, -1e9, -1e9] }, g = 9;
      const root = [[U[i] + g, V[j] + g], [U[i + 1] - g, V[j] + g], [U[i + 1] - g, V[j + 1] - g], [U[i] + g, V[j + 1] - g]];
      const mid = [(U[i] + U[i + 1]) / 2, (V[j] + V[j + 1]) / 2];
      if (parkBox && mid[0] > parkBox[0] && mid[0] < parkBox[2] && mid[1] > parkBox[1] && mid[1] < parkBox[3]) { add(c.p, [[U[i] - 2, V[j] - 2], [U[i + 1] + 2, V[j] - 2], [U[i + 1] + 2, V[j + 1] + 2], [U[i] - 2, V[j + 1] + 2]], c.box); c.big = 1; cells.push(c); continue; }
      const leaf = q => {
        const r = R();
        if (r < .055) return add(c.p, q, c.box);
        add(c.b, q, c.box);
        const w = (len(q[0], q[1]) + len(q[3], q[2])) / 2, h = (len(q[0], q[3]) + len(q[1], q[2])) / 2, k = inset(q, 5);
        const n = Math.max(1, Math.round((w > h ? w : h) / 27)), two = (w > h ? h : w) > 46;
        for (let a = 0; a < n; a++) for (let s = 0; s < (two ? 2 : 1); s++) {
          if (R() < .1) continue;
          const t0 = a / n + .035, t1 = (a + 1) / n - .02, d0 = two ? (s ? .56 + R() * .1 : 0) : 0, d1 = two ? (s ? 1 : .34 + R() * .1) : 1 - R() * .16;
          const P = (t, d) => w > h ? lerpP(lerpP(k[0], k[1], t), lerpP(k[3], k[2], t), d) : lerpP(lerpP(k[0], k[3], t), lerpP(k[1], k[2], t), d);
          add(c.h, [P(t0, d0), P(t1, d0), P(t1, d1), P(t0, d1)], c.box);
        }
      };
      const split = (q, dep) => {
        const w = (len(q[0], q[1]) + len(q[3], q[2])) / 2, h = (len(q[0], q[3]) + len(q[1], q[2])) / 2;
        if (Math.max(w, h) < 96 || (dep > 1 && Math.max(w, h) < 132 && R() < .5)) return leaf(q);
        const s = dep < 1 ? 9 : 6.5, t = .4 + R() * .2, t2 = t + (R() - .5) * .07;
        if (w > h) { const e = s / 2 / w; split([q[0], lerpP(q[0], q[1], t - e), lerpP(q[3], q[2], t2 - e), q[3]], dep + 1); split([lerpP(q[0], q[1], t + e), q[1], q[2], lerpP(q[3], q[2], t2 + e)], dep + 1); }
        else { const e = s / 2 / h; split([q[0], q[1], lerpP(q[1], q[2], t2 - e), lerpP(q[0], q[3], t - e)], dep + 1); split([lerpP(q[0], q[3], t + e), lerpP(q[1], q[2], t2 + e), q[2], q[3]], dep + 1); }
      };
      split(root, 0); cells.push(c);
    }
    const poly = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); return p; };
    const line = (a, b, n = 40) => { const r = []; for (let i = 0; i <= n; i++) r.push(at(mix(a[0], b[0], i / n), mix(a[1], b[1], i / n))); return r; };
    const end = Math.max(U[U.length - 1], V[V.length - 1]);
    const art = new Path2D(), far = 1100, uE = U[U.length - 1], vE = V[V.length - 1]; U.forEach(u => art.addPath(poly(line([u, -far], [u, end + far], 70)))); V.forEach(v => art.addPath(poly(line([-far, v], [end + far, v], 70))));
    const ground = poly([...line([0, 0], [uE, 0]), ...line([uE, 0], [uE, vE]), ...line([uE, vE], [0, vE]), ...line([0, vE], [0, 0])]);   // past the built-up part: open land, with the main roads running on
    const hwy = new Path2D(); (o.hwy || []).forEach(h => hwy.addPath(poly(line(h[0], h[1], 60))));
    const ave = new Path2D(); (o.ave || []).forEach(h => ave.addPath(poly(line(h[0], h[1], 60))));
    let river = null;
    if (o.river) { const { a, b, amp = 90, f = 380, w = 130 } = o.river, r = []; for (let i = 0; i <= 90; i++) { const t = i / 90, u = mix(a[0], b[0], t), v = mix(a[1], b[1], t), s = amp * Math.sin((u + v) / f + 1.2); const nx = b[1] - a[1], ny = a[0] - b[0], nl = Math.hypot(nx, ny); r.push(at(u + nx / nl * s, v + ny / nl * s)); } river = { p: poly(r), w }; }
    let sea = null;
    if (o.sea) { const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, y = mix(-400, end + 400, t); pts.push([o.sea.x + (o.sea.amp || 70) * Math.sin(y / 260) + 40 * Math.sin(y / 97), y]); } const s = o.sea.dir || 1; pts.push([s * 6000, end + 400], [s * 6000, -400]); sea = poly(pts); }
    return { U, V, W: end, at, cells, ground, art, hwy, ave, river, sea, labels: (o.labels || []).map(l => ({ t: l[0], p: at(l[1], l[2]), s: l[3] || 0 })), o };
  }

  /* draw: camera (x, y, z) puts world point x,y at screen point fx,fy */
  function draw(c, city, cam, fx, fy, vw, vh, dark, opt = {}) {
    const C = dark <= 0 ? T0 : dark >= 1 ? T1 : tone(dark), z = cam.z;
    const x0 = cam.x - fx / z, y0 = cam.y - fy / z, x1 = x0 + vw / z, y1 = y0 + vh / z;
    c.save();
    c.translate(fx, fy); c.scale(z, z); c.translate(-cam.x, -cam.y);
    c.fillStyle = C.block; c.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10); c.fillStyle = C.road; c.fill(city.ground);
    c.lineJoin = c.lineCap = "round";
    const vis = city.cells.filter(k => k.box[2] > x0 && k.box[0] < x1 && k.box[3] > y0 && k.box[1] < y1);
    c.fillStyle = c.strokeStyle = C.block; c.lineWidth = 3; vis.forEach(k => { if (!k.big) { c.fill(k.b); c.stroke(k.b); } });
    c.fillStyle = c.strokeStyle = C.park; vis.forEach(k => { c.fill(k.p); c.stroke(k.p); });
    if (z > .62) { c.globalAlpha = Math.min(1, (z - .62) / .25); c.fillStyle = C.bld; vis.forEach(k => { if (!k.big) c.fill(k.h); }); c.globalAlpha = 1; }
    if (city.river) { c.strokeStyle = C.water; c.lineWidth = city.river.w; c.stroke(city.river.p); }
    c.strokeStyle = C.edge; c.lineWidth = 17; c.globalAlpha = .55; c.stroke(city.art); c.globalAlpha = 1;
    c.strokeStyle = C.art; c.lineWidth = 14; c.stroke(city.art); c.lineWidth = 17; c.stroke(city.ave);
    c.strokeStyle = C.hedge; c.lineWidth = 25; c.stroke(city.hwy); c.strokeStyle = C.hwy; c.lineWidth = 20; c.stroke(city.hwy);
    if (city.sea) { c.fillStyle = C.water; c.fill(city.sea); }
    c.restore();
    if (opt.labels !== 0) {
      c.save(); c.globalAlpha = opt.labels == null ? 1 : opt.labels; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
      city.labels.forEach(l => {
        const x = fx + (l.p[0] - cam.x) * z, y = fy + (l.p[1] - cam.y) * z; if (x < -120 || x > vw + 120 || y < -40 || y > vh + 40) return;
        const px = l.s ? 15 : 12.5; c.font = `600 ${px}px -apple-system, "SF Pro Text", "Segoe UI", Inter, system-ui, sans-serif`;
        c.strokeStyle = C.halo; c.lineWidth = 3.5; c.strokeText(l.t, x, y); c.fillStyle = C.text; c.fillText(l.t, x, y);
      });
      c.restore();
    }
  }
  window.SMCity = { City, draw, rng, mix };
})();
