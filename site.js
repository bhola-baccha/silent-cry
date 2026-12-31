(() => {
  const $ = s => document.querySelector(s), cv = $('#c'), g = cv.getContext('2d'), word = $('#word'), pen = $('#pen'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // The parts of the song, in seconds. `wail` is the "aaaaaa": it breathes at `breath` and comes back at `again`.
  const AT = { arrows: 15.7, reach: 40.165, wail: 48.86, breath: 52.35, again: 52.98, made: 56.43, loud: 65.086, quiet: 80.7, back: 97.628, scream2: 113.45, here: 116.947, scream3: 120, last: 122.35, end: 141.5 }, BLACK = '#0a0506', RED = '#d10d20', BONE = '#f3e9e2';
  const made = ['flower', 'cloth', 'magazine', 'bill', 'note'].map(n => { const i = new Image(); i.src = `img/${n}.webp`; return i; }), pics = ['adam', 'god'].map(n => { const i = new Image(); i.src = `img/${n}.webp`; return i; }); let W = 0, H = 0, U = 0;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; U = Math.min(W, H * .72); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }; addEventListener('resize', size); size();

  // ---- big words ----
  function fit(text, font, w, h) { g.font = `100px ${font}`; const parts = text.split(' '); let best = { s: 0 }; for (let n = 1; n <= Math.min(6, parts.length); n++) { const goal = g.measureText(text).width / n, rows = ['']; for (const p of parts) { const t = (rows.at(-1) + ' ' + p).trim(); if (rows.at(-1) && g.measureText(t).width > goal * 1.12 && rows.length < n) rows.push(p); else rows[rows.length - 1] = t; } const s = Math.min(100 * w / Math.max(...rows.map(r => g.measureText(r).width)), h / rows.length / 1.02); if (s > best.s) best = { s, rows }; } return best; }
  const act = (e, name) => { if (!calm) { ACT.settle(e); if (ACTING[name]) setTimeout(() => e.isConnected && ACT[ACTING[name]](e), 170); } };
  let shown = '', line = ''; function leave() {
    if (calm || !GOES_UNDER.has(line) || !word.childElementCount) return; const g = word.cloneNode(true); g.removeAttribute('id'); g.classList.add('ghost'); g.style.color = getComputedStyle(word).color; word.after(g); g.animate([{ transform: 'none', opacity: .8, filter: 'blur(0)' }, { transform: 'translateY(16vh) scaleY(1.25)', opacity: 0, filter: 'blur(10px)' }], { duration: 620, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }).onfinish = () => g.remove();
  }
  function say(text, { upto = 99, cls = '', w = .9, h = .7, melt = false } = {}) {
    const key = text + cls; if (key === shown) { word.querySelectorAll('span').forEach((e, i) => { if (i < upto && e.style.visibility) { e.style.visibility = ''; act(e, e.dataset.t); } }); return; }
    leave(); shown = key; line = text; melt ||= MELTS.has(text) && !calm; if (!text) { word.textContent = ''; word.className = ''; return; } const f = fit(text, melt ? 'Melt' : 'Anton', W * w, H * h); let nth = 0; word.className = cls + (melt ? ' melt' : ''); word.style.fontSize = f.s + 'px';
    word.replaceChildren(...f.rows.map(r => { const d = document.createElement('div'); r.split(' ').forEach((t, i) => { if (i) d.append(' '); const e = document.createElement('span'); e.dataset.t = t; if (melt) e.textContent = t; else for (const c of t) { const l = document.createElement('i'); l.textContent = c; e.append(l); } if (nth++ >= upto) e.style.visibility = 'hidden'; d.append(e); }); return d; }));
    if (melt) { word.offsetWidth; word.classList.add('go'); return; } word.querySelectorAll('span').forEach(e => { if (!e.style.visibility) act(e, upto === 99 && ACTING[text] ? text : e.dataset.t); });
  }
  let wrote = ''; function write(lines, low) { const key = lines.join('|'); if (key === wrote) return; const more = key.startsWith(wrote) && wrote; if (!more) pen.textContent = ''; for (const t of lines.slice(pen.childElementCount)) { const p = document.createElement('p'); p.textContent = t; pen.append(p); } pen.className = low ? 'low' : ''; wrote = key; }

  // ---- the heart, and what goes into it ----
  const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * .95); g.bezierCurveTo(x - s * .5, y + s * .52, x - s * 1.08, y + s * .12, x - s * 1.0, y - s * .38); g.bezierCurveTo(x - s * .93, y - s * .92, x - s * .25, y - s * .98, x, y - s * .42); g.bezierCurveTo(x + s * .25, y - s * .98, x + s * .93, y - s * .92, x + s * 1.0, y - s * .38); g.bezierCurveTo(x + s * 1.08, y + s * .12, x + s * .5, y + s * .52, x, y + s * .95); g.closePath(); };
  let hits = [], seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const RIDE = .42, READ = .56, PUT = .4; let shelf = []; // seconds: flying in with the word, time to read it, dropping it onto the pile
  function plan() { // an arrow on every strong beat, from both sides at a slant so its word can be read
    seed = 7; const b = BEATS.filter((t, i) => i % 2 === STRONG && t >= AT.arrows - .1 && t < AT.reach); return b.map((t, i) => ({ t, a: (i % 2 ? Math.PI : 0) + (rnd() - .5) * 1.35, tx: (rnd() - .5) * 1.45, ty: (rnd() - .62) * .95, deep: .2 + rnd() * .2, len: 1.35 + rnd() * .5, text: (ARROWS[i] || ARROWS.at(-1)).toUpperCase() }));
  }
  function stack() { // where each word ends up: rows filled from the floor upwards
    const z = Math.min(U * .05, 30), out = []; g.font = `${z}px Anton`; let row = [], used = 0, y = H * .965 - z / 2; const max = Math.min(W * .92, 760), flush = () => { let x = W / 2 - (used - z * .6) / 2; for (const q of row) { out.push({ x: x + q / 2, y, z }); x += q + z * .6; } y -= z * 1.32; row = []; used = 0; }; for (const h of hits) { const m = g.measureText(h.text).width; if (used + m > max) flush(); row.push(m); used += m + z * .6; } flush(); return out;
  }
  function riders(t, cx, cy, s, fade = 1) {
    if (shelf.key !== W + 'x' + H) { shelf = stack(); shelf.key = W + 'x' + H; } g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    hits.forEach((h, i) => { const age = t - h.t; if (age < -RIDE) return; g.font = '100px Anton'; const big = Math.min(U * .15, 78, W * .78 / g.measureText(h.text).width * 100), room = Math.max(0, W / 2 - g.measureText(h.text).width * big / 200 - W * .05), dx = Math.cos(h.a), dy = Math.sin(h.a), off = Math.max(0, -age / RIDE) * Math.max(W, H * .8), tilt = Math.atan2(dy * Math.sign(dx), Math.abs(dx)), x0 = cx + Math.max(-room, Math.min(room, dx * s * .25)) + dx * off, y0 = cy + h.ty * s * .5 + dy * (off + s * .25), q = Math.max(0, Math.min(1, (age - READ) / PUT)), e = q * q * (3 - 2 * q), end = shelf[i], z = big + (end.z - big) * e;
      g.save(); g.globalAlpha = fade * (1 - .3 * e); g.translate(x0 + (end.x - x0) * e, y0 + (end.y - y0) * e * e); g.rotate(tilt * (1 - e)); g.font = `${z}px Anton`; g.lineWidth = z * .2 * (1 - e * .5); g.strokeStyle = BLACK; g.strokeText(h.text, 0, 0); g.fillStyle = BONE; g.fillText(h.text, 0, 0); g.restore(); }); g.restore();
  }
  function drawHeart(t, pulse, cx, cy, s, glow = 0, litter = 1) { // glow: light coming through the cracks; litter: how visible the fallen arrows are
    const stuck = hits.filter(h => h.t <= t), n = stuck.length, k = s * (1 + pulse * .07); g.save();
    g.shadowColor = '#ff0a2a88'; g.shadowBlur = s * (.25 + pulse * .5); const f = g.createRadialGradient(cx - k * .42, cy - k * .5, k * .05, cx, cy, k * 1.35); f.addColorStop(0, '#ff5a63'); f.addColorStop(.3, '#e0142a'); f.addColorStop(.75, '#7d0615'); f.addColorStop(1, '#30020a'); g.fillStyle = f; heart(cx, cy, k); g.fill(); g.shadowColor = 'transparent'; g.clip();
    g.fillStyle = '#ffd9d92e'; g.beginPath(); g.ellipse(cx - k * .52, cy - k * .5, k * .22, k * .1, -.7, 0, 7); g.fill();
    g.lineCap = 'round'; g.lineJoin = 'round'; const cracks = new Path2D(); stuck.forEach((h, i) => { const x = cx + h.tx * s * .9, y = cy + h.ty * s * .9; for (let q = 0; q < 3; q++) { let a = i * 1.7 + q * 2.1, X = x, Y = y; cracks.moveTo(X, Y); for (let m = 0; m < 5; m++) { a += Math.sin(i * 5 + q * 3 + m * 2.3) * .7; X += Math.cos(a) * s * .085; Y += Math.sin(a) * s * .085; cracks.lineTo(X, Y); } } }); g.strokeStyle = '#1d0006'; g.lineWidth = s * .017; g.stroke(cracks); if (glow) { g.globalAlpha *= glow; g.strokeStyle = '#ffc98a'; g.lineWidth = s * .012; g.shadowColor = '#ff9a3d'; g.shadowBlur = s * .12; g.stroke(cracks); } g.restore();
    for (const [hi, h] of hits.entries()) { // arrows; in the last part they let go, one by one
      const gone = t - freed(hi), drop = Math.max(0, gone), floor = H * 1.02 - (hi * 37 % 11) * s * .035; if (drop && litter <= 0) continue;
      const fly = (h.t - t) / RIDE; if (fly > 1) continue; const q = Math.max(0, fly), x = cx + h.tx * s * .9, y = cy + h.ty * s * .9, age = t - h.t, wob = age > 0 && !calm ? Math.sin(age * 62) * .075 * Math.exp(-age * 7) : 0, dx = Math.cos(h.a), dy = Math.sin(h.a), off = q * Math.max(W, H), L = h.len * s;
      if (age > 0 && drop < .8) { g.save(); g.globalAlpha *= 1 - drop / .8; const drip = Math.min(1, age / 7) * s * (.5 + h.deep * 2); g.strokeStyle = '#8f0a18'; g.lineWidth = s * .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + drip); g.stroke(); g.fillStyle = '#8f0a18'; g.beginPath(); g.arc(x, y + drip, s * .026, 0, 7); g.fill(); g.restore(); }
      const land = Math.sqrt(Math.max(.01, floor - y) / (H * 1.25)), down = Math.min(1, drop / land), lie = (hi % 2 ? Math.PI : 0) + (hi * 29 % 13 - 6) * .05; g.save(); if (drop) g.globalAlpha *= litter; g.translate(x + dx * off + dx * Math.min(drop, land) * s * .9, y + dy * off + (floor - y) * down * down); g.rotate(h.a + wob + (lie - h.a) * down); if (age < .3) { g.shadowColor = '#000a'; g.shadowBlur = s * .05; g.shadowOffsetY = s * .04; } g.fillStyle = '#d8c7b4'; g.fillRect(age > 0 ? 0 : -s * .12, -s * .013, L, s * .026); if (age <= 0) { g.fillStyle = '#e8e8ee'; g.beginPath(); g.moveTo(-s * .26, 0); g.lineTo(-s * .08, -s * .055); g.lineTo(-s * .11, 0); g.lineTo(-s * .08, s * .055); g.fill(); }
      for (const v of [-1, 1]) { g.fillStyle = v < 0 ? BONE : '#e0142a'; g.beginPath(); g.moveTo(L - s * .3, 0); g.lineTo(L - s * .22, v * s * .085); g.lineTo(L + s * .03, v * s * .085); g.lineTo(L - s * .03, 0); g.fill(); } g.restore(); if (age > 0) { g.fillStyle = '#1d0006'; g.beginPath(); g.ellipse(x, y, s * .035, s * .024, h.a, 0, 7); g.fill(); }
    } return n;
  }

  // The arrows let go one per beat, two at a time once the first few are gone
  const letGo = BEATS.filter(b => b > 122.9), freed = i => i < 4 ? letGo[i] : letGo[4 + Math.floor((i - 4) / 3)] + (i - 4) % 3 * .085;

  // ---- the last scene: they fall, he is alone, he is held ----
  const ease = (t, a, b) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
  function finale(t) {
    const q = t - AT.last, away = ease(q, 6.6, 9.6), held = ease(q, 10.2, 13.6), out = ease(q, 17.6, 19), late = t > BEATS.at(-1) ? (t - BEATS.at(-1)) % .5085 : t - BEATS.findLast(b => b <= t), weak = 1 - .75 * away + .9 * held, pulse = Math.exp(-late * 8) * weak, s = U * .32, cy = H * (.36 + .03 * held), zoom = 1 - .8 * away + .42 * held;
    paint(BLACK); g.save(); g.globalAlpha = 1 - out; if (held > 0) { const l = g.createRadialGradient(W / 2, cy, 0, W / 2, cy, U * .75); l.addColorStop(0, `rgba(255,150,80,${.2 * held * (1 + pulse * .4)})`); l.addColorStop(1, 'rgba(255,120,60,0)'); g.fillStyle = l; g.fillRect(0, 0, W, H); }
    if (held > 0) { const a = pics[0], w = U * 1.12, h = w * a.naturalHeight / a.naturalWidth; g.save(); g.translate(W / 2 - w * .64, cy + U * .055 + (1 - held) * H * .62); g.scale(1, -1); g.drawImage(a, 0, -h * .98, w, h); g.restore(); }
    g.translate(W / 2, cy); g.scale(zoom, zoom); g.translate(-W / 2, -cy); drawHeart(t, pulse, W / 2, cy, s, held, 1 - ease(q, 8.4, 10)); g.restore();
    const line = q < .8 ? 0 : q < 6.8 ? 1 : q < 9.4 ? 0 : q < 12.6 ? 2 : q < 13.2 ? 0 : 3; pen.style.opacity = 1 - out; write(line ? [LAST[line - 1]] : [], true);
  }

  // ---- the two hands ----
  function hands(k, cy, shake, zoom = 1, alpha = 1) { // k: 1 = touching, 0 = far apart
    const [a, b] = pics, h = U * .62, ka = h / a.naturalHeight, kb = ka, gap = (1 - k) * W * .5 + U * .012, tipA = [a.naturalWidth * .994, a.naturalHeight * .487], tipB = [b.naturalWidth * .015, b.naturalHeight * .5], z = (W < 700 ? .78 : 1.1) * zoom; g.save(); g.globalAlpha = alpha; g.translate(W / 2 + shake, cy);
    g.drawImage(a, -gap - tipA[0] * ka * z, -tipA[1] * ka * z, a.naturalWidth * ka * z, a.naturalHeight * ka * z); g.drawImage(b, gap - tipB[0] * kb * z, -tipB[1] * kb * z, b.naturalWidth * kb * z, b.naturalHeight * kb * z); g.restore();
    if (k > .93 && alpha === 1) { const p = (k - .93) / .07, r = g.createRadialGradient(W / 2, cy, 0, W / 2, cy, U * .3 * p + 1); r.addColorStop(0, '#fff'); r.addColorStop(.12, '#ffd7c0cc'); r.addColorStop(1, '#ff304000'); g.fillStyle = r; g.fillRect(0, 0, W, H); }
  }

  // ---- the "aaaaaa": thoughts slam onto the screen and stay there, faster than anyone can read them ----
  const pile = document.createElement('canvas'), pg = pile.getContext('2d'), HALF = .2543; let piled = '', stamps = [], stuck = 0; // HALF: half a beat
  const strips = new Map(); // small lines are drawn once and reused: writing text at a new size every frame is slow on phones
  function strip(o) { const k = o.text + o.back; let c = strips.get(k); if (!c) { c = document.createElement('canvas'); const q = c.getContext('2d'); c.height = 124; c.width = Math.ceil(o.w / o.z * 100 + 30); q.fillStyle = o.back; q.fillRect(0, 0, c.width, 124); q.font = '100px Anton'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = o.ink; q.fillText(o.text, c.width / 2, 62); strips.set(k, c); } return c; }
  function stamp(q, o, grow) { q.save(); q.translate(o.x, o.y); q.rotate(o.r); q.scale(grow, grow); if (!o.big) { const c = strip(o), z = o.z / 100; q.drawImage(c, -c.width * z / 2, -62 * z, c.width * z, 124 * z); q.restore(); return; } q.font = `${o.z}px Anton`; q.fillStyle = o.back; q.fillRect(-o.w / 2 - o.z * .15, -o.z * .62, o.w + o.z * .3, o.z * 1.24); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = o.ink; q.fillText(o.text, 0, 0); q.restore(); }
  function scream(t, from, to, skip, rate = 34) {
    const d = cv.width / W, key = `${from}x${W}x${H}`; if (piled !== key) {
      piled = key; stuck = 0; stamps = []; seed = 99 + skip; pile.width = cv.width; pile.height = cv.height; pg.setTransform(d, 0, 0, d, 0, 0); pg.fillStyle = BLACK; pg.fillRect(0, 0, W, H);
      for (let i = 0, half = -1; i / rate < to - from; i++) { const at = i / rate, h = Math.floor(at / HALF), big = h !== half; half = h; const text = AAAA[(big ? h * 11 + 3 + skip : i * 7 + skip) % AAAA.length].toUpperCase(); pg.font = '100px Anton'; const m = pg.measureText(text).width / 100, z = big ? Math.min(W * .98 / m, H * .3) : Math.min(U * (.06 + rnd() * .12), W * .9 / m), c = big ? h % 3 : i % 3; stamps.push({ t: from + at, text, z, w: m * z, big, x: big ? W / 2 : W * (.06 + rnd() * .88), y: H * (big ? .1 + (h * .382 % 1) * .8 : .03 + rnd() * .94), r: (rnd() - .5) * (big ? .16 : .55), back: [BLACK, '#a30c1d', BONE][c], ink: ['#ff3a4c', BONE, BLACK][c] }); }
    }
    const land = o => o.big ? .1 : .07; while (stuck < stamps.length && stamps[stuck].t + .1 <= t) stamp(pg, stamps[stuck++], 1); // landed ones are kept, so only the newest few are redrawn
    const hit = Math.exp(-((t - from) % HALF) * 16), j = calm ? 0 : U * .022 * hit, k = calm ? 1 : 1 + hit * .035; g.save(); g.translate(W / 2 + Math.sin(t * 71) * j, H / 2 + Math.cos(t * 83) * j); g.scale(k, k); g.translate(-W / 2, -H / 2); g.drawImage(pile, 0, 0, W, H);
    for (let i = stuck; i < stamps.length && stamps[i].t <= t; i++) { const o = stamps[i], a = Math.min(1, (t - o.t) / land(o)); stamp(g, o, calm ? 1 : 1 + (1 - a) ** 2 * (o.big ? 1.5 : 2.4)); } g.restore();
  }
  // ---- what he made, thrown past one per beat ----
  function works(n, since) { for (let j = 3; j >= 0; j--) { const i = n - j; if (i < 1) continue; const img = made[(i - 1) % made.length], age = j + Math.min(1, since / .508), k = calm ? 1 : 1 - Math.exp(-age * 7), h = H * .5, w = h * img.naturalWidth / img.naturalHeight, side = i % 2 ? 1 : -1; g.save(); g.translate(W / 2 + side * (1 - k) * W + side * Math.min(W * .17, 190) + (i % 3 - 1) * W * .05, H * .66); g.rotate(side * (.1 + (i % 3) * .05)); g.shadowColor = '#000'; g.shadowBlur = 30; g.globalAlpha = j === 3 ? 1 - Math.min(1, since / .508) : 1; g.drawImage(img, -w / 2, -h / 2, w, h); if (j) { g.globalAlpha *= .3 * j; g.fillStyle = BLACK; g.fillRect(-w / 2, -h / 2, w, h); } g.restore(); } }
  // ---- the lonely years: everyone else drifts by in pairs ----
  function alone(p) {
    const s = U * .012; g.fillStyle = '#6d6468'; for (let i = 0; i < 9; i++) { const x = ((i * .37 + p * (.25 + i % 3 * .12)) % 1.3 - .15) * W, y = H * (.06 + (i * .618 % 1) * .28) * (i % 2 ? 1 : 1.02), q = s * .62; g.globalAlpha = .55; for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * q * 1.35, y + Math.sin(p * 30 + i) * q * .4, q, 0, 7); g.fill(); } }
    g.globalAlpha = 1; const y = H * .24, near = Math.max(0, Math.min(1, (p - .74) / .2)); g.fillStyle = BONE; g.beginPath(); g.arc(W / 2 - s * 2.2 * near, y, s * 1.25, 0, 7); g.fill(); if (near > 0) { g.fillStyle = '#ff2b40'; g.globalAlpha = near; g.beginPath(); g.arc(W / 2 + s * (2.6 + (1 - near) * 22), y, s * 1.25, 0, 7); g.fill(); g.globalAlpha = 1; }
  }

  // ---- everything, by the clock ----
  let ac = null, src = null, t0 = 0, song = null, running = false, vol = null, hum = 0; const beats = [...HITS, ...BEATS], count = (a, b) => { let n = 0; for (const t of beats) if (t >= a && t < b) n++; return n; };
  const near = t => t - .004; // parts begin exactly on a beat; this only absorbs rounding
  function beatWords(list, a, b, t, look) { // one word per beat, then the next line
    const all = list.map(l => l.split(' ').length), total = all.reduce((x, y) => x + y), n = count(near(a), near(b)); let k = Math.min(total, Math.max(1, Math.ceil(count(near(a), t + .001) * Math.max(1, total / n)))), i = 0; while (k > all[i]) k -= all[i++]; say(list[i], { ...look(i), upto: k }); return i;
  }
  function frame() {
    if (!running) return; requestAnimationFrame(frame); const t = Math.max(0, ac.currentTime - t0 - (ac.outputLatency || ac.baseLatency || 0)); /* what the ears hear now, also on Bluetooth */ let prev = -9; for (const b of beats) { if (b > t) break; prev = b; } const since = t - prev, pulse = Math.exp(-since * 9), jolt = calm ? 0 : pulse * Math.sin(t * 90) * U * .012;
    if (!song) while (hum < beats.length && beats[hum] < t + .1) thump(t0 + beats[hum], beats[hum++]);
    if (t >= AT.end) return finish(); const bg = BLACK; let x = 0, y = 0; if (!calm) { x = jolt; y = pulse * Math.cos(t * 77) * U * .009; }
    if (t < near(AT.arrows)) { const n = count(0, t + .001), i = Math.min(FIRST.length - 1, Math.max(0, Math.floor((n - 1) / count(0, AT.arrows - .1) * FIRST.length))), light = !calm && i % 4 === 3; paint(i === 5 || i === 7 ? RED : light ? BONE : BLACK); hands(.995 - t * .004, H * .5, calm ? 0 : Math.sin(t * 9) * U * .004, 2.5, light ? .22 : .3); say(n ? FIRST[i] : '', { cls: light ? 'dark' : '', melt: i === 0, h: .8 }); return; }
    if (t < near(AT.reach)) { const p = (t - AT.arrows) / (AT.reach - AT.arrows), cy = H * .4, s = U * (.36 + .05 * p); paint(bg); say(''); hands(-.05 - p * .25, cy + U * .1, x, .9, .55); g.save(); g.translate(x, y); drawHeart(t, pulse, W / 2, cy, s); g.restore(); riders(t, W / 2, cy, s); return; }
    if (t < AT.wail) { const p = (t - AT.reach) / (AT.wail - AT.reach), e = p * p * (3 - 2 * p), k = 1 - e; paint(bg); g.save(); g.globalAlpha = Math.max(0, 1 - e * 1.5); g.translate(x * k, 0); drawHeart(t, pulse, W / 2, H * (.4 + .22 * e), U * (.41 * k + .02)); g.restore(); if (p < .5) riders(t, W / 2, H * .4, U * .41, 1 - p * 2); hands(-.3 + 1.285 * e, H * .62, (x + (calm ? 0 : Math.sin(t * 40) * U * .004 * e)) * .6, .9 + .45 * e); beatWords(REACH, AT.reach, AT.wail, t, () => ({ cls: 'high', h: .28, w: .88 })); return; }
    if (t < AT.made) { paint(bg); if (t >= AT.breath && t < AT.again) { say('WHY', { h: .3, w: .8, melt: true }); return; } say(''); t < AT.breath ? scream(t, AT.wail, AT.breath, 0, 55) : scream(t, AT.again, AT.made, 17, 70); if (t - AT.wail < .5) { const p = (t - AT.wail) / .5; hands(.985 - p * 4, H * .62, 0, 1.35, 1); } return; }
    if (t < near(AT.loud)) { const n = count(near(AT.made), t + .001); paint(bg); works(n, since); beatWords(BEHIND, AT.made, AT.loud, t, () => ({ cls: 'high', h: .28, w: .88 })); return; }
    if (t < AT.quiet) { const shout = (red, i) => { paint(red ? RED : bg); if (!red) { g.save(); g.globalAlpha = .5; g.translate(x, y); drawHeart(t, pulse, W / 2, H * .5, U * .42); g.restore(); } }; const i = beatWords(LOUD, AT.loud, AT.quiet, t, () => ({ h: .74 })); shout(i % 2 === 1); return; }
    if (t < near(AT.back)) { const p = (t - AT.quiet) / (AT.back - AT.quiet); paint(bg); say(''); alone(p); write(QUIET.slice(0, Math.min(QUIET.length, 1 + Math.floor(p * QUIET.length)))); return; }
    if (t < AT.last) write([]); if (t < AT.scream2) { const i = beatWords(RETURN, AT.back, AT.scream2, t, () => ({ h: .74 })), red = i % 2 === 1; paint(red ? RED : bg); if (!red) { g.save(); g.globalAlpha = .5; g.translate(x, y); drawHeart(t, pulse, W / 2, H * .5, U * .42); g.restore(); } return; }
    if (t < AT.here) { say(''); return scream(t, AT.scream2, AT.here, 13); }
    if (t < AT.scream3) { paint(bg); beatWords(HERE, AT.here, AT.scream3, t, () => ({ h: .74 })); return; }
    if (t < AT.last) { say(''); return scream(t, AT.scream3, AT.last, 27); }
    say(''); finale(t);
  }
  function paint(c) { g.fillStyle = c; g.fillRect(0, 0, W, H); }
  function thump(when, b) { const o = ac.createOscillator(), v = ac.createGain(), soft = 1, at = Math.max(when, ac.currentTime); o.frequency.setValueAtTime(120, at); o.frequency.exponentialRampToValueAtTime(42, at + .16); v.gain.setValueAtTime(.55 * soft, at); v.gain.exponentialRampToValueAtTime(.001, at + .3); o.connect(v).connect(ac.destination); o.start(at); o.stop(at + .32); }

  async function play() {
    ac ||= new AudioContext(); await ac.resume(); await Promise.allSettled([...[...pics, ...made].map(p => p.decode()), document.fonts.load('40px Anton'), document.fonts.load('40px Melt'), document.fonts.load('40px Pen')]);
    if (song) { vol = ac.createGain(); src = ac.createBufferSource(); src.buffer = song; src.connect(vol).connect(ac.destination); }
    hits = plan(); shelf = []; piled = ''; for (const text of AAAA) for (const [back, ink] of [[BLACK, '#ff3a4c'], ['#a30c1d', BONE], [BONE, BLACK]]) { g.font = '100px Anton'; const t = text.toUpperCase(); strip({ text: t, back, ink, z: 100, w: g.measureText(t).width }); } hum = 0; shown = wrote = '-'; pen.textContent = ''; wrote = ''; t0 = ac.currentTime + .15;
    if (song) { const v = vol.gain; v.setValueAtTime(1, t0 + AT.last + 9.5); v.linearRampToValueAtTime(0, t0 + AT.end); src.start(t0); }
    $('#start').hidden = true; $('#pause').hidden = false; $('#pause').textContent = 'Pause'; running = true; requestAnimationFrame(frame);
  }
  function finish() { pen.style.opacity = 1; running = false; try { src?.stop(); } catch { /* already ended */ } $('#pause').hidden = true; $('#start').hidden = false; $('#play').textContent = 'Again'; pen.textContent = ''; say(''); $('#play').focus(); }
  $('#pause').onclick = async () => { if (ac.state === 'running') { await ac.suspend(); $('#pause').textContent = 'Go on'; } else { await ac.resume(); $('#pause').textContent = 'Pause'; } };
  $('#play').onclick = () => play();

  // ---- finding the sound: song.mp3 next to this page, then the file picked before, then beats.mp3 ----
  const info = t => $('#info').textContent = t; async function take(bytes) { ac ||= new AudioContext(); song = await ac.decodeAudioData(bytes); $('#pick').hidden = true; info(Math.abs(song.duration - 186.85) < .5 ? 'Song ready.' : 'Song ready, but this is a different version, so the timing may be off.'); }
  // the chosen file is remembered on this device only, so it has to be picked just once
  const shelfDB = (mode, work) => new Promise((ok, no) => { const o = indexedDB.open('silent-cry', 1); o.onupgradeneeded = () => o.result.createObjectStore('song'); o.onerror = () => no(o.error); o.onsuccess = () => { const q = work(o.result.transaction('song', mode).objectStore('song')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }; });
  $('#pick input').onchange = async e => { const f = e.target.files[0]; if (!f) return; info('Reading the song…'); try { await take(await f.arrayBuffer()); } catch { return info('That file didn’t open. Try an mp3 or m4a.'); } try { await shelfDB('readwrite', d => d.put(f, 'file')); } catch { /* private window: it just asks again next time */ } };
  (async () => { try { const r = await fetch('song.mp3'); if (r.ok) { info('Reading the song…'); return await take(await r.arrayBuffer()); } } catch { /* not next to the page */ } try { const f = await shelfDB('readonly', d => d.get('file')); if (f) { info('Reading the song…'); return await take(await f.arrayBuffer()); } } catch { /* nothing remembered */ } try { const r = await fetch('beats.mp3'); if (r.ok) { await take(await r.arrayBuffer()); if (Math.abs(song.duration - 186.85) >= .5) { $('#pick').hidden = false; info('Playing with the beats track. To use the song, choose your own copy. It stays on this device.'); } return; } } catch { /* opened as a file: the browser blocks it */ } info('Choose the Zeher mp3 once. It stays on this device. Without it you’ll hear only a heartbeat.'); })();
})();
