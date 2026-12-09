// Museum Archipelago · reflection scene (paper collage)
// Paper-collage animation for the last page of the reflection object.
// No external resources, no text drawn on canvas.

const W = 1280, H = 720; // design space, 16:9

const C = {
  paperWarm: '#fffaf0', paperCream: '#f6f1df',
  mint: '#dcefe9', mint2: '#c6e2db',
  ink: '#234446',
  teal: '#2f7a76', terracotta: '#b85d41', violet: '#70618f',
  ochre: '#c08a1e', olive: '#5f7a36', blue: '#3f78a0',
  kraft: '#f0deb0', wood: '#b98a57', sea: '#a6cfca',
  brownRed: '#96563f', deepTeal: '#306d6a', moss: '#556a33',
  edge: '#fffdf7',
};

// ---------- seeded randomness ----------
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = typeof seed === 'string' ? hash(seed) : seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- shape helpers (return point arrays) ----------
function rectPts(x, y, w, h, r = 0) {
  if (!r) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const pts = [];
  const corners = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]];
  for (const [cx, cy, a0] of corners)
    for (let i = 0; i <= 4; i++) {
      const a = (a0 + i * 22.5) * Math.PI / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  return pts;
}
function ellipsePts(cx, cy, rx, ry, n = 28) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  return pts;
}
function transformPts(pts, { x = 0, y = 0, rot = 0, ox = 0, oy = 0 } = {}) {
  const c = Math.cos(rot), s = Math.sin(rot);
  return pts.map(([px, py]) => {
    const dx = px - ox, dy = py - oy;
    return [ox + dx * c - dy * s + x, oy + dx * s + dy * c + y];
  });
}

// ---------- torn paper ----------
function resample(pts, step) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
    const len = Math.hypot(x1 - x0, y1 - y0);
    const k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) out.push([x0 + (x1 - x0) * j / k, y0 + (y1 - y0) * j / k]);
  }
  return out;
}
function tornPts(pts, offset, jag, seed) {
  const r = rng(seed);
  const s = resample(pts, 2.5);
  const n = s.length;
  // centroid for normal orientation
  let cx = 0, cy = 0;
  for (const p of s) { cx += p[0]; cy += p[1]; }
  cx /= n; cy /= n;
  const normals = s.map((p, i) => {
    const a = s[(i - 1 + n) % n], b = s[(i + 1) % n];
    let nx = b[1] - a[1], ny = -(b[0] - a[0]);
    const l = Math.hypot(nx, ny) || 1;
    return [nx / l, ny / l];
  });
  let dot = 0;
  s.forEach((p, i) => { dot += normals[i][0] * (p[0] - cx) + normals[i][1] * (p[1] - cy); });
  const flip = dot < 0 ? -1 : 1;
  // smooth value noise along perimeter
  const knotEvery = 5;
  const knots = Array.from({ length: Math.ceil(n / knotEvery) + 1 }, () => r());
  return s.map((p, i) => {
    const t = i / knotEvery, k0 = Math.floor(t), f = t - k0;
    const sm = f * f * (3 - 2 * f);
    const v = knots[k0 % knots.length] * (1 - sm) + knots[(k0 + 1) % knots.length] * sm;
    const d = offset * (0.45 + 1.1 * v) + (r() - 0.5) * jag;
    return [p[0] + normals[i][0] * d * flip, p[1] + normals[i][1] * d * flip];
  });
}
function pathFrom(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}
function bbox(pts) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
function crayon(ctx, pts, seed, density = 1, light = 0.22, dark = 0.07) {
  const r = rng(seed + ':tex');
  const b = bbox(pts);
  const area = (b.x1 - b.x0) * (b.y1 - b.y0);
  const count = Math.min(2600, Math.floor(area / 26 * density));
  const ang = -0.62; // "/" diagonal, same across the whole picture
  const ca = Math.cos(ang), sa = Math.sin(ang);
  ctx.save();
  pathFrom(ctx, pts);
  ctx.clip();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const x = b.x0 + r() * (b.x1 - b.x0), y = b.y0 + r() * (b.y1 - b.y0);
    const len = 5 + r() * 14;
    ctx.strokeStyle = r() < 0.6 ? `rgba(255,255,255,${light * (0.5 + r())})` : `rgba(35,40,30,${dark * (0.5 + r())})`;
    ctx.lineWidth = 0.6 + r() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ca * len, y + sa * len);
    ctx.stroke();
  }
  ctx.restore();
}

// One piece of torn paper. Returns the inner outline for detail clipping.
function paper(ctx, pts, color, id, o = {}) {
  const edge = o.edge ?? 3.2;
  const outer = tornPts(pts, edge, edge * 0.35, id + ':o');
  const inner = tornPts(pts, 0.0, 0.9, id + ':i');
  ctx.save();
  if (o.shadow !== false) {
    ctx.shadowColor = 'rgba(35,68,70,0.20)';
    ctx.shadowBlur = o.shadowBlur ?? 7;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = o.shadowY ?? 2.5;
  }
  ctx.fillStyle = C.edge;
  pathFrom(ctx, outer);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = color;
  pathFrom(ctx, inner);
  ctx.fill();
  if (o.tex !== false) crayon(ctx, inner, id, o.density ?? 1, o.light ?? 0.22, o.dark ?? 0.07);
  return inner;
}

// ---------- stitched dashed thread ----------
function thread(ctx, segs) {
  // segs: [[x0,y0],[c1x,c1y],[c2x,c2y],[x1,y1]], ... chained cubic curves
  ctx.save();
  ctx.strokeStyle = 'rgba(35,68,70,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.moveTo(segs[0][0], segs[0][1]);
  for (let i = 1; i + 2 < segs.length; i += 3)
    ctx.bezierCurveTo(segs[i][0], segs[i][1], segs[i + 1][0], segs[i + 1][1], segs[i + 2][0], segs[i + 2][1]);
  ctx.stroke();
  ctx.restore();
}

// ---------- small things ----------
function card(ctx, cx, cy, w, h, rot, color, id) {
  const pts = transformPts(rectPts(cx - w / 2, cy - h / 2, w, h, 2), { rot, ox: cx, oy: cy });
  return paper(ctx, pts, color, id, { edge: 2.4, shadowBlur: 4, shadowY: 1.5, density: 1.6 });
}
function block(ctx, x, y, w, h, color, id, rot = 0) {
  const pts = transformPts(rectPts(x, y, w, h, 1.5), { rot, ox: x + w / 2, oy: y + h / 2 });
  paper(ctx, pts, color, id, { edge: 2, shadowBlur: 3, shadowY: 1.2, density: 1.6 });
}
function face(ctx, cx, cy, r, look = 0) {
  const ex = r * 0.33, ey = r * 0.02;
  ctx.fillStyle = C.ink;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + sx * ex + look * r * 0.18, cy + ey, r * 0.085, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(214,120,110,0.38)';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + sx * r * 0.5 + look * r * 0.15, cy + r * 0.28, r * 0.16, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = Math.max(1.2, r * 0.07);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx + look * r * 0.18, cy + r * 0.22, r * 0.2, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
}

// Standing adult paper puppet. facing: -1 left, 1 right, 0 front.
function adult(ctx, x, feet, o) {
  const id = o.id;
  const f = o.facing ?? 0;
  // legs
  paper(ctx, rectPts(x - 15, feet - 52, 12, 52, 3), o.legs, id + 'legL', { edge: 2.2 });
  paper(ctx, rectPts(x + 3, feet - 52, 12, 52, 3), o.legs, id + 'legR', { edge: 2.2 });
  // shoes
  paper(ctx, rectPts(x - 17 + f * 3, feet - 8, 16, 9, 4), C.ink, id + 'shL', { edge: 1.8, tex: false });
  paper(ctx, rectPts(x + 1 + f * 3, feet - 8, 16, 9, 4), C.ink, id + 'shR', { edge: 1.8, tex: false });
  // back arm (behind body)
  if (o.backArm !== false) {
    const arm = transformPts(rectPts(x - 5, feet - 104, 11, 46, 5), { rot: -f * 0.15, ox: x, oy: feet - 100 });
    paper(ctx, arm, o.top, id + 'armB', { edge: 2 });
  }
  // body
  paper(ctx, rectPts(x - 21, feet - 107, 42, 62, 7), o.top, id + 'body', { edge: 2.8 });
  const hx = x + f * 2, hy = feet - 130;
  if (o.hair === 'short') paper(ctx, rectPts(hx - 24, hy - 25, 48, 26, 14), o.hairColor, id + 'hairB', { edge: 2.4 });
  if (o.hair === 'shoulder') paper(ctx, rectPts(hx - 26, hy - 26, 52, 54, 16), o.hairColor, id + 'hairB', { edge: 2.4 });
  // head
  paper(ctx, ellipsePts(hx, hy, 21, 22), C.kraft, id + 'head', { edge: 2.6, light: 0.18 });
  if (o.hair === 'short') {
    const cap = [[hx - 22, hy - 3], [hx - 21, hy - 15], [hx - 10, hy - 23], [hx + 8, hy - 24], [hx + 20, hy - 15], [hx + 22, hy - 3], [hx + 17, hy - 10], [hx + 6, hy - 16], [hx - 6, hy - 16], [hx - 17, hy - 10]];
    paper(ctx, cap, o.hairColor, id + 'hairF', { edge: 0, shadow: false });
  }
  if (o.hair === 'shoulder') {
    // side part, no fringe
    const cap = [[hx - 23, hy + 6], [hx - 22, hy - 14], [hx - 12, hy - 23], [hx + 6, hy - 25], [hx + 19, hy - 17], [hx + 23, hy - 4], [hx + 22, hy + 6], [hx + 17, hy - 6], [hx + 10, hy - 14], [hx - 4, hy - 17], [hx - 15, hy - 12], [hx - 19, hy - 2]];
    paper(ctx, cap, o.hairColor, id + 'hairF', { edge: 0, shadow: false });
  }
  if (o.hair === 'buzz') {
    const cap = [[hx - 21, hy - 7], [hx - 17, hy - 17], [hx - 4, hy - 23], [hx + 10, hy - 22], [hx + 20, hy - 13], [hx + 21, hy - 7], [hx + 12, hy - 16], [hx - 2, hy - 18], [hx - 14, hy - 14]];
    paper(ctx, cap, o.hairColor, id + 'hairF', { edge: 0, shadow: false });
  }
  face(ctx, hx, hy + 2, 21, f);
  return { hand: [x + f * 26, feet - 78], chest: [x, feet - 90] };
}

// front arm drawn after held cards so the hand sits over them
function frontArm(ctx, x, feet, f, color, id, rot) {
  const arm = transformPts(rectPts(x - 5, feet - 104, 11, 44, 5), { rot, ox: x, oy: feet - 100 });
  paper(ctx, arm, color, id + 'armF', { edge: 2 });
  const end = transformPts([[x, feet - 62]], { rot, ox: x, oy: feet - 100 })[0];
  paper(ctx, ellipsePts(end[0], end[1], 6, 6, 14), C.kraft, id + 'hand', { edge: 1.6 });
}

function scribble(ctx, x, y, w, h, rot, id, kind) {
  const pts = transformPts(rectPts(x, y, w, h), { rot, ox: x + w / 2, oy: y + h / 2 });
  paper(ctx, pts, C.paperWarm, id, { edge: 2, shadowBlur: 4, shadowY: 1.5, light: 0.1 });
  const r = rng(id + ':s');
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'lines') {
    for (const [col, yy] of [[C.terracotta, -10], [C.blue, 0], [C.olive, 10]]) {
      ctx.strokeStyle = col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(-w / 2 + 8, yy);
      for (let i = 1; i <= 6; i++) ctx.lineTo(-w / 2 + 8 + i * (w - 16) / 6, yy + (r() - 0.5) * 9);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = C.ochre; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(-4, -2, 12, 11, 0, 0.3, Math.PI * 2.15); ctx.stroke();
    ctx.strokeStyle = C.teal; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 6, h / 2 - 8);
    ctx.quadraticCurveTo(0, h / 2 - 16, w / 2 - 6, h / 2 - 7); ctx.stroke();
  }
  // tape
  ctx.fillStyle = 'rgba(255,250,240,0.85)';
  ctx.fillRect(-7, -h / 2 - 4, 14, 7);
  ctx.restore();
}

// =====================================================================
// SCENE
// World coordinates are the 1280×720 design space; everything except the
// backdrop is drawn with a -46px vertical offset (WORLD_DY).
// =====================================================================
const WORLD_DY = -46;
const PEOPLE = 1.28;   // adult puppet scale
const KID = 1.2;       // child puppet scale
const FPS = 12;        // stop-motion stepping

// ---------- timing helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
// paper landing: a little overshoot, then settle
const land = (u) => { const c = 1.9; const v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
const lerpPt = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];

// keyframe track: [[t, x, y], ...] → [x, y]
function track(keys, t) {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, x0, y0] = keys[i - 1], [t1, x1, y1] = keys[i];
      const u = land(ease(seg(t, t0, t1))) ;
      return [lerp(x0, x1, u), lerp(y0, y1, u)];
    }
  }
  const k = keys[keys.length - 1];
  return [k[1], k[2]];
}
// scalar track [[t, v], ...]
function strack(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, ease(seg(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}

// ---------- bezier paths for the stitched threads ----------
function sampleBez(b, n = 64) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    pts.push([
      v * v * v * b[0][0] + 3 * v * v * u * b[1][0] + 3 * v * u * u * b[2][0] + u * u * u * b[3][0],
      v * v * v * b[0][1] + 3 * v * v * u * b[1][1] + 3 * v * u * u * b[2][1] + u * u * u * b[3][1],
    ]);
  }
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, len, total: len[len.length - 1] };
}
function pointAt(s, u) {
  const target = s.total * clamp(u);
  for (let i = 1; i < s.len.length; i++) {
    if (s.len[i] >= target) {
      const f = (target - s.len[i - 1]) / ((s.len[i] - s.len[i - 1]) || 1);
      return lerpPt(s.pts[i - 1], s.pts[i], f);
    }
  }
  return s.pts[s.pts.length - 1];
}
const THREAD1 = [
  [[262, 346], [290, 400], [360, 480], [405, 526]],   // wall → boat
  [[405, 526], [430, 566], [470, 566], [490, 540]],   // across the sea
  [[490, 540], [550, 506], [650, 496], [700, 520]],   // shore → door
  [[700, 520], [860, 420], [1010, 400], [1102, 452]], // into the room → A
].map((b) => sampleBez(b));
const THREAD2 = [
  [[492, 566], [506, 748], [250, 752], [52, 694]],    // low route back across the sea
  [[52, 694], [34, 650], [38, 560], [58, 500]],       // up the far left to the new card
].map((b) => sampleBez(b));

function drawThread(ctx, segs, fracs) {
  ctx.save();
  ctx.strokeStyle = 'rgba(35,68,70,0.85)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.setLineDash([9, 8]);
  let offset = 0;
  segs.forEach((s, i) => {
    const f = fracs[i];
    if (f > 0) {
      const target = s.total * f;
      ctx.lineDashOffset = -offset;
      ctx.beginPath();
      ctx.moveTo(s.pts[0][0], s.pts[0][1]);
      for (let j = 1; j < s.pts.length && s.len[j - 1] < target; j++) {
        const p = s.len[j] <= target ? s.pts[j] : pointAt(s, f);
        ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }
    offset += s.total;
  });
  ctx.restore();
}

// ---------- sprite cache ----------
function makeSprite(k, b, drawFn) {
  const m = 12;
  const w = b[2] - b[0] + 2 * m, h = b[3] - b[1] + 2 * m;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w * k));
  c.height = Math.max(1, Math.ceil(h * k));
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, -(b[0] - m) * k, -(b[1] - m) * k);
  drawFn(g);
  return { c, x0: b[0] - m, y0: b[1] - m, w, h };
}
function blit(ctx, s, x, y, rot = 0, sc = 1) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (sc !== 1) ctx.scale(sc, sc);
  ctx.drawImage(s.c, s.x0, s.y0, s.w, s.h);
  ctx.restore();
}
function makeLayer(k, drawFn, world = true) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(W * k);
  c.height = Math.ceil((H + 40) * k);
  const g = c.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, world ? WORLD_DY * k : 0);
  drawFn(g);
  return c;
}

// ---------- static layers ----------
function drawClouds(ctx) {
  for (const [cx, cy, s, id] of [[200, 110, 1, 'cl1'], [560, 70, 0.7, 'cl2']]) {
    paper(ctx, rectPts(cx - 80 * s, cy - 18 * s, 160 * s, 40 * s, 20 * s), C.paperWarm, id + 'a', { edge: 3, shadowBlur: 5 });
    paper(ctx, rectPts(cx - 40 * s, cy - 38 * s, 80 * s, 36 * s, 18 * s), C.paperWarm, id + 'b', { edge: 0, shadow: false });
  }
}
function drawSea(ctx) {
  const pts = [[-20, 530]];
  for (let x = 0; x <= 660; x += 40) pts.push([x, 522 + Math.sin(x / 50) * 4]);
  pts.push([680, 820], [-20, 820]);
  paper(ctx, pts, C.sea, 'sea', { edge: 3.5, light: 0.28 });
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const [x, y] of [[60, 640], [170, 700], [250, 600], [430, 610], [520, 680], [110, 592]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 6, x + 20, y);
    ctx.quadraticCurveTo(x + 30, y + 6, x + 40, y);
    ctx.stroke();
  }
  ctx.restore();
}
function drawShore(ctx) {
  const pts = [[516, 820], [530, 640], [548, 600], [600, 580], [700, 570], [1300, 566], [1300, 820]];
  paper(ctx, pts, C.kraft, 'shore', { edge: 3.5 });
  ctx.save();
  ctx.strokeStyle = 'rgba(85,106,51,0.55)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (const [x, y] of [[640, 650], [680, 704], [780, 660], [900, 690], [1060, 650], [1180, 700], [600, 700]]) {
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 4, y);
      ctx.lineTo(x + i * 4 + (i - 1.5) * 1.5, y - 9 - (i % 2) * 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawIslandAndMuseum(ctx) {
  paper(ctx, [[24, 540], [60, 512], [380, 506], [426, 532], [392, 568], [56, 572]], C.wood, 'isl-rock', { edge: 3.5 });
  paper(ctx, [[30, 520], [70, 494], [372, 490], [420, 516], [380, 530], [60, 534]], C.paperCream, 'isl-sand', { edge: 3 });
  paper(ctx, ellipsePts(62, 508, 26, 10), C.olive, 'isl-g1', { edge: 2.2 });
  paper(ctx, ellipsePts(388, 506, 20, 8), C.olive, 'isl-g2', { edge: 2.2 });
  paper(ctx, rectPts(78, 478, 274, 22, 2), C.paperWarm, 'mu-step', { edge: 2.8 });
  paper(ctx, rectPts(100, 330, 230, 150, 2), C.kraft, 'mu-wall', { edge: 3 });
  for (const [cx, i] of [[118, 1], [144, 2], [286, 3], [312, 4]]) {
    paper(ctx, rectPts(cx - 8, 334, 16, 144, 2), C.paperWarm, 'mu-col' + i, { edge: 2.2, shadowBlur: 4 });
  }
  paper(ctx, rectPts(90, 312, 250, 22, 2), C.paperWarm, 'mu-ent', { edge: 2.8 });
  paper(ctx, [[86, 314], [215, 246], [344, 314]], C.deepTeal, 'mu-ped', { edge: 3 });
  paper(ctx, [[150, 304], [215, 270], [280, 304]], C.mint2, 'mu-ped2', { edge: 0, shadow: false });
  // tape for the card that will leave (stays behind on the wall)
  const t = transformPts(rectPts(254, 338, 16, 8), { rot: 0.1, ox: 262, oy: 342 });
  ctx.fillStyle = 'rgba(255,250,240,0.9)';
  pathFrom(ctx, t); ctx.fill();
  ctx.strokeStyle = 'rgba(35,68,70,0.2)'; ctx.lineWidth = 0.8; ctx.stroke();
  // four cards that stay, unevenly pinned
  for (const [x, y, r, id] of [[178, 368, -0.12, 'mc1'], [222, 360, 0.08, 'mc2'], [184, 430, 0.06, 'mc3'], [238, 436, -0.09, 'mc4']]) {
    card(ctx, x, y, 36, 48, r, C.terracotta, id);
    const tp = transformPts(rectPts(x - 8, y - 28, 16, 8), { rot: r * 0.6, ox: x, oy: y - 24 });
    ctx.fillStyle = 'rgba(255,250,240,0.78)';
    pathFrom(ctx, tp); ctx.fill();
  }
}
function drawRoom(ctx) {
  const L = 700, R = 1258, top = 320, floor = 590;
  paper(ctx, rectPts(L, top, R - L, floor - top), C.paperWarm, 'rm-back', { edge: 3.2, light: 0.15 });
  paper(ctx, rectPts(1080, 356, 90, 64, 3), C.wood, 'rm-win', { edge: 2.4 });
  paper(ctx, rectPts(1088, 364, 74, 48, 2), C.sea, 'rm-win2', { edge: 0, shadow: false, light: 0.3 });
  paper(ctx, rectPts(L + 4, floor - 20, R - L - 8, 20), C.mint2, 'rm-base', { edge: 0, shadow: false });
  scribble(ctx, 846, 338, 58, 46, -0.05, 'drw1', 'lines');
  scribble(ctx, 960, 348, 52, 44, 0.06, 'drw2', 'circle');
  paper(ctx, [[676, 324], [979, 222], [1282, 324]], C.brownRed, 'rm-roof', { edge: 3.4 });
  paper(ctx, [[770, 314], [979, 244], [1188, 314]], C.terracotta, 'rm-roof2', { edge: 0, shadow: false });
  paper(ctx, rectPts(L - 6, top - 6, R - L + 12, 14), C.wood, 'rm-beam', { edge: 2.4 });
  paper(ctx, rectPts(R - 8, top, 16, floor - top), C.wood, 'rm-wallR', { edge: 2.4 });
  paper(ctx, rectPts(L - 8, top, 16, 98), C.wood, 'rm-wallL', { edge: 2.4 });
  paper(ctx, rectPts(L - 10, floor - 4, R - L + 20, 16), C.wood, 'rm-floor', { edge: 2.6 });
  paper(ctx, rectPts(L - 9, 414, 15, 182, 2), C.wood, 'rm-jamb', { edge: 2.2 });
  paper(ctx, [[L - 6, 420], [L - 40, 432], [L - 40, 598], [L - 6, 592]], C.olive, 'rm-door', { edge: 2.4 });
  ctx.fillStyle = C.paperWarm;
  ctx.beginPath(); ctx.arc(L - 32, 512, 3, 0, Math.PI * 2); ctx.fill();
}
function drawRug(ctx) {
  paper(ctx, rectPts(830, 582, 360, 14, 3), C.sea, 'rug', { edge: 2.2, light: 0.3 });
  ctx.save();
  ctx.strokeStyle = 'rgba(255,250,240,0.8)'; ctx.lineWidth = 2;
  for (let x = 846; x < 1180; x += 24) { ctx.beginPath(); ctx.moveTo(x, 585); ctx.lineTo(x, 593); ctx.stroke(); }
  ctx.restore();
}

// ---------- puppet sprites (drawn at the origin) ----------
const ADULTS = {
  A: { hair: 'short', hairColor: '#5a4235', top: C.moss, legs: C.ink },          // man
  B: { hair: 'shoulder', hairColor: C.wood, top: C.brownRed, legs: C.deepTeal }, // woman
};
function adultBodySprite(k, who, f) {
  return makeSprite(k, [-40 * PEOPLE, -160 * PEOPLE, 40 * PEOPLE, 4], (g) => {
    g.scale(PEOPLE, PEOPLE);
    adult(g, 0, 0, { id: who, facing: f, ...ADULTS[who] });
  });
}
function adultArmSprite(k, who) {
  // pivot at the shoulder, arm hangs down (+y)
  return makeSprite(k, [-10 * PEOPLE, -8 * PEOPLE, 10 * PEOPLE, 50 * PEOPLE], (g) => {
    g.scale(PEOPLE, PEOPLE);
    paper(g, rectPts(-5.5, -4, 11, 44, 5), ADULTS[who].top, who + 'armF', { edge: 2 });
    paper(g, ellipsePts(0, 38, 6, 6, 14), C.kraft, who + 'hand', { edge: 1.6 });
  });
}
function childBodySprite(k, f) {
  return makeSprite(k, [-50 * KID, -100 * KID, 50 * KID, 4], (g) => {
    g.scale(KID, KID);
    // kneeling: shins behind, body upright
    paper(g, rectPts(f > 0 ? -38 : -2, -14, 40, 13, 6), C.ink, 'ch-legs' + f, { edge: 2 });
    paper(g, rectPts(f > 0 ? -46 : 34, -15, 12, 14, 5), C.ink, 'ch-shoe' + f, { edge: 1.6, tex: false });
    paper(g, transformPts(rectPts(-3, -56, 10, 32, 5), { rot: -0.35 * f, ox: 2, oy: -54 }), C.blue, 'ch-armB' + f, { edge: 1.8 });
    paper(g, [[-14, -62], [14, -62], [18, -10], [-18, -10]], C.blue, 'ch-body', { edge: 2.4 });
    const hx = f * 1, hy = -80;
    paper(g, ellipsePts(hx, hy, 18, 18), C.kraft, 'ch-head', { edge: 2.4, light: 0.18 });
    const hair = [[-18, -2], [-17, -12], [-6, -19], [8, -19], [18, -9], [18, 0], [10, -8], [2, -5], [-6, -9], [-12, -4]]
      .map(([x, y]) => [hx + x * (f || 1), hy + y]);
    paper(g, hair, C.wood, 'ch-hair' + f, { edge: 0, shadow: false });
    face(g, hx, hy + 2, 18, f);
  });
}
function childArmSprite(k) {
  return makeSprite(k, [-8 * KID, -6 * KID, 8 * KID, 44 * KID], (g) => {
    g.scale(KID, KID);
    paper(g, rectPts(-5, -3, 10, 38, 5), C.blue, 'ch-armF', { edge: 1.8 });
    paper(g, ellipsePts(0, 34, 5, 5, 12), C.kraft, 'ch-hand', { edge: 1.4 });
  });
}
function cardSprite(k, w, h, color, id) {
  return makeSprite(k, [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 4], (g) => card(g, 0, 0, w, h, 0, color, id));
}
function blockSprite(k, w, h, color, id) {
  return makeSprite(k, [-w / 2 - 4, -h / 2 - 4, w / 2 + 4, h / 2 + 4], (g) => block(g, -w / 2, -h / 2, w, h, color, id));
}
function boatSprite(k) {
  return makeSprite(k, [-46, -20, 46, 18], (g) => {
    paper(g, [[-39, -10], [39, -10], [27, 12], [-25, 12]], C.wood, 'boat', { edge: 2.6 });
    paper(g, rectPts(-33, -13, 66, 6, 2), C.paperWarm, 'boat-rim', { edge: 0, shadow: false });
  });
}
function shelfSprite(k) {
  // origin at the shelf's bottom-left; 103×94
  return makeSprite(k, [-4, -98, 108, 4], (g) => {
    paper(g, rectPts(0, -94, 103, 94, 2), C.wood, 'shelf', { edge: 2.6 });
    paper(g, rectPts(9, -84, 85, 34, 1), C.kraft, 'shelf-in1', { edge: 0, shadow: false });
    paper(g, rectPts(9, -43, 85, 34, 1), C.kraft, 'shelf-in2', { edge: 0, shadow: false });
    block(g, 18, -76, 30, 20, C.olive, 'sbox');
    block(g, 60, -34, 26, 24, C.ochre, 'sbox2');
  });
}

// ---------- the score ----------
// Every time below is in seconds. Change them here; CUES follows.
const HOLD = 0.8; // pause after each of the four middle actions
const T = {
  lift: 2.0, fly: 2.6, sail: 3.3, dock: 4.6,               // 1 · card leaves the wall and crosses
  reach: 4.6, take: 5.4, stacked: 6.0,                     // 2 · A puts it with his own cards
  walk: 6.0 + HOLD, inside: 8.4,                           // A walks in (adults start moving)
  arrange: 8.4, arranged: 10.0,                            // 3 · A lines the blocks up
  crawl: 10.0 + HOLD, atShelf: 11.4, picked: 11.8, back: 12.5, placed: 13.1,   // 4 · child
  turn: 13.1 + HOLD, still: 13.9 + 1.4,                    // 5 · A turns, stays still 1.4 s
  pull: 15.3, pulled: 15.9, shown: 16.9, settled: 17.3,    //     lifts one of his own cards, holds, puts it on top
  bIn: 17.6, bInDone: 19.1,
  shelf: 19.3, shelfDone: 20.9,                     // A and B move the shelf beside the child
  bOut: 21.1, bOutDone: 22.9, newCard: 22.9,
  onBoat: 23.4, sailBack: 24.1, ashore: 26.2, leaned: 27.0, // 6 · B sends a new card back
  end: 27.6,
};
const END = T.end;
export const CUES = {
  // one caption at a time; start = action begins, end = action done plus pause, before the next action
  lines: [
    { start: T.lift, end: T.dock },
    { start: T.reach, end: T.walk },
    { start: T.walk, end: T.crawl },
    { start: T.crawl, end: T.turn },
    { start: T.turn, end: T.settled + HOLD },
    { start: T.onBoat, end: T.leaned },
  ],
  adultsMove: T.walk, // the first adult leaves the shore
  end: T.end,
  phases: { 1: T.lift, 2: T.walk, 3: T.turn, 4: T.end },
};

const CHILD_HOME = 915, CHILD_SEAT = 588;
const SLOT = {
  teal: [981, 499], ochre1: [941, 563], olive2: [1010, 503], blue: [1040, 500], ochre2top: [981, 473],
};
// child's hand target (outside the crawl)
const CHILD_HAND = [
  [0.0, 930, 505], [1.2, 981, 499], [1.5, 985, 506], [1.9, 826, 578], [2.2, 836, 556], [3.2, 941, 563],
  [3.6, 975, 496], [6.2, 986, 500], [6.6, 848, 579], [7.0, 862, 548], [9.0, 1010, 503],
  [9.6, 1004, 520], [10.2, 990, 516], [T.crawl, 990, 520],
  [T.back, 960, 492], [T.placed, 1040, 500], [T.placed + 0.5, 1046, 544], [14.6, 1000, 522],
  [15.0, 866, 566], [15.5, 884, 532], [17.0, 981, 473], [17.6, 986, 480], [18.0, 981, 473],
  [20.0, 998, 462], [22.5, 1012, 470], [24.5, 992, 466], [T.end, 968, 474],
];
const CHILD_HOLD = { teal: [0, 1.2], ochre1: [1.9, 3.2], olive2: [6.6, 9.0], ochre2a: [15.0, 17.0], ochre2b: [18.0, 99] };
const CHILD_AT_SHELF = 1108;
const SHELF_X = [[0, 1150], [T.shelf, 1150], [T.shelfDone, 1070]];
const SHELF_TOP = 590 - 94;
const SLOT_REL = [17, 41, 65, 89];
const BLUE_MESSY = [[22, -14, 0.45], [36, -34, -0.3], [62, -12, 0.2], [86, -16, -0.5]];
const ARRANGE = [0, 1, 2, 3, 4].map((i) => T.arrange + i * (T.arranged - T.arrange) / 4);
const TAKEN = 0; // the child takes the leftmost block

function shelfX(t) { return strack(SHELF_X, t); }

function childState(t) {
  let base = CHILD_HOME, crawling = false, dir = 1;
  if (t >= T.crawl && t <= T.back) {
    base = strack([[T.crawl, CHILD_HOME], [T.atShelf, CHILD_AT_SHELF], [T.picked, CHILD_AT_SHELF], [T.back, CHILD_HOME]], t);
    crawling = t < T.atShelf || t > T.picked;
    dir = t > T.picked ? -1 : 1;
  }
  let hand;
  if (t >= T.crawl && t < T.atShelf) hand = [base + 40, 528];
  else if (t >= T.atShelf && t <= T.picked) {
    const slot = [shelfX(t) + SLOT_REL[TAKEN], SHELF_TOP - 11];
    const mid = (T.atShelf + T.picked) / 2;
    hand = t < mid ? lerpPt([base + 40, 528], slot, ease(seg(t, T.atShelf, mid))) : lerpPt(slot, [slot[0] - 14, 474], ease(seg(t, mid, T.picked)));
  } else if (t > T.picked && t < T.back) hand = [base - 34, 500];
  else hand = track(CHILD_HAND, t);
  const R = 62;
  let x = base;
  if (!crawling) {
    const sx = x + 5, sy = CHILD_SEAT - 54 * KID;
    const dx = hand[0] - sx, dy = hand[1] - sy, d = Math.hypot(dx, dy);
    if (d > R) x += dx * (1 - R / d);
  }
  const f = crawling ? dir : (hand[0] >= x ? 1 : -1);
  const hop = crawling ? -Math.abs(Math.sin(t * Math.PI * 5)) * 6 : 0;
  return { x, y: CHILD_SEAT + hop, f, hand, tilt: crawling ? Math.sin(t * Math.PI * 5) * 0.05 : 0 };
}

function blockState(id, t, child) {
  const within = ([a, b]) => t >= a && t <= b;
  const inHand = () => [child.hand[0] + child.f * 2, child.hand[1] - 9, 0, true];
  switch (id) {
    case 'teal': {
      if (within(CHILD_HOLD.teal)) return inHand();
      const w = t > 3.8 && t < 6.0 ? Math.sin((t - 3.8) * 7) * 0.08 : 0;
      return [...SLOT.teal, w];
    }
    case 'ochre1':
      if (t < CHILD_HOLD.ochre1[0]) return [826, 579, 0.1];
      if (within(CHILD_HOLD.ochre1)) return inHand();
      return [...SLOT.ochre1, 0];
    case 'olive2':
      if (t < CHILD_HOLD.olive2[0]) return [848, 580, -0.08];
      if (within(CHILD_HOLD.olive2)) return inHand();
      return [...SLOT.olive2, 0];
    case 'ochre2':
      if (t < CHILD_HOLD.ochre2a[0]) return [866, 572, 0.12];
      if (within(CHILD_HOLD.ochre2a) || t >= CHILD_HOLD.ochre2b[0]) return inHand();
      return [...SLOT.ochre2top, 0];
  }
  const i = Number(id.slice(4)) - 1;
  const sx = shelfX(t);
  const messy = [sx + BLUE_MESSY[i][0], SHELF_TOP - 11 + BLUE_MESSY[i][1] + 11, BLUE_MESSY[i][2]];
  const slot = [sx + SLOT_REL[i], SHELF_TOP - 11, 0];
  if (i === TAKEN && t >= (T.atShelf + T.picked) / 2) {
    if (t <= T.placed) return inHand();
    return [...SLOT.blue, 0];
  }
  const a0 = ARRANGE[i], a1 = ARRANGE[i + 1];
  if (t < a0) return messy;
  if (t < a1) {
    const u = ease(seg(t, a0, a1));
    return [lerp(messy[0], slot[0], u), lerp(messy[1], slot[1], u) - Math.sin(u * Math.PI) * 18, lerp(messy[2], 0, u)];
  }
  return slot;
}

const A_X = [[0, 562], [T.walk, 562], [T.inside, 1195], [T.shelf, 1195], [T.shelfDone, 1150]];
const B_X = [[0, 636], [T.bIn, 636], [T.bInDone, 1060], [T.shelf, 1060], [T.shelfDone, 1005], [T.bOut, 1005], [T.bOutDone, 610]];
function walking(keys, t) {
  for (let i = 1; i < keys.length; i++) {
    const [t0, x0] = keys[i - 1], [t1, x1] = keys[i];
    if (t > t0 && t < t1 && Math.abs(x1 - x0) > 100) return { on: true, dir: Math.sign(x1 - x0), p: seg(t, t0, t1), n: Math.abs(x1 - x0) / 90 };
  }
  return { on: false };
}
function adultState(who, t, boat) {
  const keys = who === 'A' ? A_X : B_X;
  const x = strack(keys, t);
  const w = walking(keys, t);
  let f, reach = null;
  if (who === 'A') {
    f = t < T.walk ? -1 : (t < T.turn ? 1 : -1);
    if (t >= T.reach && t < T.take + 0.2) reach = [boat[0] + 10, boat[1] - 18];
    if (t >= T.arrange && t < T.arranged) {
      const i = Math.min(3, Math.floor((t - T.arrange) / ((T.arranged - T.arrange) / 4)));
      const b = blockState('blue' + (i + 1), t, { hand: [0, 0], f: 1 });
      reach = [b[0], b[1]];
    }
    if (t >= T.shelf && t < T.shelfDone) reach = [shelfX(t) + 100, SHELF_TOP + 10];
  } else {
    f = t < T.bIn ? -1 : (t < T.bOut ? 1 : -1);
    if (t >= T.shelf && t < T.shelfDone) reach = [shelfX(t) - 2, SHELF_TOP + 12];
    if (t >= T.onBoat && t < T.sailBack) reach = [boat[0], boat[1] - 18];
  }
  if (w.on) f = w.dir;
  const steps = w.on ? w.n : 0;
  const bob = w.on ? -Math.abs(Math.sin(w.p * Math.PI * steps)) * 5 : 0;
  const tilt = w.on ? Math.sin(w.p * Math.PI * steps) * 0.035 : 0;
  return { x, f, reach, bob, tilt, feet: 592 };
}

function boatPos(t) {
  if (t < T.sail) return [405, 550];
  if (t < T.dock) return lerpPt([405, 550], [490, 548], land(ease(seg(t, T.sail, T.dock))));
  if (t < T.sailBack) return [490, 548];
  if (t < T.ashore) { const p = pointAt(THREAD2[0], ease(seg(t, T.sailBack, T.ashore))); return [p[0], p[1] - 4]; }
  const p = THREAD2[0].pts[THREAD2[0].pts.length - 1];
  return [p[0], p[1] - 4];
}
const NEWCARD_REST = [66, 466, -0.2];

// A's stack, puppet units relative to the body (facing right; mirrored for left)
function aStack(t) {
  const lift = t >= T.turn ? -18 : 0;
  const up = ease(seg(t, T.pull, T.pulled));
  const down = ease(seg(t, T.shown, T.settled));
  const c4 = [
    lerp(lerp(2, 10, up), 4, down),
    lerp(lerp(1, -52, up), -16, down),
    lerp(lerp(-0.02, 0.42, up), 0.14, down),
  ];
  return {
    base: [38, -90 + lift],
    cards: [
      ['Ac1', -2, 2, -0.15],
      ['Ac2', 6, 3, 0.06],
      ...(t >= T.stacked ? [['card5', 20, 4, 0.5]] : []),
      ['Ac4', ...c4],
    ],
  };
}

// ---------- render one moment ----------
function renderAt(env, t) {
  const { ctx, L } = env;
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(L.backdrop, 0, 0, W, H + 40);
  const settle = (start) => {
    const u = seg(t, start, start + 0.5);
    if (u <= 0 || u >= 1) return 0;
    return -16 * Math.sin(Math.PI * u) * (1 - u * 0.4);
  };
  const lay = (c, start) => ctx.drawImage(c, 0, settle(start), W, H + 40);
  lay(L.clouds, 0.05);
  lay(L.room, 0.75);
  lay(L.sea, 0.25);
  lay(L.shore, 0.45);
  lay(L.island, 0.6);
  lay(L.rug, 0.95);

  ctx.save();
  ctx.translate(0, WORLD_DY);
  const S = env.S;
  const child = childState(t);
  const boat = boatPos(t);
  boat[1] += settle(1.1);

  drawThread(ctx, THREAD1, [
    t < T.fly ? 0 : ease(seg(t, T.fly, T.sail)),
    ease(seg(t, T.sail, T.dock)),
    ease(seg(t, T.walk, T.walk + 0.8)),
    ease(seg(t, T.walk + 0.8, T.inside + 0.2)),
  ]);
  drawThread(ctx, THREAD2, [ease(seg(t, T.sailBack, T.ashore)), ease(seg(t, T.ashore, T.leaned))]);

  const drawAdult = (who) => {
    const st = adultState(who, t, boat);
    const dy = settle(who === 'A' ? 1.25 : 1.4);
    const feet = st.feet + st.bob + dy;
    ctx.save();
    ctx.translate(st.x, feet);
    if (st.tilt) ctx.rotate(st.tilt);
    blit(ctx, S['body' + who + st.f], 0, 0);
    if (who === 'A') {
      const sk = aStack(t);
      for (const [id, dx, dy2, r] of sk.cards) {
        const px = (sk.base[0] + dx) * st.f * PEOPLE, py = (sk.base[1] + dy2) * PEOPLE;
        blit(ctx, S[id], px, py, r * st.f, id === 'card5' ? 0.72 : 1);
      }
    } else {
      blit(ctx, S.Bc1, st.f * 8 * PEOPLE, -78 * PEOPLE, 0.08 * st.f);
      if (t >= T.newCard && t < T.onBoat) blit(ctx, S.newcard, st.f * 10 * PEOPLE, (-86 - 14 * ease(seg(t, T.newCard, T.onBoat - 0.05))) * PEOPLE, 0.1 * st.f, 0.72);
      blit(ctx, S.Bc2, st.f * 14 * PEOPLE, -76 * PEOPLE, 0.26 * st.f);
    }
    const sx = 0, sy = -100 * PEOPLE;
    let rot = -0.75 * st.f;
    if (st.reach) {
      const tx = st.reach[0] - st.x, ty = st.reach[1] - feet;
      rot = Math.atan2(-(tx - sx), ty - sy);
    }
    blit(ctx, S['arm' + who], sx, sy, rot);
    ctx.restore();
  };
  drawAdult('B');
  drawAdult('A');

  blit(ctx, S.boat, boat[0], boat[1]);
  // the museum card that leaves the wall
  if (t < T.stacked) {
    let p, r = 0.04, sc = 1;
    if (t < T.lift) p = [262, 366];
    else if (t < T.fly) { const u = land(ease(seg(t, T.lift, T.fly))); p = [262 + 6 * u, 366 - 34 * u]; r = 0.04 - 0.24 * u; }
    else if (t < T.sail) { const u = ease(seg(t, T.fly, T.sail)); p = lerpPt([268, 332], [boat[0], boat[1] - 24], u); p[1] -= Math.sin(u * Math.PI) * 40; r = lerp(-0.2, 0.1, u); sc = lerp(1, 0.85, u); }
    else if (t < T.take) { p = [boat[0], boat[1] - 24]; r = 0.1; sc = 0.85; }
    else {
      const st = adultState('A', t, boat);
      const sk = aStack(t);
      const dest = [st.x + (sk.base[0] + 20) * st.f * PEOPLE, st.feet + (sk.base[1] + 4) * PEOPLE];
      const u = ease(seg(t, T.take, T.stacked));
      p = lerpPt([boat[0], boat[1] - 24], dest, u); p[1] -= Math.sin(u * Math.PI) * 30;
      r = lerp(0.1, 0.5 * st.f, u); sc = lerp(0.85, 0.72, u);
    }
    blit(ctx, S.card5, p[0], p[1], r, sc);
  }
  // the new card
  if (t >= T.onBoat) {
    let p, r = 0.05, sc = 0.85;
    if (t < T.sailBack) {
      const st = adultState('B', t, boat);
      const from = [st.x + st.f * 10 * PEOPLE, st.feet - 100 * PEOPLE];
      const u = ease(seg(t, T.onBoat, T.sailBack));
      p = lerpPt(from, [boat[0], boat[1] - 24], u); p[1] -= Math.sin(u * Math.PI) * 30; r = lerp(-0.1, 0.05, u); sc = lerp(0.72, 0.85, u);
    } else if (t < T.ashore) { p = [boat[0], boat[1] - 24]; }
    else if (t < T.leaned) {
      const u = ease(seg(t, T.ashore, T.leaned));
      const q = pointAt(THREAD2[1], u);
      p = [q[0] + 8 * u, lerp(boat[1] - 24, NEWCARD_REST[1], land(u)) - Math.sin(u * Math.PI) * 24];
      p[0] = lerp(boat[0], NEWCARD_REST[0], u) - Math.sin(u * Math.PI) * 14;
      r = lerp(0.05, NEWCARD_REST[2], u); sc = lerp(0.85, 1, u);
    } else { p = [NEWCARD_REST[0], NEWCARD_REST[1]]; r = NEWCARD_REST[2]; sc = 1; }
    blit(ctx, S.newcard, p[0], p[1], r, sc);
  }

  const sx = shelfX(t);
  const shelfDy = settle(1.5);
  blit(ctx, S.shelf, sx, 590 + shelfDy);
  for (let i = 1; i <= 4; i++) {
    const b = blockState('blue' + i, t, child);
    if (b[3]) continue;
    const onShelf = !(i - 1 === TAKEN && t >= T.atShelf);
    blit(ctx, S['blue' + i], b[0], b[1] + (onShelf ? shelfDy : 0), b[2]);
  }

  blit(ctx, S.cbBase, 1008, 581);
  blit(ctx, S.cbP1, 971, 550);
  blit(ctx, S.cbP2, 1045, 550);
  blit(ctx, S.cbBeam, 1008, 520);
  for (const id of ['ochre1', 'olive2', 'teal', 'ochre2']) {
    const b = blockState(id, t, child);
    if (!b[3]) blit(ctx, S[id], b[0], b[1], b[2]);
  }

  ctx.save();
  ctx.translate(child.x, child.y);
  if (child.tilt) ctx.rotate(child.tilt);
  blit(ctx, S['child' + child.f], 0, 0);
  ctx.restore();
  for (const id of ['ochre1', 'olive2', 'teal', 'ochre2', 'blue' + (TAKEN + 1)]) {
    const b = blockState(id, t, child);
    if (b[3]) blit(ctx, S[id], b[0], b[1], b[2]);
  }
  {
    const sx2 = child.x + child.f * 5, sy2 = child.y - 54 * KID;
    const rot = Math.atan2(-(child.hand[0] - sx2), child.hand[1] - sy2);
    blit(ctx, S.childArm, sx2, sy2, rot);
  }
  ctx.restore();
}

// ---------- mount API ----------
export function mountReflectionScene(container, opts = {}) {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.aspectRatio = '16 / 9';
  canvas.style.display = 'block';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const env = { ctx, L: null, S: null };
  let builtFor = 0, raf = 0, startAt = 0, lastFrame = -1, now = 0, phaseSent = 0, playing = false, destroyed = false;

  function build() {
    const dpr = window.devicePixelRatio || 1;
    const cw = container.clientWidth || W;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(cw * 9 / 16 * dpr);
    const k = canvas.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    if (builtFor === canvas.width) return;
    builtFor = canvas.width;
    env.L = {
      backdrop: makeLayer(k, (g) => { g.fillStyle = C.mint; g.fillRect(0, 0, W, H); crayon(g, [[0, 0], [W, 0], [W, H], [0, H]], 'backdrop', 0.55, 0.30, 0.035); }, false),
      clouds: makeLayer(k, drawClouds, false),
      room: makeLayer(k, drawRoom),
      sea: makeLayer(k, drawSea),
      shore: makeLayer(k, drawShore),
      island: makeLayer(k, drawIslandAndMuseum),
      rug: makeLayer(k, drawRug),
    };
    env.S = {
      bodyA1: adultBodySprite(k, 'A', 1), 'bodyA-1': adultBodySprite(k, 'A', -1),
      bodyB1: adultBodySprite(k, 'B', 1), 'bodyB-1': adultBodySprite(k, 'B', -1),
      armA: adultArmSprite(k, 'A'), armB: adultArmSprite(k, 'B'),
      child1: childBodySprite(k, 1), 'child-1': childBodySprite(k, -1), childArm: childArmSprite(k),
      card5: cardSprite(k, 36, 48, C.terracotta, 'mc5'),
      newcard: cardSprite(k, 36, 48, C.ochre, 'newcard'),
      Ac1: cardSprite(k, 26, 36, C.teal, 'Ac1'), Ac2: cardSprite(k, 26, 36, C.teal, 'Ac2'), Ac4: cardSprite(k, 26, 36, C.teal, 'Ac4'),
      Bc1: cardSprite(k, 26, 36, C.violet, 'Bc1'), Bc2: cardSprite(k, 26, 36, C.violet, 'Bc2'),
      boat: boatSprite(k), shelf: shelfSprite(k),
      blue1: blockSprite(k, 22, 22, C.blue, 'sb1'), blue2: blockSprite(k, 22, 22, C.blue, 'sb2'),
      blue3: blockSprite(k, 22, 22, C.blue, 'sb3'), blue4: blockSprite(k, 22, 22, C.blue, 'sb4'),
      cbBase: blockSprite(k, 112, 18, C.terracotta, 'cb-base'),
      cbP1: blockSprite(k, 18, 44, C.ochre, 'cb-p1'), cbP2: blockSprite(k, 18, 44, C.ochre, 'cb-p2'),
      cbBeam: blockSprite(k, 112, 16, C.olive, 'cb-beam'),
      teal: blockSprite(k, 26, 26, C.teal, 'cb-top1'), ochre1: blockSprite(k, 18, 18, C.ochre, 'cb-o1'),
      olive2: blockSprite(k, 22, 18, C.olive, 'cb-ol2'), ochre2: blockSprite(k, 20, 18, C.ochre, 'cb-o2'),
    };
  }

  function draw(t) { build(); renderAt(env, t); now = t; opts.onFrame && opts.onFrame(t); }

  function tick(ms) {
    if (!playing) return;
    if (!startAt) startAt = ms;
    const t = (ms - startAt) / 1000;
    const frame = Math.floor(t * FPS);
    if (frame !== lastFrame) {
      lastFrame = frame;
      const tq = Math.min(END, frame / FPS);
      for (const [n, at] of [[1, CUES.phases[1]], [2, CUES.phases[2]], [3, CUES.phases[3]]]) {
        if (phaseSent < n && tq >= at) { phaseSent = n; opts.onPhase && opts.onPhase(n); }
      }
      draw(tq);
      if (tq >= END) {
        playing = false;
        opts.onPhase && opts.onPhase(4);
        return;
      }
    }
    raf = requestAnimationFrame(tick);
  }

  const ro = new ResizeObserver(() => { if (!destroyed) draw(now); });
  ro.observe(container);
  draw(0); // opening still

  return {
    play() {
      if (destroyed) return;
      cancelAnimationFrame(raf);
      startAt = 0; lastFrame = -1; phaseSent = 0; playing = true;
      raf = requestAnimationFrame(tick);
    },
    showFinal() {
      if (destroyed) return;
      playing = false; cancelAnimationFrame(raf);
      draw(END);
    },
    destroy() {
      destroyed = true; playing = false;
      cancelAnimationFrame(raf); ro.disconnect(); canvas.remove();
      env.L = env.S = null;
    },
    // for review only: draw an arbitrary moment (seconds)
    _renderAt(t) { if (!destroyed) { playing = false; cancelAnimationFrame(raf); draw(t); } },
    canvas,
  };
}
