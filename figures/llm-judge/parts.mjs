// Geometry for the judging workstation.
//
// Concept: a workstation that becomes a judge. A prompt cartridge plugs into the top and
// lights the machine: the judge prompt is what makes it a judge. A query card goes into the
// reader, and a turret of five expert tools turns the right expert to the work position.
// On the left, three feeders (static values, API response, image) drop ground-truth pieces
// onto a belt into the truth tray, any one of them or several. On the right, the bot pushes
// its response onto a belt into the response tray. The expert compares the two and stamps a
// small ticket with fixed fields, which drops into the output tray. Two counters on the
// cabinet show the input tokens running into the tens of thousands and the output staying tiny.
//
// Parts (about 120 solids):
//   base:      plate, 4 feet, groove, corner screws, 2 ruler strips, label plate
//   cabinet:   plinth, cabinet, cartridge collar, cartridge, lamp, 2 counter bezels with
//              windows, card reader bezel, query card, turret arm, hub, disc, 5 expert tools
//   truth:     belt frame with slats, 3 hoppers with necks, gates, levers, 12 legs, tray with
//              3 pockets, 3 kinds of ground-truth piece
//   response:  belt, tray, response slab, bot cabinet with awning, eyes, grille and seams
//   verdict:   anvil, ticket with 4 fixed fields, output tray with stacked tickets
//
// Every function takes the kit as `k` so the same source runs in the build and in the page.

export const PLATE = { x: -134, y: -58, w: 268, d: 118, r: 10 };
export const PLATE_H = 10;
export const FOOT_H = 5;

export const PLINTH = { x: -36, y: -50, w: 72, d: 48, r: 5 };
export const HOUSE = { x: -32, y: -46, w: 64, d: 40, r: 4 };
export const HOUSE_Z = 4;
export const HOUSE_TOP = 64;
export const FACE_Y = HOUSE.y + HOUSE.d; // -6

export const CART = { x: -26, y: -31, w: 22, d: 10, r: 1.6, h: 24 };
export const CART_Z = { out: 54, in: 46 };
export const COLLAR_TOP = HOUSE_TOP + 2;

// The query card stands in a reader on top of the cabinet, its punched face toward the viewer.
export const CARD = { x: 8, y: -27, w: 14, d: 1, h: 18, out: 62, in: 51 };
export const READER = { x: 5, y: -30, w: 20, d: 7, r: 1.6 };

// The token meter: two columns on a base, input on the left, output on the right.
export const METER = { x: 50, y: -56, w: 38, d: 24, r: 2, h: 9 };
export const POSTS = { in: { x: 60, y: -44 }, out: { x: 78, y: -44 }, half: 3.6, z0: 9, z1: 61, perUnit: 600 };
export const COUNTERS = { in: { x: 51.5, w: 19, digits: 5 }, out: { x: 72.5, w: 13, digits: 3 }, z0: 1.4, z1: 7.6 };
export const EXPERT_LEDS = { z: 52, xs: [-14, -7, 0, 7, 14] };

export const TURRET = { cx: 0, cy: 12, r: 16, toolR: 11, disc: [28, 32], hub: [32, 34], arm: [34, 37] };
export const TOOL = { collar: [24, 28], shank: [14, 24], tip: 12 };
export const STAMP_DROP = 5;
export const HOVER_DROP = 2.2;

export const ANVIL = { x: -6, y: 3, w: 12, d: 26, r: 1.4, h: 6 };
export const LID = { x: -6, y: 3, w: 12, d: 12, r: 1, z0: 6.8, z1: 9 };
export const TICKET_AT = { inY: 9, workY: 23, trayY: 47, trayZ: 4.2 };
export const TICKET = { w: 10, d: 8, h: 0.6 };
export const OUT_TRAY = { x: -14, y: 38, w: 28, d: 18, r: 2, h: 3 };

export const BELT_Z = 6;
export const LANE = { y: 16, d: 14, mid: 23 };
export const BELT_L = { x0: -124, x1: -50 };
export const BELT_R = { x0: 50, x1: 108 };
export const TRAY_L = { x: -50, y: 10, w: 38, d: 26, r: 2 };
export const TRAY_R = { x: 12, y: 10, w: 38, d: 26, r: 2 };
export const SLOT_L = { static: -43, api: -31, image: -19 };
export const RESPONSE_AT = 31;

export const HOPPERS = { static: -114, api: -94, image: -74 };
export const HOPPER = { half: 9, y: 11, d: 24, z0: 34, z1: 52, neck: [28, 34], gate: 26.6 };
export const BOT = { x: 108, y: 8, w: 22, d: 30, r: 3, h: 36 };

export const PIECES = {
  static: { w: 9, d: 14, h: 2 },
  api: { w: 8, d: 8, h: 8 },
  image: { w: 10, d: 12, h: 3 },
  response: { w: 16, d: 12, h: 5 },
};

const rad = Math.PI / 180;
const byDepth = (k, P, points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const faceRect = (k, P, x0, x1, z0, z1, y) => k.pathOf([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map((p) => k.iso(p, P)), true);

// ---------- base ----------
export function plateSvg(k, P) {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k, P, k.corners(PLATE, 24))) {
    out.push(k.solidSvg(k.cylinder(x, y, 7.5, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(k.solidSvg(k.cylinder(x, y, 5.8, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(k.solidSvg(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(k.lineSvg(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(k.dotsSvg(screws.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.5 }));
  for (const strip of [{ x: -120, y: 46, w: 96, d: 6, r: 1 }, { x: 24, y: 46, w: 40, d: 6, r: 1 }]) {
    out.push(k.solidSvg(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
    out.push(k.lineSvg(ticks.minor, { tone: "lo" }), k.lineSvg(ticks.major, { tone: "mid" }));
    out.push(k.dotsSvg([k.iso([strip.x + 2, strip.y + 3, 0.6], P), k.iso([strip.x + strip.w - 2, strip.y + 3, 0.6], P)], { size: 0.45 }));
  }
  const label = { x: 82, y: 44, w: 30, d: 10, r: 1.2 };
  out.push(k.solidSvg(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 4), { tone: "faint" }));
  [[4.4, 22], [6.6, 17], [8.8, 12]].forEach(([dy, length]) => {
    out.push(k.lineSvg(k.lineOnTop([label.x + 3.6, label.y + dy], [label.x + 3.6 + length, label.y + dy], 0.8, P), { tone: "lo", free: true }));
  });
  out.push(k.dotsSvg([k.iso([label.x + label.w - 2.6, label.y + 2.6, 0.8], P), k.iso([label.x + label.w - 2.6, label.y + label.d - 2.6, 0.8], P)], { size: 0.4 }));
  return out.join("");
}

// ---------- cabinet ----------
export function cabinetSvg(k, P) {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLINTH, 0, 0.1, P)}" style="filter:blur(6px)"/>`];
  out.push(k.solidSvg(k.slabOf(PLINTH, 0, HOUSE_Z, P, 6, 0.8), { tone: "mid" }));
  out.push(k.dotsSvg(k.corners(PLINTH, 2).map(([x, y]) => k.iso([x, y, HOUSE_Z], P)), { size: 0.45 }));
  const seams = [16, 30, 52].map((z) => k.sideSeam(HOUSE, z, P, 6)).join("");
  out.push(k.solidSvg(k.slabOf(HOUSE, HOUSE_Z, HOUSE_TOP - HOUSE_Z, P, 6, 1), { tone: "mid", inner: k.lineSvg(seams, { tone: "faint" }) }));
  // vents on the side face (+x): closed slots
  const vents = [];
  for (let i = 0; i < 5; i++) {
    const y0 = HOUSE.y + 8 + i * 5.4;
    vents.push(k.pathOf([[HOUSE.x + HOUSE.w, y0, 20], [HOUSE.x + HOUSE.w, y0 + 2.4, 20], [HOUSE.x + HOUSE.w, y0 + 2.4, 27], [HOUSE.x + HOUSE.w, y0, 27]].map((p) => k.iso(p, P)), true));
  }
  out.push(k.lineSvg(vents.join(""), { tone: "lo" }));
  // name plate on the side face
  out.push(k.lineSvg(k.pathOf([[HOUSE.x + HOUSE.w, HOUSE.y + 9, 40], [HOUSE.x + HOUSE.w, HOUSE.y + 30, 40], [HOUSE.x + HOUSE.w, HOUSE.y + 30, 45], [HOUSE.x + HOUSE.w, HOUSE.y + 9, 45]].map((p) => k.iso(p, P)), true), { tone: "faint" }));
  // top: screws and the cartridge collar
  out.push(k.dotsSvg(k.corners(HOUSE, 4).map(([x, y]) => k.iso([x, y, HOUSE_TOP], P)), { size: 0.45 }));
  const collar = { x: CART.x - 3, y: CART.y - 3, w: CART.w + 6, d: CART.d + 6, r: 2.4 };
  out.push(k.solidSvg(k.slabOf(collar, HOUSE_TOP, COLLAR_TOP - HOUSE_TOP, P, 4, 0.5), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(CART, -0.6), COLLAR_TOP, P, 3), { tone: "lo" }));
  out.push(k.dotsSvg([[collar.x + 1.6, collar.y + 1.6], [collar.x + collar.w - 1.6, collar.y + collar.d - 1.6]].map(([x, y]) => k.iso([x, y, COLLAR_TOP], P)), { size: 0.4 }));
  // the reader collar for the query card, beside the cartridge
  out.push(k.solidSvg(k.slabOf(READER, HOUSE_TOP, COLLAR_TOP - HOUSE_TOP, P, 4, 0.5), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline({ x: CARD.x - 0.4, y: CARD.y - 0.4, w: CARD.w + 0.8, d: CARD.d + 0.8, r: 0.3 }, COLLAR_TOP, P, 2), { tone: "lo" }));
  out.push(k.dotsSvg([[READER.x + 1.4, READER.y + 1.4], [READER.x + READER.w - 1.4, READER.y + READER.d - 1.4]].map(([x, y]) => k.iso([x, y, COLLAR_TOP], P)), { size: 0.4 }));
  // the face: judge lamp, five expert lights, a name plate
  out.push(`<path class="iso-fill" d="${k.sideRing([-24, FACE_Y + 0.1, 57], 2.4, "y", P, 20)}"/>`);
  out.push(k.lineSvg(k.sideRing([-24, FACE_Y + 0.1, 57], 2.4, "y", P, 20), { tone: "mid" }));
  out.push(k.lineSvg(k.sideRing([-24, FACE_Y + 0.1, 57], 1.5, "y", P, 16), { tone: "lo" }));
  out.push(k.lineSvg(faceRect(k, P, -18, 18, EXPERT_LEDS.z - 3, EXPERT_LEDS.z + 3, FACE_Y), { tone: "lo" }));
  for (const x of EXPERT_LEDS.xs) out.push(k.lineSvg(k.sideRing([x, FACE_Y + 0.05, EXPERT_LEDS.z], 1.5, "y", P, 14), { tone: "lo" }));
  out.push(k.lineSvg(faceRect(k, P, -12, 12, 42, 46.5, FACE_Y), { tone: "faint" }));
  [43.4, 45.1].forEach((z, i) => out.push(k.lineSvg(k.segment([-9.6, FACE_Y, z], [i ? 2 : 9.6, FACE_Y, z], P), { tone: "lo", free: true })));
  out.push(k.dotsSvg([k.iso([-10.8, FACE_Y, 44.25], P), k.iso([10.8, FACE_Y, 44.25], P)], { size: 0.35 }));
  return out.join("");
}

export function lampSvg(k, P, on) {
  return `<path class="iso-line" data-tone="${on ? "lit" : "faint"}" d="${k.sideRing([-24, FACE_Y + 0.2, 57], 0.8, "y", P, 12)}" style="stroke-width:${on ? 1.4 : 0.6}"/>`;
}

export function expertLedsSvg(k, P, selected) {
  return selected < 0 ? "" : `<path class="iso-line" data-tone="lit" d="${k.sideRing([EXPERT_LEDS.xs[selected], FACE_Y + 0.1, EXPERT_LEDS.z], 0.7, "y", P, 10)}" style="stroke-width:1.4"/>`;
}

export function counterText(k, P, key, value) {
  const c = COUNTERS[key];
  const fy = METER.y + METER.d;
  const text = String(Math.max(0, Math.round(value))).padStart(c.digits, "0").slice(-c.digits);
  const inner = c.w - 2;
  return text
    .split("")
    .map((digit, i) => {
      const x = c.x + 1 + (inner * (i + 0.5)) / c.digits;
      return k.faceTextSvg(k.sideMatrix([x, fy + 0.1], COUNTERS.z0 + 1.6, P, "left"), digit, { size: 3.6, tone: "hi", anchor: "middle" });
    })
    .join("");
}

// The cartridge, with its bottom at z; only the part above the collar is drawn.
export function cartridgeSvg(k, P, z) {
  const top = z + CART.h;
  const from = Math.max(z, COLLAR_TOP);
  if (top - from < 0.2) return "";
  const ribs = [3, 4.6, 6.2].map((d) => top - d).filter((rz) => rz > from + 0.3).map((rz) => k.sideSeam(CART, rz, P, 3)).join("");
  const label = top - 9 > from + 1 ? faceRect(k, P, CART.x + 3, CART.x + CART.w - 3, Math.max(from + 1, top - 19), top - 9, CART.y + CART.d) : "";
  return (
    k.solidSvg(k.slabOf(CART, from, top - from, P, 3, 0.5), { tone: "hi", crease: "lo", inner: k.lineSvg(ribs, { tone: "lo" }) }) +
    (label ? k.lineSvg(label, { tone: "lo" }) : "") +
    k.lineSvg(k.planOutline(k.insetPlan(CART, 2), top, P, 3), { tone: "faint" })
  );
}

// The query card, its bottom at z; only the part above the reader is drawn. Five punch
// positions run across its face, one per expert; the punched one is the expert this query needs.
export function cardSvg(k, P, z, expert) {
  const top = z + CARD.h;
  const from = Math.max(z, COLLAR_TOP);
  if (top - from < 0.2) return "";
  const fy = CARD.y + CARD.d;
  const out = [k.solidSvg(k.slabOf({ x: CARD.x, y: CARD.y, w: CARD.w, d: CARD.d, r: 0.3 }, from, top - from, P, 1), { tone: "hi", crease: "none" })];
  const rows = [top - 3, top - 5.4];
  const holes = [];
  for (let i = 0; i < 5; i++) {
    const x = CARD.x + 2.6 + i * 2.2;
    for (const [r, rz] of rows.entries()) if (rz > from + 0.6) holes.push({ at: k.iso([x, fy, rz], P), on: r === 0 && i === expert });
  }
  out.push(k.dotsSvg(holes.filter((h) => !h.on).map((h) => h.at), { size: 0.32, tone: "lo" }));
  out.push(k.dotsSvg(holes.filter((h) => h.on).map((h) => h.at), { size: 0.8, tone: "hi" }));
  if (top - 9 > from + 0.6) [top - 8, top - 9.6].forEach((rz, i) => {
    if (rz > from + 0.6) out.push(k.lineSvg(k.segment([CARD.x + 2.4, fy, rz], [CARD.x + (i ? 8 : 11.6), fy, rz], P), { tone: "lo", free: true }));
  });
  return out.join("");
}

// ---------- token meter ----------
const postPlan = (key) => ({ x: POSTS[key].x - POSTS.half, y: POSTS[key].y - POSTS.half, w: POSTS.half * 2, d: POSTS.half * 2, r: 0 });
export const sliderZ = (tokens) => POSTS.z0 + tokens / POSTS.perUnit;

export function meterSvg(k, P) {
  const out = [`<path class="iso-halo" d="${k.haloOf(METER, 0, 0.1, P)}" style="filter:blur(5px)"/>`];
  out.push(k.solidSvg(k.slabOf(METER, 0, METER.h, P, 4, 0.6), { tone: "mid", inner: k.lineSvg(k.sideSeam(METER, 1, P, 4), { tone: "faint" }) }));
  const fy = METER.y + METER.d;
  for (const key of ["in", "out"]) {
    const c = COUNTERS[key];
    out.push(k.lineSvg(faceRect(k, P, c.x, c.x + c.w, COUNTERS.z0, COUNTERS.z1, fy), { tone: "lo" }));
    const dividers = [];
    for (let i = 1; i < c.digits; i++) {
      const x = c.x + 1 + ((c.w - 2) * i) / c.digits;
      dividers.push(k.segment([x, fy, COUNTERS.z0], [x, fy, COUNTERS.z1], P));
    }
    out.push(k.lineSvg(dividers.join(""), { tone: "faint" }));
  }
  out.push(k.dotsSvg(k.corners(METER, 2).map(([x, y]) => k.iso([x, y, METER.h], P)), { size: 0.45 }));
  // posts with a tick ruler on the side face: a minor tick every 1,000 tokens, a major every 5,000
  for (const key of ["in", "out"]) {
    const plan = postPlan(key);
    out.push(k.solidSvg(k.slabOf({ ...plan, x: plan.x - 1.2, y: plan.y - 1.2, w: plan.w + 2.4, d: plan.d + 2.4, r: 0.8 }, METER.h, 1.2, P, 2), { tone: "mid" }));
    out.push(k.solidSvg(k.slabOf(plan, METER.h, POSTS.z1 - METER.h, P), { tone: "mid" }));
    const x1 = plan.x + plan.w;
    const yf = plan.y + plan.d;
    const minor = [];
    const major = [];
    for (let tokens = 0, i = 0; sliderZ(tokens) <= POSTS.z1 - 1; tokens += 1000, i++) {
      const z = sliderZ(tokens);
      (i % 5 === 0 ? major : minor).push(k.segment([x1, yf, z], [x1, yf - (i % 5 === 0 ? 3.2 : 1.6), z], P));
    }
    out.push(k.lineSvg(minor.join(""), { tone: "lo" }), k.lineSvg(major.join(""), { tone: "mid" }));
    out.push(k.solidSvg(k.slabOf({ ...plan, x: plan.x - 0.8, y: plan.y - 0.8, w: plan.w + 1.6, d: plan.d + 1.6, r: 0.6 }, POSTS.z1, 1.6, P, 2, 0.3), { tone: "mid" }));
    out.push(k.dotsSvg([k.iso([POSTS[key].x, POSTS[key].y, POSTS.z1 + 1.6], P)], { size: 0.45 }));
  }
  return out.join("");
}

// A carriage riding on the front face of a post, built at z = 0; move it up to sliderZ(tokens).
export function sliderSvg(k, P, key) {
  const plan = postPlan(key);
  const c = { x: plan.x - 0.6, y: plan.y + plan.d, w: plan.w + 1.2, d: 1.4, r: 0.3 };
  const fy = c.y + c.d;
  return (
    k.solidSvg(k.slabOf(c, -1.4, 2.8, P, 1), { tone: "hi", crease: "lo" }) +
    k.lineSvg(k.segment([c.x, fy, 0], [c.x + c.w, fy, 0], P), { tone: "lo" }) +
    k.dotsSvg([k.iso([c.x + 1, fy, 0.9], P), k.iso([c.x + c.w - 1, fy, 0.9], P)], { size: 0.3 })
  );
}

// ---------- turret ----------
const toolAt = (index, theta) => {
  const phi = (theta + index * 72) * rad;
  return [TURRET.cx + TURRET.toolR * Math.sin(phi), TURRET.cy + TURRET.toolR * Math.cos(phi)];
};

// Five tip shapes, each 2.4 tall, so every expert stamps at the same height.
const TIPS = [
  [[2.8, 2.4]],
  [[2, 1], [1.3, 0.8], [0.6, 0.6]],
  [[2.2, 0.6], [2.7, 1.2], [2.2, 0.6]],
  [[1.1, 2.4]],
  [[3, 1], [1.2, 1.4]],
];

function toolSvg(k, P, index, x, y, drop, lit) {
  const out = [];
  const z = (v) => v - drop;
  const tone = lit ? "hi" : "mid";
  const stack = TIPS[index];
  const height = stack.reduce((sum, [, h]) => sum + h, 0);
  let zz = z(TOOL.shank[0]) - height;
  for (const [r, h] of stack.slice().reverse()) {
    out.push(k.solidSvg(k.cylinder(x, y, r, zz, h, P, 18), { tone, crease: lit ? "lo" : "faint", lit }));
    zz += h;
  }
  out.push(k.solidSvg(k.cylinder(x, y, 1.5, z(TOOL.shank[0]), TOOL.shank[1] - TOOL.shank[0], P, 16), { tone, crease: "none", lit }));
  out.push(k.solidSvg(k.cylinder(x, y, 3.2, z(TOOL.collar[0]), TOOL.collar[1] - TOOL.collar[0], P, 22), { tone: "mid" }));
  out.push(k.lineSvg(k.knurl(x, y, 3.2, z(TOOL.collar[0]), z(TOOL.collar[1]), 16, P), { tone: "lo" }));
  return out.join("");
}

export function turretSvg(k, P, theta, selected, drop) {
  const tools = [0, 1, 2, 3, 4].map((index) => ({ index, at: toolAt(index, theta) }));
  tools.sort((a, b) => k.depthOf([a.at[0], a.at[1], 0], P) - k.depthOf([b.at[0], b.at[1], 0], P));
  const out = tools.map(({ index, at }) => toolSvg(k, P, index, at[0], at[1], index === selected ? drop : 0, index === selected));
  const { cx, cy } = TURRET;
  out.push(k.solidSvg(k.cylinder(cx, cy, TURRET.r, TURRET.disc[0], TURRET.disc[1] - TURRET.disc[0], P, 72, 0.7), { tone: "mid" }));
  const ticks = k.radialTicks(cx, cy, TURRET.r - 1, 60, 12, TURRET.disc[1], [1.1, 2.4], P, -theta * rad);
  out.push(k.lineSvg(ticks.minor, { tone: "lo" }), k.lineSvg(ticks.major, { tone: "mid" }));
  out.push(k.lineSvg(k.ring(cx, cy, TURRET.r - 4.6, TURRET.disc[1], P, 56), { tone: "faint" }));
  out.push(k.dotsSvg([0, 1, 2, 3, 4].map((i) => toolAt(i, theta)).map(([x, y]) => k.iso([cx + (x - cx) * 0.62, cy + (y - cy) * 0.62, TURRET.disc[1]], P)), { size: 0.45 }));
  out.push(k.solidSvg(k.cylinder(cx, cy, 4.4, TURRET.hub[0], TURRET.hub[1] - TURRET.hub[0], P, 28), { tone: "mid" }));
  const arm = { x: -4, y: FACE_Y, w: 8, d: cy + 4.4 - FACE_Y, r: 1.6 };
  out.push(k.solidSvg(k.slabOf(arm, TURRET.arm[0], TURRET.arm[1] - TURRET.arm[0], P, 4, 0.5), { tone: "mid", inner: k.lineSvg(k.sideSeam(arm, TURRET.arm[0] + 1.5, P, 4), { tone: "faint" }) }));
  out.push(k.dotsSvg([k.iso([cx, cy, TURRET.arm[1]], P), k.iso([cx, FACE_Y + 3, TURRET.arm[1]], P)], { size: 0.45 }));
  out.push(k.lineSvg(k.ring(cx, cy, 2, TURRET.arm[1], P, 16), { tone: "lo" }));
  // index pointer on the arm: marks the work position
  out.push(k.lineSvg(k.lineOnTop([0, cy + 2], [0, cy + 4.4], TURRET.arm[1], P), { tone: "hi" }));
  return out.join("");
}

// ---------- belts and trays ----------
export function beltSvg(k, P, x0, x1) {
  const plan = { x: x0, y: LANE.y, w: x1 - x0, d: LANE.d, r: 1.5 };
  return k.solidSvg(k.slabOf(plan, 0, BELT_Z, P, 3), { tone: "mid", inner: k.lineSvg(k.sideSeam(plan, 1.6, P, 3), { tone: "faint" }) }) + k.lineSvg(k.planOutline(k.insetPlan(plan, 1.2), BELT_Z, P, 3), { tone: "lo" });
}

export function slatsSvg(k, P, x0, x1, offset) {
  const slats = [];
  const gap = 5;
  for (let x = x0 + 2.5 + (((offset % gap) + gap) % gap); x < x1 - 2; x += gap) slats.push(k.lineOnTop([x, LANE.y + 1.2], [x, LANE.y + LANE.d - 1.2], BELT_Z, P));
  return k.lineSvg(slats.join(""), { tone: "faint" });
}

export function traySvg(k, P, plan, pockets) {
  const out = [k.solidSvg(k.slabOf(plan, 0, BELT_Z, P, 4, 0.5), { tone: "mid" })];
  out.push(k.lineSvg(pockets.map((p) => k.planOutline(p, BELT_Z, P, 3)).join(""), { tone: "faint" }));
  out.push(k.dotsSvg(k.corners(plan, 2.2).map(([x, y]) => k.iso([x, y, BELT_Z], P)), { size: 0.4 }));
  return out.join("");
}

export const pocketOf = (x, piece) => ({ x: x - piece.w / 2 - 1, y: LANE.mid - piece.d / 2 - 1, w: piece.w + 2, d: piece.d + 2, r: 0.8 });

// ---------- truth side ----------
export function legsSvg(k, P, y) {
  const out = [];
  const xs = Object.values(HOPPERS).flatMap((hx) => [hx - 7.6, hx + 7.6]);
  for (const x of xs) {
    out.push(k.solidSvg(k.cylinder(x, y, 2.2, 0, 1.2, P, 16), { tone: "lo" }));
    out.push(k.solidSvg(k.cylinder(x, y, 1.2, 1.2, HOPPER.z0 - 1.2, P, 14), { tone: "mid", crease: "none" }));
  }
  return out.join("");
}

export function hopperSvg(k, P, source) {
  const hx = HOPPERS[source];
  const body = { x: hx - HOPPER.half, y: HOPPER.y, w: HOPPER.half * 2, d: HOPPER.d, r: 2 };
  const out = [];
  out.push(k.solidSvg(k.slabOf(body, HOPPER.z0, HOPPER.z1 - HOPPER.z0, P, 4, 0.6), { tone: "mid", inner: k.lineSvg(k.sideSeam(body, HOPPER.z0 + 3, P, 4), { tone: "faint" }) }));
  const top = HOPPER.z1;
  const well = k.insetPlan(body, 2);
  out.push(k.lineSvg(k.planOutline(well, top, P, 3), { tone: "lo" }));
  // what is in the hopper, seen from above
  const marks = [];
  if (source === "static") {
    for (const dy of [-4, 0, 4]) marks.push(k.lineOnTop([well.x, LANE.mid + dy], [well.x + well.w, LANE.mid + dy], top, P));
  } else if (source === "api") {
    for (const [dx, dy] of [[-3.6, -3.6], [3.6, -3.6], [-3.6, 3.6], [3.6, 3.6]]) marks.push(k.planOutline({ x: hx + dx - 2.4, y: LANE.mid + dy - 2.4, w: 4.8, d: 4.8, r: 0.5 }, top, P, 2));
  } else {
    const frame = { x: hx - 5.5, y: LANE.mid - 5.5, w: 11, d: 11, r: 0.6 };
    marks.push(k.planOutline(frame, top, P, 2));
    marks.push(k.onTop([[frame.x, LANE.mid + 3], [hx - 2, LANE.mid - 1], [hx + 0.6, LANE.mid + 1.4], [hx + 3, LANE.mid - 2.4], [frame.x + frame.w, LANE.mid + 1]], top, P));
  }
  out.push(k.lineSvg(marks.join(""), { tone: "faint" }));
  out.push(k.dotsSvg(k.corners(body, 1.4).map(([x, y]) => k.iso([x, y, top], P)), { size: 0.4 }));
  // the on/off slot on the front face; the lever rides in it
  out.push(k.lineSvg(faceRect(k, P, hx - 1, hx + 1, HOPPER.z0 + 3, HOPPER.z1 - 3, HOPPER.y + HOPPER.d), { tone: "lo" }));
  return out.join("");
}

export function neckSvg(k, P, source) {
  const hx = HOPPERS[source];
  const neck = { x: hx - 4, y: LANE.mid - 4, w: 8, d: 8, r: 1 };
  return k.solidSvg(k.slabOf(neck, HOPPER.neck[0], HOPPER.neck[1] - HOPPER.neck[0], P, 2, 0.3), { tone: "mid" });
}

// The gate under a hopper's neck, built closed; open by translating +x.
export function gateSvg(k, P, source) {
  const hx = HOPPERS[source];
  const plate = { x: hx - 5, y: LANE.mid - 5, w: 10, d: 10, r: 0.8 };
  return k.solidSvg(k.slabOf(plate, HOPPER.gate, HOPPER.neck[0] - HOPPER.gate, P, 2, 0.3), { tone: "mid" }) + k.dotsSvg([k.iso([hx + 3.6, LANE.mid, HOPPER.neck[0]], P)], { size: 0.4 });
}

// The lever on a hopper's front face, built at the bottom of its slot (off); on moves it up.
export const LEVER_TRAVEL = 8;
export function leverSvg(k, P, source) {
  const hx = HOPPERS[source];
  const plan = { x: hx - 2.2, y: HOPPER.y + HOPPER.d, w: 4.4, d: 1.6, r: 0.5 };
  return k.solidSvg(k.slabOf(plan, HOPPER.z0 + 3.4, 3.2, P, 2, 0.3), { tone: "hi", crease: "lo" });
}

// Ground-truth and response pieces, built at x = 0, z = 0 in their lane.
export function pieceSvg(k, P, kind) {
  const p = PIECES[kind];
  const plan = { x: -p.w / 2, y: LANE.mid - p.d / 2, w: p.w, d: p.d, r: kind === "api" ? 1 : 0.6 };
  const out = [k.solidSvg(k.slabOf(plan, 0, p.h, P, 2, 0.35), { tone: "hi", crease: "lo" })];
  const top = p.h;
  if (kind === "static" || kind === "response") {
    const rows = kind === "static" ? [-4.4, -1.6, 1.2, 4] : [-3.4, -0.6, 2.2];
    const lengths = kind === "static" ? [5.6, 4.2, 5, 3.2] : [11, 8.6, 10];
    rows.forEach((dy, i) => out.push(k.lineSvg(k.lineOnTop([plan.x + 1.6, LANE.mid + dy], [plan.x + 1.6 + lengths[i], LANE.mid + dy], top, P), { tone: "lo", free: true })));
  } else if (kind === "api") {
    out.push(k.lineSvg(k.planOutline(k.insetPlan(plan, 1.6), top, P, 2), { tone: "faint" }));
    out.push(k.dotsSvg([k.iso([-1.4, LANE.mid, top], P), k.iso([1.4, LANE.mid, top], P)], { size: 0.45, tone: "mid" }));
  } else {
    const frame = k.insetPlan(plan, 1.4);
    out.push(k.lineSvg(k.planOutline(frame, top, P, 2), { tone: "lo" }));
    out.push(k.lineSvg(k.onTop([[frame.x, LANE.mid + 2.6], [frame.x + 2.4, LANE.mid - 0.8], [frame.x + 4.2, LANE.mid + 1.2], [frame.x + 5.6, LANE.mid - 2.4], [frame.x + frame.w, LANE.mid + 2]], top, P), { tone: "lo" }));
    out.push(k.dotsSvg([k.iso([frame.x + frame.w - 1.8, LANE.mid - 3, top], P)], { size: 0.5, tone: "mid" }));
  }
  return out.join("");
}

// ---------- response side ----------
export function botSvg(k, P) {
  const plan = { x: BOT.x, y: BOT.y, w: BOT.w, d: BOT.d, r: BOT.r };
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, 0, 0.1, P)}" style="filter:blur(5px)"/>`];
  const seams = [10, 34].map((z) => k.sideSeam(plan, z, P, 4)).join("");
  out.push(k.solidSvg(k.slabOf(plan, 0, BOT.h, P, 4, 0.8), { tone: "mid", inner: k.lineSvg(seams, { tone: "faint" }) }));
  // the bot's face on the front: two eyes and a speaker slot
  const fy = BOT.y + BOT.d;
  for (const ex of [BOT.x + 7.5, BOT.x + 16.5]) {
    out.push(`<path class="iso-fill" d="${k.sideRing([ex, fy + 0.05, 26], 2.6, "y", P, 22)}"/>`);
    out.push(k.lineSvg(k.sideRing([ex, fy + 0.05, 26], 2.6, "y", P, 22), { tone: "mid" }));
    out.push(k.dotsSvg([k.iso([ex, fy + 0.1, 26], P)], { size: 0.8, tone: "hi" }));
  }
  out.push(k.lineSvg(faceRect(k, P, BOT.x + 6, BOT.x + BOT.w - 6, 17, 19.2, fy), { tone: "lo" }));
  // top grille and antenna
  out.push(k.dotsSvg(k.dotGrid(BOT.x + 5, BOT.y + 6, 6, 4, 2.6, BOT.h, P), { size: 0.4, tone: "lo" }));
  out.push(k.solidSvg(k.cylinder(BOT.x + 17, BOT.y + 21, 2.6, BOT.h, 1.6, P, 20), { tone: "mid" }));
  out.push(k.solidSvg(k.cylinder(BOT.x + 17, BOT.y + 21, 0.7, BOT.h + 1.6, 9, P, 10), { tone: "mid", crease: "none" }));
  out.push(k.solidSvg(k.cylinder(BOT.x + 17, BOT.y + 21, 1.5, BOT.h + 10.6, 1.6, P, 14), { tone: "hi" }));
  // side vents on the +x face
  const vents = [];
  for (let i = 0; i < 4; i++) {
    const y0 = BOT.y + 6 + i * 5;
    vents.push(k.pathOf([[BOT.x + BOT.w, y0, 14], [BOT.x + BOT.w, y0 + 2.2, 14], [BOT.x + BOT.w, y0 + 2.2, 30], [BOT.x + BOT.w, y0, 30]].map((p) => k.iso(p, P)), true));
  }
  out.push(k.lineSvg(vents.join(""), { tone: "lo" }));
  return out.join("");
}

// ---------- verdict ----------
export function anvilSvg(k, P) {
  return (
    k.solidSvg(k.slabOf(ANVIL, 0, ANVIL.h, P, 3, 0.5), { tone: "mid" }) +
    k.lineSvg(k.planOutline(k.insetPlan(ANVIL, 1.4), ANVIL.h, P, 3), { tone: "faint" }) +
    k.dotsSvg(k.corners(ANVIL, 0.9).map(([x, y]) => k.iso([x, y, ANVIL.h], P)), { size: 0.35 })
  );
}

// The magazine lid over the back of the anvil, on two cheeks; blank tickets slide out under it.
export function lidSvg(k, P) {
  const out = [];
  for (const x of [LID.x, LID.x + LID.w - 1]) out.push(k.solidSvg(k.slabOf({ x, y: LID.y, w: 1, d: LID.d, r: 0.2 }, ANVIL.h, LID.z0 - ANVIL.h, P, 1), { tone: "mid", crease: "none" }));
  out.push(k.solidSvg(k.slabOf(LID, LID.z0, LID.z1 - LID.z0, P, 3, 0.4), { tone: "mid" }));
  out.push(k.dotsSvg([[LID.x + 1.8, LID.y + 1.8], [LID.x + LID.w - 1.8, LID.y + 1.8], [LID.x + 1.8, LID.y + LID.d - 1.8], [LID.x + LID.w - 1.8, LID.y + LID.d - 1.8]].map(([x, y]) => k.iso([x, y, LID.z1], P)), { size: 0.4 }));
  out.push(k.lineSvg(k.lineOnTop([LID.x + 3.4, LID.y + LID.d / 2], [LID.x + LID.w - 3.4, LID.y + LID.d / 2], LID.z1, P), { tone: "lo", free: true }));
  return out.join("");
}

export function outTraySvg(k, P) {
  return (
    k.solidSvg(k.slabOf(OUT_TRAY, 0, OUT_TRAY.h, P, 4, 0.5), { tone: "mid" }) +
    k.lineSvg(k.planOutline(k.insetPlan(OUT_TRAY, 2), OUT_TRAY.h, P, 3), { tone: "faint" }) +
    k.dotsSvg(k.corners(OUT_TRAY, 1).map(([x, y]) => k.iso([x, y, OUT_TRAY.h], P)), { size: 0.35 })
  );
}

// A ticket built at (0, 0, 0); four fixed fields, filled once stamped.
export function ticketSvg(k, P, stamped, lit) {
  const plan = { x: -TICKET.w / 2, y: -TICKET.d / 2, w: TICKET.w, d: TICKET.d, r: 0.4 };
  const out = [k.solidSvg(k.slabOf(plan, 0, TICKET.h, P, 2), { tone: "hi", crease: "none", lit })];
  const fields = [
    { x: -4, y: -3, w: 3.6, d: 2.2 },
    { x: 0.4, y: -3, w: 3.6, d: 2.2 },
    { x: -4, y: -0.2, w: 8, d: 1.4 },
    { x: -4, y: 1.8, w: 8, d: 1.4 },
  ].map((f) => ({ ...f, r: 0.2 }));
  out.push(k.lineSvg(fields.map((f) => k.planOutline(f, TICKET.h, P, 1)).join(""), { tone: "lo" }));
  if (stamped) {
    const marks = [
      k.lineOnTop([-3.4, -1.9], [-1.2, -1.9], TICKET.h, P),
      k.lineOnTop([1, -1.9], [3, -1.9], TICKET.h, P),
      k.lineOnTop([-3.4, 0.5], [2, 0.5], TICKET.h, P),
      k.lineOnTop([-3.4, 2.5], [-0.6, 2.5], TICKET.h, P),
    ];
    out.push(k.lineSvg(marks.join(""), { tone: "hi", free: true }));
  }
  return out.join("");
}
