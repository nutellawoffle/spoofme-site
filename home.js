/* SpoofMe homepage, new look: the scroll story and the small interactive pieces */
(() => {
  "use strict";
  const $ = id => document.getElementById(id), { City, draw, rng, mix } = window.SMCity;
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, seg = (p, a, b) => clamp((p - a) / (b - a));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, sm = t => t * t * (3 - 2 * t), out = t => 1 - Math.pow(1 - t, 3);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, mouse = matchMedia("(pointer: fine)").matches;
  const DPR = () => Math.min(2, window.devicePixelRatio || 1);
  const round = (c, x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } };

  /* ---------- the places ---------- */
  const PLACES = {
    kyoto: { n: "Kyoto", c: "Japan", a: "Gion", tz: "Asia/Tokyo", ad: "Matcha near you", at: [1660, 1330], z: 1, mk: () => City(42, { bend: .35, river: { a: [1560, -300], b: [1500, 3300], amp: 60, f: 500, w: 84 }, park: [1950, 900, 2500, 1500], labels: [["Gion", 1775, 1240, 1], ["Kawaramachi", 1330, 1450], ["Higashiyama", 2140, 1690]] }) },
    paris: { n: "Paris", c: "France", a: "Le Marais", tz: "Europe/Paris", ad: "Croissants near you", at: [1500, 1180], z: 1, mk: () => City(7, { bend: 1.5, river: { a: [-200, 1250], b: [3200, 1700], amp: 170, f: 560, w: 120 }, ave: [[[700, 300], [2300, 2000]], [[2300, 300], [900, 2100]], [[300, 900], [2700, 1050]]], labels: [["Le Marais", 1640, 1060, 1], ["Latin Quarter", 1500, 1790], ["Opéra", 1130, 830]] }) },
    newyork: { n: "New York", c: "United States", a: "Midtown", tz: "America/New_York", ad: "Bagels near you", at: [1500, 1960], z: .95, mk: () => City(5, { bend: .12, U: [0, 250, 520, 800, 1080, 1360, 1640, 1920, 2200, 2480, 2760, 3040], V: [0, 180, 360, 540, 720, 900, 1080, 1260, 1440, 1620, 1800, 1980, 2160, 2340, 2520, 2700, 2880], park: [1080, 720, 1640, 1800], ave: [[[2100, 700], [1000, 2900]]], sea: { x: 2350, amp: 26 }, labels: [["Central Park", 1360, 1560, 1], ["Midtown", 1700, 2080, 1], ["East River", 2520, 1900]] }) },
    reykjavik: { n: "Reykjavík", c: "Iceland", a: "Old Harbour", tz: "Atlantic/Reykjavik", ad: "Hot springs near you", at: [1330, 1290], z: 1, mk: () => City(23, { bend: 1.4, sea: { x: 1560, amp: 120 }, labels: [["Old Harbour", 1290, 1130, 1], ["Vesturbær", 960, 1530]] }) },
    capetown: { n: "Cape Town", c: "South Africa", a: "Sea Point", tz: "Africa/Johannesburg", ad: "Surf lessons near you", at: [1530, 1350], z: 1, mk: () => City(31, { bend: 1.1, sea: { x: 1270, amp: 90, dir: -1 }, park: [1900, 1200, 2700, 2000], labels: [["Sea Point", 1560, 1190, 1], ["Signal Hill", 2190, 1560, 1]] }) }
  };
  const place = k => { const p = PLACES[k]; if (!p.city) { p.city = p.mk(); const q = p.city.at(p.at[0], p.at[1]); p.cam = { x: q[0], y: q[1] }; } return p; };

  /* ---------- an ordinary Tuesday ---------- */
  const tue = City(11, { river: { a: [-200, 1560], b: [3200, 1230], amp: 90, f: 430, w: 120 }, hwy: [[[-100, 330], [3000, 170]]], labels: [["Riverside", 760, 1290, 1], ["Old Town", 1720, 1010, 1], ["Market", 1130, 2030]] });
  const U = tue.U, V = tue.V, W = (u, v) => tue.at(u, v);
  const stopsUV = [[U[3] + 74, V[6] + 84], [U[5] + 66, V[3] - 66], [U[7] - 70, V[5] - 84], [U[5] - 74, V[7] + 78]];
  const legsUV = [
    [stopsUV[0], [U[3], V[6] + 84], [U[3], V[4]], [U[5], V[4]], [U[5], V[3] - 66], stopsUV[1]],
    [stopsUV[1], [U[5], V[3] - 66], [U[5], V[3]], [U[7], V[3]], [U[7], V[5] - 84], stopsUV[2]],
    [stopsUV[2], [U[7], V[5] - 84], [U[7], V[7]], [U[5], V[7]], [U[5], V[7] + 78], stopsUV[3]]
  ];
  const STOPS = stopsUV.map(s => W(s[0], s[1]));
  const walk = pts => { const r = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7)); for (let k = 0; k < n; k++) r.push(W(mix(a[0], b[0], k / n), mix(a[1], b[1], k / n))); } r.push(W(pts[pts.length - 1][0], pts[pts.length - 1][1])); return r; };
  const LEGS = legsUV.map(walk);
  // the day, 0…1: [from, to] for each stop and each trip between them
  const AT = [[0, .1], [.26, .36], [.52, .62], [.78, 1]], GO = [[.1, .26], [.36, .52], [.62, .78]];
  const headAt = s => { for (let i = 0; i < 3; i++) if (s > GO[i][0] && s < GO[i][1]) { const L = LEGS[i], f = sm((s - GO[i][0]) / (GO[i][1] - GO[i][0])) * (L.length - 1), k = Math.floor(f), q = f - k, a = L[k], b = L[Math.min(L.length - 1, k + 1)]; return [mix(a[0], b[0], q), mix(a[1], b[1], q)]; } for (let i = 3; i >= 0; i--) if (s >= AT[i][0]) return STOPS[i]; return STOPS[0]; };
  const smoothHead = s => { let x = 0, y = 0; for (let i = -4; i <= 4; i++) { const h = headAt(clamp(s + i * .007)); x += h[0]; y += h[1]; } return [x / 9, y / 9]; };
  const DOTS = (() => {
    const R = rng(77), g = () => (R() + R() + R() - 1.5) / 1.5, a = [];
    AT.forEach((t, i) => { const n = i === 3 ? 230 : 190; for (let k = 0; k < n; k++) { const r = R() < .82 ? 21 : 48; a.push([mix(t[0], i === 3 ? .97 : t[1], k / n), STOPS[i][0] + g() * r, STOPS[i][1] + g() * r]); } });
    GO.forEach((t, i) => { const n = Math.round(LEGS[i].length * .95); for (let k = 0; k < n; k++) { const s = mix(t[0], t[1], (k + .5) / n), h = headAt(s); a.push([s, h[0] + g() * 5, h[1] + g() * 5]); } });
    return a.sort((x, y) => x[0] - y[0]);
  })();

  /* ---------- the stage ---------- */
  const film = $("film"), stage = $("stage"), rig = $("rig"), cv = $("map"), cx = cv.getContext("2d"), phone = $("phone"), phUI = $("phUI"), me = $("me"), pin = $("pin"), hero = $("hero"), scrim = $("scrim"), meter = $("meter"), reads = $("reads"), sw = $("sw"), play = $("play"), nav = $("nav");
  const slabs = [...rig.querySelectorAll(".slab")], tags = [...$("stops").children], beats = [...document.querySelectorAll(".beat")];
  const theme = document.querySelector('meta[name="theme-color"]');
  let vw = 0, vh = 0, svh = 0, dpr = 1, top0 = 0, span = 1, wide = true, sprite = null, textEnd = 0, roomA = 0, roomB = 0;
  const probe = document.createElement("i"); probe.style.cssText = "position:absolute;visibility:hidden;height:100svh;width:0"; document.body.appendChild(probe);

  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight, d = DPR();
    svh = probe.offsetHeight || h; top0 = film.offsetTop; span = film.offsetHeight - h;
    const ph = play.querySelector(".play-head"), pl = play.querySelector(".places"); textEnd = hero.offsetHeight; roomA = ph.offsetTop + ph.offsetHeight; roomB = pl.offsetTop;   // the free space the phone has to fit into
    if (w === vw && h === vh && d === dpr && sprite) return;
    vw = w; vh = h; dpr = d; wide = vw > 820; cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    const r = 5.5; sprite = document.createElement("canvas"); sprite.width = sprite.height = Math.ceil(r * 2 * dpr); const s = sprite.getContext("2d"); s.scale(dpr, dpr);
    const g = s.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, "rgba(255,120,98,1)"); g.addColorStop(.34, "rgba(255,90,68,.95)"); g.addColorStop(.42, "rgba(255,90,68,.3)"); g.addColorStop(1, "rgba(255,90,68,0)"); s.fillStyle = g; s.fillRect(0, 0, r * 2, r * 2);
  }

  let cur = "kyoto", prev = null, swapT = 0;           // the place showing in the phone at the end
  const SW = 300, SH = 650, KEYS = [.215, .285, .372, .46, .548, .65, .725, .83, .97];
  const WIN = [[.18, .247], [.258, .325], [.338, .41], [.424, .5], [.514, .588], [.606, .692], [.702, .772], [.812, .874]];
  const DAY = [[.17, 0], [.25, .05], [.292, .1], [.345, .26], [.386, .36], [.434, .52], [.474, .62], [.524, .78], [.6, 1]];
  const day = p => { if (p <= DAY[0][0]) return 0; for (let i = 1; i < DAY.length; i++) if (p < DAY[i][0]) return mix(DAY[i - 1][1], DAY[i][1], (p - DAY[i - 1][0]) / (DAY[i][0] - DAY[i - 1][0])); return 1; };
  let lastTone = "", lastBeat = -2, lastRead = -1, lastOn = null;

  function render(p, now) {
    const heroK = wide ? clamp(vh / 940, .7, 1.12) : clamp(Math.min(vw / 400, svh / 720), .6, 1), endK = Math.min(wide ? svh * .625 : svh * .56, roomB - roomA - 26) / 674;
    const dive = io(seg(p, .035, .165)), back = io(seg(p, .878, .945)), open = dive * (1 - back), late = p > .5;
    const k0 = late ? endK : heroK, kF = Math.max(vw / SW, vh / SH) * 1.05, k = k0 * Math.pow(kF / k0, open);
    const restY = late ? clamp(wide ? svh * .585 : svh * .59, roomA + 13 + 337 * endK, roomB - 13 - 337 * endK) : Math.max(wide ? Math.max(svh * .84, 640) : svh * .95, textEnd + Math.max(26 * heroK + (wide ? 122 : 108), (wide ? 212 : 198) * heroK + 6));
    const py = mix(restY, vh / 2, open), px = vw / 2;
    // where the dot sits on screen
    const story = wide ? [vw * mix(.66, .7, io(seg(p, .592, .645))), vh * .5] : [vw * .5, svh * .37], centre = [vw / 2, wide ? svh * .4 : svh * .38], qc = io(seg(p, .695, .75));
    const fo = [mix(story[0], centre[0], qc), mix(story[1], centre[1], qc)], fx = mix(px, fo[0], open), fy = mix(py - 26 * k, fo[1], open);
    // camera
    const s = day(p), h = smoothHead(s), dark = sm(seg(p, .085, .16));
    const stopNear = AT.reduce((m, t) => Math.max(m, sm(clamp(1 - Math.max(0, t[0] - s, s - t[1]) / .08))), 0);
    const zs = (wide ? 1 : .78) * mix(.82, 1.12, stopNear);
    const xs = STOPS.map(q => q[0]), ys = STOPS.map(q => q[1]), bx = [Math.min(...xs), Math.max(...xs)], by = [Math.min(...ys), Math.max(...ys)];
    const zf = Math.min((wide ? vw * .47 : vw * .8) / (bx[1] - bx[0] + 220), (wide ? vh * .74 : svh * .5) / (by[1] - by[0] + 200));
    const q5 = io(seg(p, .592, .645)), q6 = io(seg(p, .697, .752)), last = STOPS[3];
    let z = zs * Math.pow(zf / zs, q5); z = z * Math.pow((wide ? 1.05 : .85) / z, q6);
    const mid = [(bx[0] + bx[1]) / 2, (by[0] + by[1]) / 2];
    const cam = { x: mix(mix(h[0], mid[0], q5), last[0], q6), y: mix(mix(h[1], mid[1], q5), last[1], q6), z: mix((wide ? 1.15 : 1) * heroK, z, seg(p, .035, .2)) };
    const head = p < .16 ? STOPS[0] : headAt(s), mx = fx + (head[0] - cam.x) * cam.z, my = fy + (head[1] - cam.y) * cam.z;

    // paint (the canvas slides down with the phone, so its lower half is always covered)
    const c = cx, rp = out(seg(p, .772, .85)), far = Math.hypot(Math.max(fx, vw - fx), Math.max(fy, vh - fy)) + 40;
    const tilt = late ? 0 : 1 - io(seg(p, 0, .1)), oy = Math.round(Math.max(0, py + 326 * k + 12 - vh) * Math.min(1, tilt * 1.6)), cy = fy - oy; cv.style.transform = oy ? `translateY(${oy}px)` : "none";
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, vw, vh);
    const ghost = (1 - seg(p, .03, .1)) * (late ? 0 : 1);
    if (ghost > 0) {
      draw(c, tue, cam, fx, cy, vw, vh, 0, { labels: 0 });
      c.globalCompositeOperation = "destination-in"; const R = Math.max(vw, vh) * (wide ? .52 : .7), g = c.createRadialGradient(fx, cy, 0, fx, cy, R); g.addColorStop(0, `rgba(0,0,0,${.62 * ghost})`); g.addColorStop(.45, `rgba(0,0,0,${.4 * ghost})`); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, vw, vh); c.globalCompositeOperation = "source-over";
    }
    c.save();
    if (open < .9995) { round(c, px - SW * k / 2, py - oy - SH * k / 2, SW * k, SH * k, 46 * k); c.clip(); }
    if (rp < 1) {
      draw(c, tue, cam, fx, cy, vw, vh, dark, { labels: mix(1, .8, dark) });
      if (s > 0) {
        let n = DOTS.length; if (s < 1) { let a = 0, b = n; while (a < b) { const m = (a + b) >> 1; DOTS[m][0] <= s ? a = m + 1 : b = m; } n = a; }
        const r = 5.5; c.globalAlpha = mix(.92, .4, q5 * (1 - q6 * .4));
        for (let i = 0; i < n; i++) { const x = fx + (DOTS[i][1] - cam.x) * cam.z, y = cy + (DOTS[i][2] - cam.y) * cam.z; if (x > -9 && x < vw + 9 && y > -9 && y < vh + 9) c.drawImage(sprite, x - r, y - r, r * 2, r * 2); }
        c.globalAlpha = 1;
        const ql = seg(p, .625, .67) * (1 - seg(p, .7, .73));
        if (ql > 0) {                                    // join the four dots
          const P = [0, 1, 2, 3, 0].map(i => [fx + (STOPS[i][0] - cam.x) * cam.z, fy + (STOPS[i][1] - cam.y) * cam.z]); let len = 0; for (let i = 1; i < 5; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
          c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = "#fff"; c.lineWidth = 2; c.lineJoin = "round"; c.setLineDash([len * sm(seg(p, .625, .665)), len]); c.globalAlpha = 1 - seg(p, .7, .73); c.stroke(); c.setLineDash([]);
          P.slice(0, 4).forEach(q => { c.beginPath(); c.arc(q[0], q[1], 9, 0, 7); c.fillStyle = "#FF5A44"; c.fill(); c.lineWidth = 3.5; c.stroke(); }); c.globalAlpha = 1;
        }
      }
    }
    if (rp > 0) {
      const A = place(cur), zA = A.z * mix(wide ? 1.05 : .9, wide ? .8 : .66, back);
      const layer = (P, r) => { c.save(); if (r != null) { c.beginPath(); c.arc(fx, cy, r, 0, 7); c.clip(); } draw(c, P.city, { x: P.cam.x, y: P.cam.y, z: P.z / A.z * zA }, fx, cy, vw, vh, 0); c.restore(); if (r != null) { c.beginPath(); c.arc(fx, cy, r, 0, 7); c.strokeStyle = "rgba(139,240,200,.9)"; c.lineWidth = 5; c.stroke(); } };
      const sp = prev ? clamp((now - swapT) / 850) : 1;
      if (sp < 1) { layer(place(prev), rp < 1 ? rp * far : null); layer(A, io(sp) * Math.hypot(SW, SH) * k * .75); } else { prev = null; layer(A, rp < 1 ? rp * far : null); }
    }
    c.restore();

    // phone, tilt and pin
    const tr = `translate3d(${px}px,${py}px,`;
    rig.style.transformOrigin = `${fx}px ${fy}px`;
    rig.style.transform = tilt > .001 ? `perspective(1500px) rotateX(${54 * tilt}deg) rotateZ(${-33 * tilt}deg)` : "none";
    phone.style.transform = `${tr}1px) scale(${k})`;
    phone.style.opacity = open > .97 ? 0 : 1; phUI.style.opacity = 1 - seg(open, .08, .3);
    slabs.forEach((e, i) => { e.style.transform = `${tr}${-3 * (i + 1)}px) scale(${k})`; e.style.opacity = tilt > .001 ? 1 : 0; });
    me.style.transform = `translate3d(${rp > 0 ? fx : mx}px,${rp > 0 ? fy : my}px,2px) scale(${mix(.7, 1, open)})`;
    const mine = p > .738; me.style.setProperty("--c", mine ? "47,207,151" : dark > .3 ? "255,90,68" : "47,207,151"); me.style.opacity = tilt > .55 ? 0 : 1 - seg(p, .6, .63) * (1 - seg(p, .7, .72));
    const ps = (1 - seg(p, .028, .085)); pin.style.opacity = late || ps <= 0 ? 0 : 1; pin.style.transform = `translate(${fx}px,${fy}px) scale(${(wide ? 1 : .86) * ps * drop.s}) translateY(${drop.y}px)`;
    tags.forEach((e, i) => { const x = fx + (STOPS[i][0] - cam.x) * cam.z, y = fy + (STOPS[i][1] - cam.y) * cam.z, gone = rp > 0 && Math.hypot(x - fx, y - fy) < rp * far; const fl = x > vw - 116 ? x - 15 - (e.w || (e.w = e.offsetWidth)) : x + 15; e.style.transform = `translate(${fl}px,${y - 38}px)`; e.classList.toggle("on", p > .2 && s >= AT[i][0] + .012 && !gone && p < .85 && !(i === 3 && p > .7)); });

    // words
    stage.style.background = late ? "#F5F5F7" : dark <= 0 ? "#fff" : `rgb(${[255, 255, 255].map((v, i) => Math.round(mix(v, [11, 12, 15][i], dark)))})`;
    const hf = seg(p, .012, .06); hero.style.opacity = 1 - hf; hero.style.transform = `translateY(${-70 * hf}px)`; hero.style.visibility = hf >= 1 ? "hidden" : "visible";
    let b = -1; for (let i = 0; i < 8; i++) if (p >= WIN[i][0] && p < WIN[i][1]) b = i;
    if (b !== lastBeat) { beats.forEach((e, i) => e.classList.toggle("on", i === b)); lastBeat = b; }
    scrim.style.opacity = rp > 0 ? 1 : dark * seg(open, .9, 1) * (1 - qc * .6);
    if (rp > 0) { scrim.style.background = "linear-gradient(0deg, rgba(255,255,255,.97) 0, rgba(255,255,255,.88) 26%, rgba(255,255,255,0) 52%)"; scrim.style.opacity = seg(rp, .8, .98) * (1 - seg(p, .872, .89)); } else scrim.style.background = "";
    meter.classList.toggle("on", p > .245 && p < .7); const rd = Math.round(14000 * s); if (rd !== lastRead) { reads.textContent = rd.toLocaleString("en-US"); lastRead = rd; }
    if (mine !== lastOn) { sw.setAttribute("aria-checked", mine); lastOn = mine; }
    play.classList.toggle("on", p > .925);
    tone();
  }

  /* bar colour follows what is behind it */
  const lastSec = $("last");
  function tone() {
    const y = scrollY, p = pos; let t = "light";
    if (y < 8) t = "clear"; else if (y < top0 + span) { if (p > .125 && p < .806) t = "dark"; } else { const r = lastSec.getBoundingClientRect(); if (r.top < 28 && r.bottom > 28) t = "dark"; }
    if (t !== lastTone) { nav.dataset.tone = t; theme.content = t === "dark" ? "#0B0C0F" : "#FFFFFF"; lastTone = t; }
  }

  /* scroll drives it all, eased a touch for mouse wheels */
  let pos = -1, want = 0, raf = 0, then = 0; const drop = { y: 0, s: 1, t: 0 };
  const quant = p => KEYS.concat(0).reduce((a, b) => Math.abs(b - p) < Math.abs(a - p) ? b : a, 0);
  function frame(now) {
    const dt = Math.min(60, now - then || 16); then = now;
    if (pos < 0) pos = want; else pos += (want - pos) * (1 - Math.exp(-dt / (mouse ? 95 : 42)));
    if (Math.abs(want - pos) < .00006) pos = want;
    if (drop.t) { const t = (now - drop.t) / 900; if (t >= 1) { drop.t = 0; drop.y = 0; drop.s = 1; } else { drop.y = t < 0 ? -140 : -140 * Math.pow(1 - clamp(t / .42), 2) - (t > .42 ? Math.abs(Math.sin((t - .42) / .58 * Math.PI)) * 17 * (1 - t) : 0); drop.s = clamp(t * 5 + .001); } }
    render(pos, now);
    raf = pos !== want || drop.t || prev ? requestAnimationFrame(frame) : 0;
  }
  const kick = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(frame); } };
  function onScroll() {
    const y = scrollY - top0, p = clamp(y / span); want = calm ? quant(p) : p;
    if (y < span + vh || pos !== want) kick(); else tone();
    words();
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { measure(); pos = -1; onScroll(); kick(); tiles(); });
  const goTo = p => scrollTo({ top: top0 + p * span, behavior: calm ? "auto" : "smooth" });
  sw.addEventListener("click", () => goTo(.845));
  document.querySelectorAll('a[href="#story"]').forEach(a => a.addEventListener("click", e => { e.preventDefault(); goTo(.215); }));

  /* ---------- pick a place ---------- */
  const row = $("places"), ans = {}; document.querySelectorAll("[data-a]").forEach(e => ans[e.dataset.a] = e);
  const setA = (e, t) => { if (e.textContent === t) return; e.textContent = t; e.classList.remove("sw1"); void e.offsetWidth; e.classList.add("sw1"); };
  function show(k) {
    const p = PLACES[k]; let time = ""; try { time = ", " + new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: p.tz }).format(new Date()); } catch (e) {}
    setA(ans.maps, `${p.a}, ${p.n}`); setA(ans.time, p.n + time); setA(ans.friends, `You’re in ${p.n}`); setA(ans.ad, p.ad);
    $("phT").textContent = "Location set"; $("phT").parentNode.classList.add("set"); $("phS").textContent = `${p.n}, ${p.c}`; $("phQ").textContent = `${p.n}, ${p.c}`; $("phQ").parentNode.classList.add("set");
    [...row.children].forEach(b => { const on = b.dataset.k === k; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; });
  }
  const phoneIdle = () => { $("phT").textContent = "You are here."; $("phT").parentNode.classList.remove("set"); $("phS").textContent = "Every app you tapped Allow for knows it."; $("phQ").textContent = "Search Maps"; $("phQ").parentNode.classList.remove("set"); };
  Object.keys(PLACES).forEach(k => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.k = k; b.textContent = PLACES[k].n;
    b.addEventListener("click", () => { if (k === cur) return; place(k); prev = calm ? null : cur; cur = k; swapT = performance.now(); show(k); b.scrollIntoView({ inline: "center", block: "nearest", behavior: calm ? "auto" : "smooth" }); kick(); });
    row.appendChild(b);
  });
  row.addEventListener("keydown", e => { const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault(); const l = [...row.children], i = (l.findIndex(b => b.dataset.k === cur) + d + l.length) % l.length; l[i].click(); l[i].focus(); });
  let half = null; const swapUI = () => { const l = pos > .5; if (l !== half) { half = l; l ? show(cur) : phoneIdle(); } };
  addEventListener("scroll", swapUI, { passive: true });

  /* ---------- word by word ---------- */
  const say = $("sayText"), wordsL = [];
  (function split(n) { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(" ")); else { const s = document.createElement("span"); s.textContent = t; wordsL.push(s); f.appendChild(s); } }); n.replaceChild(f, c); } else if (c.nodeType === 1) split(c); }); })(say);
  let sayN = -1;
  function words() {
    const r = say.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return;
    const f = calm ? 1 : clamp((H * .82 - r.top) / (r.height + H * .22)), n = f * (wordsL.length + 2);
    if (Math.abs(n - sayN) < .02) return; sayN = n; wordsL.forEach((w, i) => w.style.opacity = .14 + .86 * clamp((n - i) / 2));
  }

  /* ---------- what this page can tell without asking ---------- */
  const know = q => document.querySelector(`[data-k="${q}"]`);
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").replace("Calcutta", "Kolkata"), city = tz.split("/").pop().replace(/_/g, " ");
    know("tz").textContent = city && !/^(UTC|GMT|Etc)/i.test(city) ? `${city} time` : "Hidden. Nice.";
    let lang = navigator.language || "en"; try { lang = new Intl.DisplayNames(["en"], { type: "language", languageDisplay: "standard" }).of(lang) || lang; } catch (e) {} know("lang").textContent = lang;
    const ua = navigator.userAgent; know("dev").textContent = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iPad" : /Android/.test(ua) ? "Android phone" : /Windows/.test(ua) ? "Windows PC" : /Macintosh/.test(ua) ? "Mac" : "Computer";
    know("scr").textContent = `${screen.width} × ${screen.height}`;
  } catch (e) {}

  /* ---------- small canvases ---------- */
  const fit = c => { const d = DPR(), w = c.clientWidth, h = c.clientHeight, x = c.getContext("2d"); if (!w) return null; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); return { x, w, h }; };
  const dot = (x, a, b, col, r = 9) => { x.beginPath(); x.arc(a, b, r + 9, 0, 7); x.fillStyle = `rgba(${col},.2)`; x.fill(); x.beginPath(); x.arc(a, b, r, 0, 7); x.fillStyle = "#fff"; x.shadowColor = "rgba(0,0,0,.3)"; x.shadowBlur = 8; x.fill(); x.shadowBlur = 0; x.beginPath(); x.arc(a, b, r - 3, 0, 7); x.fillStyle = `rgb(${col})`; x.fill(); };
  const MINT = "47,207,151", INK = "29,29,31";

  // travel mode
  const tv = { c: $("tvMap"), t: .18, sp: 5, on: false, last: 0 };
  const TR = [...LEGS[0], ...LEGS[1].slice(1)];
  function travel() {
    const f = fit(tv.c); if (!f) return; const { x, w, h } = f, sml = w < 560;
    const xs = TR.map(q => q[0]), ys = TR.map(q => q[1]), a = [Math.min(...xs), Math.max(...xs)], b = [Math.min(...ys), Math.max(...ys)];
    const z = Math.min((w * (sml ? .8 : .52)) / (a[1] - a[0]), (h * (sml ? .36 : .56)) / (b[1] - b[0])), fx = w * (sml ? .5 : .6), fy = h * (sml ? .58 : .62), cam = { x: (a[0] + a[1]) / 2, y: (b[0] + b[1]) / 2, z };
    draw(x, tue, cam, fx, fy, w, h, 0, { labels: 0 });
    const S = q => [fx + (q[0] - cam.x) * z, fy + (q[1] - cam.y) * z], i = tv.t * (TR.length - 1), n = Math.floor(i);
    const trace = (m, col, lw) => { x.beginPath(); for (let j = 0; j <= m; j += 3) { const q = S(TR[j]); j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } if (m < TR.length - 1) { const q = S(TR[m]); x.lineTo(q[0], q[1]); } x.strokeStyle = col; x.lineWidth = lw; x.lineCap = x.lineJoin = "round"; x.stroke(); };
    trace(TR.length - 1, "#fff", 10); trace(TR.length - 1, "#CFC6FF", 6); if (n > 2) trace(n, "#7D66F2", 6);
    const e = S(TR[TR.length - 1]); x.beginPath(); x.arc(e[0], e[1], 9, 0, 7); x.fillStyle = "#1D1D1F"; x.fill(); x.beginPath(); x.arc(e[0], e[1], 3.500, 0, 7); x.fillStyle = "#fff"; x.fill();
    const q = S(TR[n]); dot(x, q[0], q[1], MINT, 11);
  }
  function tvTick(now) {
    if (!tv.on) return; const dt = Math.min(60, now - tv.last || 16); tv.last = now;
    tv.t += dt / (tv.sp === 5 ? 30000 : tv.sp === 16 ? 11000 : 4800); if (tv.t > 1.08) tv.t = 0;
    const t = Math.min(1, tv.t), keep = tv.t; tv.t = t; travel(); tv.t = keep;
    const left = Math.ceil(4.2 / tv.sp * 60 * (1 - t)); $("tvEta").textContent = t >= 1 ? "You’re there" : `${left} min`;
    requestAnimationFrame(tvTick);
  }
  const segs = (box, fn) => { const bar = box.querySelector("i"), bs = [...box.querySelectorAll("button")], put = b => { bar.style.width = b.offsetWidth + "px"; bar.style.transform = `translateX(${b.offsetLeft}px)`; }; const pick = b => { bs.forEach(o => o.setAttribute("aria-checked", o === b)); put(b); fn && fn(b); }; bs.forEach(b => b.addEventListener("click", () => pick(b))); const again = () => put(bs.find(b => b.getAttribute("aria-checked") === "true")); again(); addEventListener("resize", again); addEventListener("load", again); return pick; };
  segs($("tvSeg"), b => { tv.sp = +b.dataset.s; $("tvSp").textContent = b.dataset.s; if (!tv.on) { $("tvEta").textContent = Math.ceil(4.2 / tv.sp * 60 * (1 - tv.t)) + " min"; } });
  segs($("archSeg"));

  // home in one tap
  const bk = { c: $("bkMap"), home: false, t: 1, from: 0 };
  function backDraw() {
    const f = fit(bk.c); if (!f) return; const { x, w, h } = f, fx = w / 2, fy = h * .52, K = place("kyoto"), H = { x: STOPS[0][0], y: STOPS[0][1], z: .8 };
    const a = () => draw(x, K.city, { x: K.cam.x, y: K.cam.y, z: .8 }, fx, fy, w, h, 0), b = () => draw(x, tue, H, fx, fy, w, h, 0);
    const base = bk.home ? a : b, over = bk.home ? b : a; if (bk.t < 1) base();
    x.save(); if (bk.t < 1) { x.beginPath(); x.arc(fx, fy, io(bk.t) * Math.hypot(w, h), 0, 7); x.clip(); } over(); x.restore();
    dot(x, fx, fy, bk.home ? INK : MINT, 12);
  }
  const bkTick = now => { bk.t = clamp((now - bk.from) / 800); backDraw(); if (bk.t < 1) requestAnimationFrame(bkTick); };
  $("bkBtn").addEventListener("click", e => { bk.home = !bk.home; e.currentTarget.setAttribute("aria-pressed", bk.home); e.currentTarget.textContent = bk.home ? "Set Kyoto again" : "Use real location"; if (calm) { bk.t = 1; backDraw(); } else { bk.from = performance.now(); requestAnimationFrame(bkTick); } });

  // device screens
  const minis = [...document.querySelectorAll("[data-mini]")];
  function mini(c) {
    const f = fit(c); if (!f) return; const { x, w, h } = f, P = place(c.dataset.mini), dk = "dark" in c.dataset, side = dk ? w * .34 : 0, fx = side + (w - side) / 2, fy = dk ? h * .5 : h * .42;
    draw(x, P.city, { x: P.cam.x, y: P.cam.y, z: dk ? .36 : .5 }, fx, fy, w, h, dk ? 1 : 0, { labels: 0 });
    if (dk) { x.fillStyle = "#15161A"; x.fillRect(0, 0, side, h); x.fillStyle = "#24262C"; round(x, 9, 12, side - 18, 18, 6); x.fill(); x.fillStyle = "#1C1E23";[40, 64, 88].forEach(y => { round(x, 9, y, side - 18, 18, 6); x.fill(); }); x.fillStyle = "#8BF0C8"; round(x, 9, h - 30, side - 18, 20, 10); x.fill(); }
    dot(x, fx, fy, MINT, dk ? 7 : 8);
  }
  const lm = $("lastMap");
  function lastDraw() { const f = fit(lm); if (f) draw(f.x, tue, { x: STOPS[1][0], y: STOPS[1][1], z: wide ? .8 : .62 }, f.w / 2, f.h * .42, f.w, f.h, .86, { labels: 0 }); }
  const drawn = new Set(); function tiles() { if (drawn.has("tv")) travel(); if (drawn.has("bk")) backDraw(); if (drawn.has("mini")) minis.forEach(mini); if (drawn.has("last")) lastDraw(); }
  const near = (el, key, fn) => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); drawn.add(key); fn(); } }, { rootMargin: "600px" }).observe(el);
  near(tv.c, "tv", travel); near(bk.c, "bk", backDraw); near(minis[0], "mini", () => minis.forEach(mini)); near(lm, "last", lastDraw);
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !tv.on && !calm) { tv.on = true; tv.last = performance.now(); requestAnimationFrame(tvTick); } else if (!v) tv.on = false; }, { threshold: .15 }).observe(tv.c);

  // app icons
  const ic = [["#3BA7F5", '<path d="M12 3.500c-3.600 0-6.500 2.800-6.500 6.300C5.500 14.500 12 20.500 12 20.500s6.500-6 6.500-10.700c0-3.500-2.900-6.300-6.500-6.300z" fill="#fff"/><circle cx="12" cy="9.800" r="2.300" fill="#3BA7F5"/>'], ["#30C48D", '<path d="M5 6.500h14a1.500 1.500 0 0 1 1.500 1.500v7a1.500 1.500 0 0 1-1.500 1.500h-6L8.500 20v-3.500H5A1.500 1.500 0 0 1 3.500 15V8A1.500 1.500 0 0 1 5 6.500z" fill="#fff"/>'], ["#1D1D1F", '<path d="M4 14.500l1.700-5A2 2 0 0 1 7.600 8h8.800a2 2 0 0 1 1.900 1.500l1.700 5v3.500h-2.500V16h-11v2H4z" fill="#fff"/>'], ["#F2A33C", '<path d="M6 8.500h12l-1 11H7zM9 8.500a3 3 0 0 1 6 0" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>'], ["#5B7BFA", '<circle cx="9" cy="9.500" r="3.600" fill="#FFE08A"/><path d="M8 17.500h8.800a3.200 3.200 0 0 0 .3-6.400 4.600 4.600 0 0 0-8.800 1.100A2.700 2.700 0 0 0 8 17.500z" fill="#fff"/>'], ["#F0527A", '<path d="M12 19s-7-4.300-7-9.200A3.800 3.800 0 0 1 12 7.600a3.800 3.800 0 0 1 7 2.200c0 4.900-7 9.200-7 9.200z" fill="#fff"/>'], ["#8A63E8", '<rect x="4" y="7" width="16" height="12" rx="3" fill="#fff"/><path d="M9 7l1.200-2h3.600L15 7" stroke="#fff" stroke-width="2" stroke-linejoin="round" fill="none"/><circle cx="12" cy="13" r="3.200" fill="#8A63E8"/>'], ["#15A3A8", '<path d="M7 20l2.500-6-2.500-2.500L10.500 8l3 2.500H17M12 14l2.500 2.500V20" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="5" r="2" fill="#fff"/>']];
  $("icons").innerHTML = ic.map((c, i) => `<span style="background:${c[0]};--i:${i}"><svg viewBox="0 0 24 24">${c[1]}</svg></span>`).join("");

  // holds its place
  const hold = $("hold"), hb = hold.querySelector("b"); let hOn = false, hT = 0;
  const hs = [["Connected", "", 2600], ["Reconnecting…", "off", 1700], ["Back in Kyoto", "", 2300]]; let hi = 0;
  const hStep = () => { if (!hOn) return; const x = hs[hi++ % 3]; hb.textContent = x[0]; hold.classList.toggle("off", !!x[1]); hT = setTimeout(hStep, x[2]); };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !hOn && !calm) { hOn = true; hStep(); } else if (!v) { hOn = false; clearTimeout(hT); } }, { threshold: .4 }).observe(hold);

  /* ---------- arrivals ---------- */
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const g = e.target.closest(".lineup"); (g ? [...g.children] : [e.target]).forEach(x => { x.classList.add("in"); seen.unobserve(x); }); } }), { threshold: .14, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".rv").forEach(e => seen.observe(e));
  addEventListener("spoof:menu", e => { if (e.detail) { nav.dataset.tone = "clear"; lastTone = "clear"; } else { lastTone = ""; tone(); } });

  /* go */
  measure(); show(cur); phoneIdle(); half = false; want = clamp((scrollY - top0) / span); if (calm) want = quant(want);
  if (!calm && scrollY < 40) { drop.t = performance.now() + 350; drop.y = -140; drop.s = 0; }
  kick(); words();
  addEventListener("load", () => { measure(); onScroll(); swapUI(); });
  window.__film = { goTo, get p() { return pos; }, set(p) { want = pos = p; render(p, performance.now()); swapUI(); } };
})();
