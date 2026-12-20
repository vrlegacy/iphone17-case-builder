// iPhone 17 case generator: a JavaScript port of iphone17_case.py on the manifold-3d engine.
// Dimensions from Apple's iPhone 17 Dimensional Drawings.
// Build frame: X across the width as seen from the SCREEN side, Y down from the top edge,
// Z up from the back glass (0) to the front glass (7.95). The finished solid is mirrored in X
// at the end so it matches the real phone (camera top-left when you look at the back).

export const PHONE = {PW: 71.45, PL: 149.61, PT: 7.95};

const {PW, PL, PT} = PHONE;
const BTN_Z = 3.97, BTN_PROUD = 0.45, BTN_H = 2.66;
const LEFT_BTNS = [[34.08, 6.90], [48.23, 11.20], [62.43, 11.20]];   // action, vol+, vol- (volume side)
const SIDE_BTN = [55.32, 17.70];                                      // power side
const CAM_CTRL = [98.20, 17.10];
const FLASH = [30.41, 22.48, 6.28];
const PILL = [1.18, 1.34, 26.06, 43.62];
const CAM_GLASS = 3.45;
const CORNER_PTS = [[19.23, 0.0], [14.53, 0.02], [9.87, 0.48], [5.56, 2.26],
  [2.26, 5.56], [0.48, 9.87], [0.02, 14.53], [0.0, 19.23]];
const USB_C = [35.72, 3.87, 13.0, 7.2];
const SPK_SLOTS = [[13.9, 27.8], [43.6, 57.6]];
let SEG = 96;                // circle segments; "draft" quality halves it for the live preview

const CLR = 0.20, LIP_IN = 1.30, CAM_RISE = 0.55, POCKET_SKIN = 1.30;
const SIDE_EDGE = 0.30, CHAMFER = 0.80, TWILL_D = 0.20;
export const LABEL = {y0: 84, y1: 126, z0: BTN_Z - 2.6, z1: BTN_Z + 2.6, cap: 3.2, engrave: 0.45, hollow: 0.9, bump: 0.5};

// Option values -> parameters.
export const OPTIONS = {
  shell: {soft: {WALL: 1.70}, box: {WALL: 1.60}, pillow: {WALL: 1.85}, chamfer: {WALL: 1.60}},
  camera: {
    pill: {CAM_WIN: [0.30, 35.0, 0.50, 44.50], WIN_R: 13.4, FRAME_W: 2.20},
    island: {CAM_WIN: [0.30, 36.0, 0.50, 45.50], WIN_R: 7.0, FRAME_W: 2.60},
    lenses: {CAM_WIN: null, WIN_R: 0, FRAME_W: 2.40}
  },
  back: {
    twill: {angles: [45], pitch: 1.30, w: 0.55},
    weave: {angles: [45, -45], pitch: 1.10, w: 0.40},
    smooth: null
  },
  buttons: {slim: {PAD_PROUD: 0.60}, bold: {PAD_PROUD: 0.80}, keys: {}},
  // screen lip: how far the front edge stands above the display
  lip: {thick: {LIP_UP: 2.2}, standard: {LIP_UP: 1.0}, raised: {LIP_UP: 1.5}, max: {LIP_UP: 2.0}},
  // material behind the phone (plus 0.2 mm clearance)
  depth: {thick: {BACK: 2.0}, slim: {BACK: 1.2}},
  // fold-out kickstand on the lower back
  stand: {fold: {STAND: true}, none: {STAND: false}},
  // drop protection: raised cushions on the four corners
  bumpers: {none: {BUMP: 0}, corners: {BUMP: 1.2}}
};

let M, CS;   // Manifold, CrossSection classes
let bin = [];
const T = x => (bin.push(x), x);   // every engine object goes in the bin and is freed after a build

export function init(wasm) {
  wasm.setup();
  M = wasm.Manifold;
  CS = wasm.CrossSection;
}

// ---------- 2D helpers ----------
function cornerCurve(n = 40) {
  const p = CORNER_PTS.slice();
  const first = [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]];
  const k = p.length;
  const last = [2 * p[k - 1][0] - p[k - 2][0], 2 * p[k - 1][1] - p[k - 2][1]];
  const q = [first, ...p, last];
  const out = [];
  for (let i = 1; i < q.length - 2; i++) {
    const [p0, p1, p2, p3] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(a => 0.5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t +
        (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  out.push(q[q.length - 2]);
  return out;
}
function phoneOutline() {
  const c = cornerCurve();
  let pts = [...c.map(([x, y]) => [x, y]), ...c.slice().reverse().map(([x, y]) => [x, PL - y]),
    ...c.map(([x, y]) => [PW - x, PL - y]), ...c.slice().reverse().map(([x, y]) => [PW - x, y])];
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  if (a < 0) pts = pts.reverse();
  return T(new CS([pts]));
}
const off = (cs, d, join = "Round", seg) => T(seg ? cs.offset(d, join, 2, seg) : cs.offset(d, join));
function rrect(x0, y0, x1, y1, r) {
  r = Math.min(r, (x1 - x0) / 2 - 0.01, (y1 - y0) / 2 - 0.01);
  return off(T(T(CS.square([x1 - x0 - 2 * r, y1 - y0 - 2 * r])).translate([x0 + r, y0 + r])), r, "Round", SEG);
}
function slot2d(cx, cy, len, h) {
  const r = h / 2;
  return off(T(T(CS.square([Math.max(len - h, 0.01), 0.01])).translate([cx - (len - h) / 2, cy])), r, "Round", SEG);
}
const ext = (cs, z0, z1) => T(T(cs.extrude(z1 - z0)).translate([0, 0, z0]));
function sideCut(cs, xa, xb) {
  const lo = Math.min(xa, xb), hi = Math.max(xa, xb);
  return T(T(T(cs.extrude(hi - lo)).rotate([90, 0, 90])).translate([lo, 0, 0]));
}
function bottomCut(cs, ya, yb) {
  const lo = Math.min(ya, yb), hi = Math.max(ya, yb);
  return T(T(T(T(cs.extrude(hi - lo)).rotate([-90, 0, 0])).mirror([0, 0, 1])).translate([0, lo, 0]));
}
const U = (a, b) => T(a.add(b)), D = (a, b) => T(a.subtract(b)), I = (a, b) => T(a.intersect(b));
const hull = list => T(M.hull(list));

function shellProfile(shell, o, zBack, zTop, steps = 24) {
  if (shell === "pillow") {
    const zc = (zBack + zTop) / 2, half = (zTop - zBack) / 2, prof = [];
    for (let i = 0; i <= steps; i++) {
      const t = -1 + 2 * i / steps;
      prof.push([zc + t * half, SIDE_EDGE + (o - SIDE_EDGE) * Math.sqrt(Math.max(0, 1 - t * t))]);
    }
    return prof;
  }
  if (shell === "soft") {
    // flat sides with a rounded front edge (r 1.6) and back edge (r 1.2), as in the reference photos
    const rb = 1.2, rf = 1.6, n = Math.max(4, Math.round(steps / 3)), prof = [];
    for (let i = 0; i <= n; i++) {
      const th = i / n * Math.PI / 2;
      prof.push([zBack + rb * (1 - Math.cos(th)), o - rb + rb * Math.sin(th)]);
      prof.push([zTop - rf * (1 - Math.cos(th)), o - rf + rf * Math.sin(th)]);
    }
    return prof;
  }
  if (shell === "chamfer")
    return [[zBack, o - CHAMFER], [zBack + CHAMFER, o], [zTop - CHAMFER * 0.75, o], [zTop, o - CHAMFER * 0.75]];
  return null;
}
const profileShell = (phone, prof, grow = 0) =>
  hull(prof.map(([z, o]) => ext(off(phone, o + grow, "Round", SEG), z - 0.001, z + 0.001)));

// ---------- text ----------
function textSection(text, font) {
  const s = LABEL.cap / font.cap;
  let x = 0;
  const polys = [];
  for (const ch of text) {
    const g = font.g[ch] || font.g["?"];
    for (const c of g[1]) {
      const pts = [];
      for (let i = 0; i < c.length; i += 2) pts.push([(x + c[i]) * s, c[i + 1] * s]);
      polys.push(pts);
    }
    x += g[0];
  }
  if (!polys.length) return null;
  let w = x * s;
  let cs = T(new CS(polys, "NonZero"));
  const maxW = LABEL.y1 - LABEL.y0 - 3;
  let k = 1;
  if (w > maxW) { k = maxW / w; cs = T(cs.scale([k, k])); w = maxW; }
  // u = y (reads top to bottom of the phone), v = z (letter tops toward the screen)
  const yc = (LABEL.y0 + LABEL.y1) / 2;
  return T(cs.translate([yc - w / 2, BTN_Z - LABEL.cap * k / 2]));
}

// ---------- the case ----------
let cache = {key: null};
function freeCache() {
  for (const k of ["body", "keys", "buttons", "stand", "phone", "outer2d"]) if (cache[k]) { try { cache[k].delete(); } catch (e) { /* freed */ } }
  cache = {key: null};
}

export function build(opt, fonts) {
  const t0 = performance.now();
  SEG = opt.quality === "draft" ? 48 : 96;
  // the back texture is real geometry only when asked (STL export); the preview shades it instead
  const key = JSON.stringify([opt.shell, opt.camera, opt.geomTexture ? opt.back : "none", opt.buttons, opt.cc, opt.lip, opt.bumpers, opt.ports, opt.depth, opt.stand, SEG]);
  if (cache.key !== key) {
    freeCache();
    bin = [];
    cache = buildBase(opt);
    cache.key = key;
    const keep = new Set([cache.body, cache.keys, cache.buttons, cache.stand, cache.phone, cache.outer2d]);
    for (const o of bin) if (!keep.has(o)) { try { o.delete(); } catch (e) { /* freed */ } }
  }
  bin = [];
  const {phone, prof, outer2d, zBack, zTop, x0, x1, y0, y1} = cache;
  let body = cache.body;
  const keys = cache.keys, buttons = cache.buttons, stand = cache.stand;

  // name on the volume-side wall
  let text = null;
  const name = (opt.name || "").trim();
  if (name && fonts) {
    const cs = textSection(name, fonts[opt.font] || fonts.sans);
    if (cs) {
      // text prism laid out in the finished (mirrored) frame, then brought into the build frame
      const prism = T(T(sideCut(cs, PW - 1, PW + 10).mirror([1, 0, 0])).translate([PW, 0, 0]));
      const outside = g => prof ? profileShell(phone, prof, g)
        : ext(off(outer2d, g, "Miter"), zBack, zTop);
      if (opt.nameStyle === "bump") {
        text = D(I(prism, outside(LABEL.bump)), outside(-0.05));
      } else if (opt.nameStyle === "filled") {
        const sunk = outside(-LABEL.engrave);
        body = D(body, D(prism, sunk));
        text = D(I(prism, outside(0)), sunk);
      } else {
        // hollow: deep engraving, about half the wall
        body = D(body, D(prism, outside(-LABEL.hollow)));
      }
    }
  }

  const fin = m => m && T(T(m.mirror([1, 0, 0])).translate([PW, 0, 0]));
  const out = {body: fin(body), keys: fin(keys), buttons: fin(buttons), text: fin(text), stand: fin(stand)};
  const meshes = {};
  for (const k in out) if (out[k] && !out[k].isEmpty()) {
    const mesh = out[k].getMesh();
    meshes[k] = {pos: new Float32Array(mesh.vertProperties), idx: new Uint32Array(mesh.triVerts), numProp: mesh.numProp,
      volume: out[k].volume(), tris: out[k].numTri()};
  }
  meshes.info = {x0, x1, y0, y1, zBack, ms: Math.round(performance.now() - t0)};
  for (const o of bin) { try { o.delete(); } catch (e) { /* freed */ } }
  bin = [];
  return meshes;
}

function buildBase(opt) {
  const P = Object.assign({}, OPTIONS.shell[opt.shell], OPTIONS.camera[opt.camera],
    OPTIONS.buttons[opt.buttons], OPTIONS.lip[opt.lip] || OPTIONS.lip.raised,
    OPTIONS.bumpers[opt.bumpers] || OPTIONS.bumpers.none, OPTIONS.depth[opt.depth] || OPTIONS.depth.slim,
    OPTIONS.stand[opt.stand] || OPTIONS.stand.none);
  const tex = opt.geomTexture ? OPTIONS.back[opt.back] : null;
  const {WALL, CAM_WIN, WIN_R, FRAME_W} = P;

  const phone = phoneOutline();
  const cavity2d = off(phone, CLR, "Round", SEG);
  const x0 = -CLR - WALL, x1 = PW + CLR + WALL, y0 = -CLR - WALL, y1 = PL + CLR + WALL;
  const zBack = -CLR - P.BACK, zFront = PT + CLR, zTop = zFront + P.LIP_UP;
  const prof = shellProfile(opt.shell, CLR + WALL, zBack, zTop, SEG < 96 ? 12 : 24);
  let outer2d, back2d, body;
  if (prof) {
    outer2d = off(phone, CLR + WALL, "Round", SEG);
    back2d = off(phone, prof[0][1], "Round", SEG);
    body = profileShell(phone, prof);
  } else {
    outer2d = T(T(CS.square([x1 - x0, y1 - y0])).translate([x0, y0]));
    back2d = outer2d;
    body = ext(outer2d, zBack, zTop);
  }
  // corner bumpers: cushions that stand BUMP proud on each corner, with rounded edges;
  // kept short on the top and bottom edges so they clear the speaker grilles
  if (P.BUMP && prof) {
    // curved shells: the shell's own profile grown outward, kept to the corners
    const zones = T(CS.union([[x0 - 3, y0 - 3], [x1 + 3 - 13, y0 - 3], [x0 - 3, y1 + 3 - 25], [x1 + 3 - 13, y1 + 3 - 25]]
      .map(([cx, cy]) => T(T(CS.square([13, 25])).translate([cx, cy])))));
    body = U(body, I(profileShell(phone, prof, P.BUMP), ext(off(off(zones, -2, "Round", SEG), 2, "Round", SEG), zBack - 5, zTop + 5)));
  } else if (P.BUMP) {
    const zones = T(CS.union([[x0 - 3, y0 - 3], [x1 + 3 - 13, y0 - 3], [x0 - 3, y1 + 3 - 25], [x1 + 3 - 13, y1 + 3 - 25]]
      .map(([cx, cy]) => T(T(CS.square([13, 25])).translate([cx, cy])))));
    const pad = off(off(I(off(outer2d, P.BUMP, "Round", SEG), zones), -0.9, "Round", SEG), 0.9, "Round", SEG);
    const r = 0.9, z0 = zBack + 0.5, z1 = zTop - 0.5, layers = [ext(pad, z0 + r, z1 - r)];
    for (let j = 1; j <= 4; j++) {
      const th = j / 4 * Math.PI / 2, inset = r * (1 - Math.cos(th)), dz = r * Math.sin(th), pz = r * Math.sin((j - 1) / 4 * Math.PI / 2);
      const ring = off(pad, -inset, "Round", SEG);
      layers.push(ext(ring, z1 - r + pz - 0.001, z1 - r + dz), ext(ring, z0 + r - dz, z0 + r - pz + 0.001));
    }
    body = U(body, T(M.union(layers)));
  }
  body = D(body, ext(cavity2d, -CLR, zFront));
  // screen opening with a soft chamfer on the inner edge of the lip
  const lipOpen = off(phone, -LIP_IN, "Round", SEG);
  body = D(body, ext(lipOpen, zFront - 0.01, zTop + 1));
  body = D(body, hull([ext(lipOpen, zTop - 0.45, zTop - 0.44), ext(off(lipOpen, 0.45, "Round", SEG), zTop + 0.01, zTop + 0.02)]));
  // earpiece notch at the top centre of the lip
  body = D(body, ext(rrect(PW / 2 - 7.5, LIP_IN - 1.1, PW / 2 + 7.5, LIP_IN + 3, 0.8), zFront - 0.01, zTop + 1));

  // camera window + raised frame (camera is top-RIGHT seen from the screen)
  const camX = xb => PW - xb;
  let win;
  if (!CAM_WIN) {
    const [px0, py0, px1, py1] = PILL, m = 0.30;
    win = rrect(camX(px1 + m), py0 - m, camX(px0 - m), py1 + m, (px1 - px0) / 2 + m);
  } else {
    const [wx0b, wx1b, wy0, wy1] = CAM_WIN;
    win = rrect(camX(wx1b), wy0, camX(wx0b), wy1, WIN_R);
  }
  win = I(win, off(cavity2d, -0.05, "Round"));
  let frame2d = I(off(win, FRAME_W, "Round", SEG), back2d);
  const flash2d = T(T(CS.circle(FLASH[2] / 2, SEG)).translate([camX(FLASH[0]), FLASH[1]]));
  const flashHole = !CAM_WIN;
  if (flashHole) frame2d = D(frame2d, off(flash2d, 1.1, "Round", SEG));
  const zFrame = -(CAM_GLASS + CAM_RISE);
  body = U(body, ext(frame2d, zFrame, zBack + 0.01));
  body = D(body, ext(win, zFrame - 1, 0.5));
  if (flashHole) body = D(body, ext(off(flash2d, 0.4, "Round", SEG), zBack - 1, 0.5));

  // corner air pockets (square shell only)
  if (opt.shell === "box") {
    let pocket = D(off(outer2d, -POCKET_SKIN, "Miter"), off(cavity2d, POCKET_SKIN, "Round"));
    pocket = D(pocket, off(win, FRAME_W + POCKET_SKIN, "Round"));
    pocket = D(pocket, off(flash2d, POCKET_SKIN + 0.4, "Round"));
    const corners = T(CS.union([[x0, y0], [x1 - 22, y0], [x0, y1 - 22], [x1 - 22, y1 - 22]]
      .map(([cx, cy]) => T(T(CS.square([22, 22])).translate([cx, cy])))));
    pocket = off(off(I(pocket, corners), -0.6, "Round"), 0.6, "Round");
    body = D(body, ext(pocket, zBack + 1.0, zFront - 0.6));
  }

  // woven / twill texture on the back
  if (tex) {
    const L = (x1 - x0) + (y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const polys = [];
    for (const ang of tex.angles) {
      const c = Math.cos(ang * Math.PI / 180), sn = Math.sin(ang * Math.PI / 180);
      for (let k = -L; k < L; k += tex.pitch) {
        polys.push([[k, -L], [k + tex.w, -L], [k + tex.w, L], [k, L]]
          .map(([u, v]) => [cx + u * c - v * sn, cy + u * sn + v * c]));
      }
    }
    const strips = T(new CS(polys));
    let area = D(off(back2d, -1.2, "Miter"), off(frame2d, 1.0, "Round"));
    area = D(D(area, off(win, 1.0, "Round")), off(flash2d, 1.4, "Round"));
    body = D(body, ext(I(strips, area), zBack - 1, zBack + TWILL_D));
  }

  // buttons
  let keys = null, buttons = null;
  const REL_DEPTH = BTN_PROUD + 0.40;
  const sideOf = side => ({
    outer: side === "L" ? x0 : x1, inner: side === "L" ? -CLR : PW + CLR, s: side === "L" ? -1 : 1
  });
  const relief = (side, yc, len, extra = 1.0, h = BTN_H + 0.8) => {
    const {inner, s} = sideOf(side);
    return sideCut(slot2d(yc, BTN_Z, len + extra, h), inner - s * 0.5, inner + s * REL_DEPTH);
  };
  if (opt.buttons !== "keys") {
    const PAD_H = 4.20, PAD_EXTRA = 1.60, PP = P.PAD_PROUD;
    const pad = (side, yc, len) => {
      const {outer, s} = sideOf(side);
      const a = sideCut(slot2d(yc, BTN_Z, len + PAD_EXTRA, PAD_H), outer - s * 0.01, outer - s * 0.02);
      const b = sideCut(slot2d(yc, BTN_Z, len + PAD_EXTRA - 2 * PP, PAD_H - 2 * PP), outer + s * (PP - 0.01), outer + s * PP);
      return [hull([a, b]), relief(side, yc, len)];
    };
    for (const [yc, len] of LEFT_BTNS) {
      const [bump, rel] = pad("L", yc, len);
      body = D(U(body, bump), rel);
    }
    const [bump, rel] = pad("R", ...SIDE_BTN);
    body = D(U(body, bump), rel);
  } else {
    // Separate keys that sit in cut-outs with a thin gap all round and stand proud with
    // rounded edges (measured from the reference photo): a dog-bone volume rocker with
    // engraved + and - marks, and action / side keys with a coloured insert in a collar.
    const KEY_W = 3.1, GAP = 0.25, PROUD = 0.80, EDGE_R = 0.40;
    const [vp, vm] = [LEFT_BTNS[1], LEFT_BTNS[2]];
    const ROCKER_W = 4.0;
    const waist = rrect(vp[0] + 2, BTN_Z - 0.75, vm[0] - 2, BTN_Z + 0.75, 0.2);
    const rocker2d = off(off(T(CS.union([slot2d(vp[0], BTN_Z, vp[1] + 0.6, ROCKER_W),
      slot2d(vm[0], BTN_Z, vm[1] + 0.6, ROCKER_W), waist])), 1.5, "Round", SEG), -1.5, "Round", SEG);
    const capParts = [], collarParts = [];
    const key = (side, shape, cap, marks) => {
      const {outer: ox, inner, s} = sideOf(side);
      // wall: flange pocket on the inside, then a through-cut with the visible gap
      body = D(body, sideCut(off(shape, 1.1, "Round", SEG), inner - s * 0.5, inner + s * 0.85));
      body = D(body, sideCut(off(shape, GAP, "Round", SEG), inner + s * 0.8, ox + s * 1));
      // key: flange + shaft + a top that stands PROUD with a rounded edge
      const parts = [sideCut(off(shape, 0.6, "Round", SEG), inner + s * 0.35, inner + s * 0.8),
        sideCut(shape, inner + s * 0.35, ox + s * (PROUD - EDGE_R))];
      let prev = PROUD - EDGE_R;
      for (let j = 1; j <= 4; j++) {
        const th = j / 4 * Math.PI / 2, top = PROUD - EDGE_R + EDGE_R * Math.sin(th);
        parts.push(sideCut(off(shape, -EDGE_R * (1 - Math.cos(th)), "Round", SEG), ox + s * (prev - 0.001), ox + s * top));
        prev = top;
      }
      let k = T(M.union(parts));
      if (marks) k = D(k, sideCut(marks, ox + s * (PROUD - 0.15), ox + s * (PROUD + 0.2)));
      if (cap) {
        const c = I(k, sideCut(cap, ox + s * (PROUD - 0.35), ox + s * (PROUD + 0.1)));
        k = D(k, c);
        capParts.push(c);
      }
      collarParts.push(k);
    };
    const bar = (yc, w, h) => rrect(yc - w / 2, BTN_Z - h / 2, yc + w / 2, BTN_Z + h / 2, 0.1);
    const marks = T(CS.union([bar(vp[0], 1.8, 0.28), bar(vp[0], 0.28, 1.8), bar(vm[0], 0.28, 1.8)]));
    key("L", rocker2d, null, marks);
    for (const [side, [yc, len]] of [["L", LEFT_BTNS[0]], ["R", SIDE_BTN]]) {
      const shape = slot2d(yc, BTN_Z, len + 0.6, KEY_W);
      key(side, shape, off(shape, -0.55, "Round", SEG), null);
    }
    keys = T(M.union(capParts));
    buttons = T(M.union(collarParts));
  }

  // Camera Control: open, chamfered
  let ccIn, ccOut;
  if (opt.cc === "open") {
    // big open rectangle with straight walls: the whole control and the frame around it show
    ccIn = rrect(CAM_CTRL[0] - 10.5, BTN_Z - 3.5, CAM_CTRL[0] + 10.5, BTN_Z + 3.5, 0.8);
    ccOut = ccIn;
  } else if (opt.cc === "rect") {
    ccIn = rrect(CAM_CTRL[0] - 12.5, BTN_Z - 2.8, CAM_CTRL[0] + 12.5, BTN_Z + 2.8, 1.0);
    ccOut = rrect(CAM_CTRL[0] - 13.4, BTN_Z - 3.7, CAM_CTRL[0] + 13.4, BTN_Z + 3.7, 1.6);
  } else {
    ccIn = slot2d(CAM_CTRL[0], BTN_Z, 25.0, 5.4);
    ccOut = slot2d(CAM_CTRL[0], BTN_Z, 27.0, 7.0);
  }
  body = D(body, sideCut(ccIn, PW - 1, PW + CLR + 0.3));
  body = D(body, hull([sideCut(ccIn, PW + CLR + 0.29, PW + CLR + 0.3), sideCut(ccOut, x1 - 0.01, x1 + 0.5)]));

  // fold-out kickstand (stands the phone upright): a rigid plate (print it in PLA or PETG) that
  // lies in a recess on the lower back, its free end showing at the bottom edge. It is hinged on
  // two pin stubs at its top end that snap into sockets in the recess walls; the TPU grips the
  // pins, so the stand holds whatever angle it is opened to.
  let stand = null;
  if (P.STAND) {
    const KW = 20, KL = 50, KT = 1.2, G = 0.3, PIN_R = 0.6, STUB = 1.1;
    const xc = PW / 2, yEnd = y1 - 0.4, yH = yEnd - KL + KT / 2;
    const rec = Math.min(KT + 0.1, P.BACK - 0.6);          // recess depth (thin backs: the plate stands proud)
    const zIn = zBack + rec - 0.1, zOut = zIn - KT, zc = (zIn + zOut) / 2;
    const xa = xc - KW / 2, xb = xc + KW / 2;
    body = D(body, ext(rrect(xa - G, yH - KT / 2 - G, xb + G, y1 + 2, 1.0), zBack - 2, zBack + rec));
    const circ = (r, y, z) => T(T(CS.circle(r, SEG)).translate([y, z]));
    body = D(body, sideCut(circ(PIN_R + 0.08, yH, zc), xa - G - STUB - 0.2, xb + G + STUB + 0.2));
    const flat = I(rrect(xa, yH - 3, xb, yEnd, 1.2), T(T(CS.square([KW + 2, yEnd - yH])).translate([xa - 1, yH])));
    stand = T(M.union([ext(flat, zOut, zIn), sideCut(circ(KT / 2, yH, zc), xa, xb),
      sideCut(circ(PIN_R, yH, zc), xa - G - STUB, xb + G + STUB)]));
  }

  // bottom: USB-C + speaker/mic openings
  const [ux, uz, uw, uh] = USB_C;
  if (opt.ports === "pills") {
    // squarish USB-C opening and separate pill openings sized to the grilles (speaker 5 holes,
    // mic 3 holes), all with straight walls; x is mirrored into the build frame
    body = D(body, bottomCut(rrect(ux - 6.85, uz - 3.55, ux + 6.85, uz + 3.55, 0.9), PL - 1, y1 + 1));
    for (const [xc, len] of [[PW - 20.0, 12.4], [PW - 49.45, 7.6]])
      body = D(body, bottomCut(slot2d(xc, BTN_Z, len, 2.8), PL - 1, y1 + 1));
    return {body, keys, buttons, stand, phone, prof, outer2d, zBack, zTop, x0, x1, y0, y1};
  }
  const usbIn = slot2d(ux, uz, uw, uh), usbOut = slot2d(ux, uz, uw + 1.6, uh + 1.0);
  body = D(body, bottomCut(usbIn, PL - 1, PL + CLR + 0.3));
  body = D(body, hull([bottomCut(usbIn, PL + CLR + 0.29, PL + CLR + 0.3), bottomCut(usbOut, y1 - 0.01, y1 + 0.5)]));
  for (const [sx0, sx1] of SPK_SLOTS)
    body = D(body, bottomCut(slot2d((sx0 + sx1) / 2, BTN_Z, sx1 - sx0, 2.6), PL - 1, y1 + 3));

  return {body, keys, buttons, stand, phone, prof, outer2d, zBack, zTop, x0, x1, y0, y1};
}
