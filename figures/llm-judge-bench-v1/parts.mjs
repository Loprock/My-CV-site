// Geometry for the LLM-as-a-Judge comparator bench.
//
// Concept: a comparator bench. The back row of master blocks is the ground truth from the
// product's APIs; the front row is the facts in the assistant's answer. A bridge rides two
// rails and carries two plungers, one over each row; a differential dial on the bridge shows
// the gap between them. Two score columns record fidelity and completeness, and a semaphore
// flag rises when the score clears the pass mark.
//
// Parts (about 70 solids):
//   base:      plate, 4 feet (flange + foot), groove, 4 corner screws, ruler strip, label plate
//   rails:     2 rails, 4 end stops with screws, 2 zeroing anvils (flange + body)
//   trays:     2 trays with 6 pockets each and end screws, 6 master blocks, 6 answer blocks
//   bridge:    2 leg carriages, 2 columns, beam, 2 plunger sleeves with collars, thumb wheel,
//              dial (puck, knurled bezel, ticks, hub, crown), needle
//   plungers:  2 x (pad + rod)
//   scores:    base, 2 footings, 2 columns with caps and tick scales, 2 sliders
//   verdict:   post with boss, semaphore arm, counterweight, pivot pin
//
// Every function takes the kit as `k` so the same source runs in the build and in the page.

export const PLATE = { x: -104, y: -68, w: 212, d: 122, r: 8 };
export const PLATE_H = 10;
export const FOOT_H = 5;

export const RAIL = { x0: -92, x1: 60, ys: [-58, -48], w: 5, h: 3 };
export const TRAY_Z = 3;
export const ROW = { ref: -30, ans: 6 };
export const ROW_MID = { ref: -22, ans: 14 };
export const BLOCK = { w: 14, d: 16 };
export const SLOT_X = [-54, -36, -18, 0, 18, 36];
export const PARK = -78;
export const ANVIL_TOP = 17;
export const RAISED = 26;
export const BEAM_Z = 46;
export const BEAM_TOP = 53;
export const DIAL = { y: -6, r: 12, h: 8 };
export const DIAL_TOP = BEAM_TOP + DIAL.h;
export const PER_TURN = 12;

export const SCORE = { x: 80, ys: [-14, -36], w: 8, z0: 9, per: 0.5 };
export const FLAG = { x: 90, y: 16, pivot: [90, 19, 43], len: 22, half: 2.4 };

const byDepth = (k, P, points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

export function blockPlan(row, slot) {
  return { x: SLOT_X[slot] - BLOCK.w / 2, y: ROW[row], w: BLOCK.w, d: BLOCK.d, r: 1 };
}

export function blockSvg(k, P, row, slot, height) {
  if (height < 0.25) return "";
  const plan = blockPlan(row, slot);
  const subject = row === "ans";
  return (
    k.solidSvg(k.slabOf(plan, TRAY_Z, height, P, 3, 0.5), { tone: subject ? "hi" : "mid", crease: subject ? "lo" : "faint" }) +
    k.lineSvg(k.planOutline(k.insetPlan(plan, 2.2), TRAY_Z + height, P, 3), { tone: "faint" }) +
    k.dotsSvg(Array.from({ length: slot + 1 }, (_, i) => k.iso([plan.x + plan.w / 2 + (i - slot / 2) * 1.6, plan.y + plan.d - 4.2, TRAY_Z + height], P)), { size: 0.42, tone: subject ? "hi" : "mid" })
  );
}

export function plateSvg(k, P) {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k, P, k.corners(PLATE, 22))) {
    out.push(k.solidSvg(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(k.solidSvg(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(k.solidSvg(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(k.lineSvg(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(k.dotsSvg(screws.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.5 }));
  // ruler strip along the front edge
  const strip = { x: -92, y: 41, w: 152, d: 6, r: 1 };
  out.push(k.solidSvg(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ticks = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(k.lineSvg(ticks.minor, { tone: "lo" }), k.lineSvg(ticks.major, { tone: "mid" }));
  out.push(k.dotsSvg([k.iso([strip.x + 2, strip.y + 3, 0.6], P), k.iso([strip.x + strip.w - 2, strip.y + 3, 0.6], P)], { size: 0.45 }));
  // label plate
  const label = { x: 72, y: 34, w: 26, d: 11, r: 1.2 };
  out.push(k.solidSvg(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 4), { tone: "faint" }));
  [[5, 21], [8, 17], [11, 14]].forEach(([dx, length]) => {
    out.push(k.lineSvg(k.lineOnTop([label.x + 3.4, label.y + dx - 1.6], [label.x + 3.4 + length * 0.9, label.y + dx - 1.6], 0.8, P), { tone: "lo", free: true }));
  });
  out.push(k.dotsSvg([k.iso([label.x + label.w - 2.6, label.y + 2.6, 0.8], P), k.iso([label.x + label.w - 2.6, label.y + label.d - 2.6, 0.8], P)], { size: 0.4 }));
  return out.join("");
}

export function railSvg(k, P, y) {
  const out = [k.solidSvg(k.slabOf({ x: RAIL.x0, y, w: RAIL.x1 - RAIL.x0, d: RAIL.w, r: 1 }, 0, RAIL.h, P, 3, 0.4), { tone: "mid" })];
  out.push(k.dotsSvg([RAIL.x0 + 6, -18, 24, RAIL.x1 - 6].map((x) => k.iso([x, y + RAIL.w / 2, RAIL.h], P)), { size: 0.4 }));
  return out.join("");
}

export function stopSvg(k, P, end) {
  const x = end === "left" ? RAIL.x0 - 5 : RAIL.x1;
  const y0 = RAIL.ys[0] - 3;
  const d = RAIL.ys[1] + RAIL.w + 3 - y0;
  return (
    k.solidSvg(k.slabOf({ x, y: y0, w: 5, d, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }) +
    k.dotsSvg([y0 + 2.4, y0 + d / 2, y0 + d - 2.4].map((y) => k.iso([x + 2.5, y, 7], P)), { size: 0.45 })
  );
}

export function anvilSvg(k, P, y) {
  return (
    k.solidSvg(k.cylinder(PARK, y, 5.2, 0, 1.6, P, 28), { tone: "lo" }) +
    k.solidSvg(k.cylinder(PARK, y, 3.8, 1.6, ANVIL_TOP - 1.6, P, 28), { tone: "mid" }) +
    k.lineSvg(k.sideArc(PARK, y, 3.8, 6, P, 16), { tone: "faint" }) +
    k.lineSvg(k.ring(PARK, y, 2.4, ANVIL_TOP, P, 20), { tone: "faint" })
  );
}

export function traySvg(k, P, row) {
  const plan = { x: -66, y: ROW[row] - 4, w: 114, d: BLOCK.d + 8, r: 2.5 };
  const out = [k.solidSvg(k.slabOf(plan, 0, TRAY_Z, P, 4, 0.5), { tone: "mid" })];
  out.push(k.lineSvg(SLOT_X.map((_, slot) => k.planOutline(k.insetPlan(blockPlan(row, slot), -1), TRAY_Z, P, 3)).join(""), { tone: "faint" }));
  out.push(k.dotsSvg([plan.x + 3.4, plan.x + plan.w - 3.4].flatMap((x) => [k.iso([x, plan.y + 4, TRAY_Z], P), k.iso([x, plan.y + plan.d - 4, TRAY_Z], P)]), { size: 0.42 }));
  return out.join("");
}

// Bridge pieces are built at x = 0 and moved with translateAlong.
export function legSvg(k, P) {
  const y0 = RAIL.ys[0] - 2;
  const carriage = { x: -10, y: y0, w: 20, d: RAIL.ys[1] + RAIL.w + 2 - y0, r: 1.8 };
  const column = { x: -5, y: y0 + 2, w: 10, d: 10, r: 1.4 };
  const gusset = { x: -4, y: column.y + column.d, w: 8, d: 4, r: 0.8 };
  return (
    `<path class="iso-halo" d="${k.haloOf(k.insetPlan(carriage, 2), RAIL.h, 0.1, P)}" style="filter:blur(3px)"/>` +
    k.solidSvg(k.slabOf(carriage, RAIL.h, 5, P, 3, 0.5), { tone: "mid" }) +
    k.dotsSvg([-7, 7].flatMap((x) => [k.iso([x, carriage.y + 2.2, RAIL.h + 5], P), k.iso([x, carriage.y + carriage.d - 2.2, RAIL.h + 5], P)]), { size: 0.42 }) +
    k.solidSvg(k.slabOf(column, RAIL.h + 5, BEAM_Z - RAIL.h - 5, P, 3, 0.4), { tone: "mid", inner: k.lineSvg(k.sideSeam(column, 22, P, 3), { tone: "faint" }) }) +
    k.solidSvg(k.slabOf(gusset, RAIL.h + 5, 4, P, 2, 0.3), { tone: "mid" }) +
    k.solidSvg(k.slabOf(gusset, BEAM_Z - 6, 6, P, 2, 0.3), { tone: "mid" })
  );
}

export function sleeveSvg(k, P, y) {
  return (
    k.solidSvg(k.cylinder(0, y, 3.6, 30, BEAM_Z - 30, P, 24), { tone: "mid", crease: "none" }) +
    k.lineSvg(k.sideArc(0, y, 3.6, 40, P, 14), { tone: "faint" }) +
    k.solidSvg(k.cylinder(0, y, 4.4, 28, 2, P, 24), { tone: "mid" })
  );
}

export function beamSvg(k, P) {
  const beam = { x: -7, y: RAIL.ys[0], w: 14, d: 88, r: 2 };
  const out = [k.solidSvg(k.slabOf(beam, BEAM_Z, BEAM_TOP - BEAM_Z, P, 4, 0.6), { tone: "mid", inner: k.lineSvg(k.sideSeam(beam, BEAM_Z + 2.4, P, 4), { tone: "faint" }) })];
  out.push(k.lineSvg(k.planOutline({ x: -3.2, y: -36, w: 6.4, d: 18, r: 3 }, BEAM_TOP, P, 6), { tone: "faint" }));
  out.push(k.dotsSvg([-54, -44, 8, 26].map((y) => k.iso([0, y, BEAM_TOP], P)), { size: 0.45 }));
  // thumb wheel that lifts the plungers
  out.push(k.solidSvg(k.cylinder(0, 20, 3.4, BEAM_TOP, 3.4, P, 24), { tone: "mid" }));
  out.push(k.lineSvg(k.knurl(0, 20, 3.4, BEAM_TOP, BEAM_TOP + 3.4, 22, P), { tone: "lo" }));
  // dial gauge, face up
  const [x, y, R] = [0, DIAL.y, DIAL.r];
  out.push(k.solidSvg(k.cylinder(x, y, R + 1.4, BEAM_TOP, 1.6, P, 48), { tone: "mid" }));
  out.push(k.solidSvg(k.cylinder(x, y, R, BEAM_TOP + 1.6, DIAL.h - 1.6, P, 64, 0.7), { tone: "hi", crease: "lo" }));
  out.push(k.lineSvg(k.knurl(x, y, R, DIAL_TOP - 3, DIAL_TOP, 72, P, 0.3), { tone: "lo" }));
  out.push(k.lineSvg(k.sideArc(x, y, R, DIAL_TOP - 3, P, 40), { tone: "faint" }));
  out.push(k.lineSvg(k.ring(x, y, R - 2, DIAL_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, R - 2.6, 48, 4, DIAL_TOP, [1.1, 2.3], P);
  out.push(k.lineSvg(ticks.minor, { tone: "lo" }), k.lineSvg(ticks.major, { tone: "mid" }));
  out.push(k.lineSvg(k.lineOnTop([x, y - R + 2], [x, y - R + 5.2], DIAL_TOP, P), { tone: "hi" }));
  out.push(k.solidSvg(k.slabOf({ x: x + R - 0.6, y: y - 2, w: 3.6, d: 4, r: 1 }, BEAM_TOP + 2.4, 3.6, P, 3), { tone: "mid" }));
  out.push(k.solidSvg(k.slabOf({ x: x + R + 2.6, y: y - 2.8, w: 2, d: 5.6, r: 1 }, BEAM_TOP + 1.8, 4.8, P, 3), { tone: "mid" }));
  return out.join("");
}

export function hubSvg(k, P) {
  return k.lineSvg(k.ring(0, DIAL.y, 1.4, DIAL_TOP, P, 16), { tone: "mid" }) + k.dotsSvg([k.iso([0, DIAL.y, DIAL_TOP], P)], { size: 0.55, tone: "hi" });
}

export function needleD(k, P, bx, turn) {
  const angle = turn * Math.PI * 2;
  const y = DIAL.y;
  const R = DIAL.r;
  return k.lineOnTop([bx - Math.sin(angle) * 2.6, y + Math.cos(angle) * 2.6], [bx + Math.sin(angle) * (R - 3.2), y - Math.cos(angle) * (R - 3.2)], DIAL_TOP + 0.2, P);
}

// A plunger is built with its tip at z = 0, under x = 0.
export function plungerSvg(k, P, y) {
  return (
    k.solidSvg(k.cylinder(0, y, 1.2, 1.4, RAISED, P, 16), { tone: "hi", crease: "none" }) +
    k.solidSvg(k.cylinder(0, y, 2.6, 0, 1.4, P, 20), { tone: "hi", crease: "lo" })
  );
}

export function scoreBaseSvg(k, P) {
  const base = { x: 70, y: -46, w: 30, d: 72, r: 3 };
  const out = [`<path class="iso-halo" d="${k.haloOf(base, 0, 0.1, P)}" style="filter:blur(5px)"/>`];
  out.push(k.solidSvg(k.slabOf(base, 0, 5, P, 6, 0.8), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(base, 2.6), 5, P, 6), { tone: "faint" }));
  out.push(k.dotsSvg(k.corners(base, 4.5).map(([x, y]) => k.iso([x, y, 5], P)), { size: 0.45 }));
  return out.join("");
}

export function columnSvg(k, P, y) {
  const { x, w, z0, per } = SCORE;
  const pad = { x: x - 2, y: y - 2, w: w + 4, d: w + 4, r: 1.5 };
  const column = { x, y, w, d: w, r: 0 };
  const top = z0 + 100 * per;
  const out = [k.solidSvg(k.slabOf(pad, 5, z0 - 5, P, 3, 0.5), { tone: "mid" })];
  out.push(k.solidSvg(k.slabOf(column, z0, top - z0, P, 3, 0.4), { tone: "mid", crease: "none" }));
  const minor = [];
  const major = [];
  for (let s = 0; s <= 100; s += 10) {
    const z = z0 + s * per;
    const long = s % 50 === 0;
    (long ? major : minor).push(k.segment([x + w, y, z], [x + w, y + (long ? 3.6 : 2), z], P));
  }
  out.push(k.lineSvg(minor.join(""), { tone: "lo" }), k.lineSvg(major.join(""), { tone: "mid" }));
  out.push(k.solidSvg(k.slabOf(k.insetPlan(column, -1), top, 2, P, 3, 0.4), { tone: "mid" }));
  return out.join("");
}

// A slider rides the front face of a column; built at z = 0.
export function sliderSvg(k, P, y) {
  const plan = { x: SCORE.x - 0.6, y: y + SCORE.w, w: SCORE.w + 1.2, d: 2.6, r: 0.7 };
  return k.solidSvg(k.slabOf(plan, 0, 3, P, 2, 0.3), { tone: "hi", crease: "lo" }) + k.dotsSvg([k.iso([plan.x + plan.w / 2, plan.y + plan.d, 1.5], P)], { size: 0.4, tone: "hi" });
}

export function flagPostSvg(k, P) {
  const { x, y } = FLAG;
  return (
    k.solidSvg(k.cylinder(x, y, 3.6, 5, 2.6, P, 24), { tone: "mid" }) +
    k.solidSvg(k.cylinder(x, y, 2, 7.6, FLAG.pivot[2] + 3 - 7.6, P, 20), { tone: "mid", crease: "none" }) +
    k.lineSvg(k.sideArc(x, y, 2, 24, P, 12), { tone: "faint" }) +
    k.solidSvg(k.cylinder(x, y, 2.6, FLAG.pivot[2] + 3, 1.6, P, 20), { tone: "mid" })
  );
}

function hull(points) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper = [];
  for (const p of pts.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

// The semaphore arm: a thin plate in the x-z plane that turns about a pin along y.
// theta = 0 lies level (fail); theta > 0 raises it (pass).
export function flagSvg(k, P, theta) {
  const [cx, cy, cz] = FLAG.pivot;
  const u = [Math.cos(theta), 0, Math.sin(theta)];
  const n = [-Math.sin(theta), 0, Math.cos(theta)];
  const at = (s, t, y) => [cx + u[0] * s + n[0] * t, y, cz + u[2] * s + n[2] * t];
  const y0 = cy;
  const y1 = cy + 1.2;
  const s0 = -6;
  const s1 = FLAG.len;
  const h = FLAG.half;
  const front = [at(s0, h * 0.7, y1), at(s1, h, y1), at(s1, -h, y1), at(s0, -h * 0.7, y1)];
  const back = [at(s0, h * 0.7, y0), at(s1, h, y0), at(s1, -h, y0), at(s0, -h * 0.7, y0)];
  const flat = (list) => list.map((p) => k.iso(p, P));
  const cam = k.cameraOf(P);
  const view = [cam.cosA * cam.cosE, cam.sinA * cam.cosE, cam.sinE];
  const faces = [];
  const edge = (a, b, normal, shade) => {
    const dot = normal[0] * view[0] + normal[1] * view[1] + normal[2] * view[2];
    if (dot > 0.02) faces.push(`<path class="${shade === "top" ? "iso-top" : "iso-shade"}"${shade === "top" ? "" : ` data-shade="${shade}"`} d="${k.pathOf(flat([front[a], front[b], back[b], back[a]]), true)}"/>`);
  };
  edge(0, 1, n, n[2] > 0.5 ? "top" : 3);
  edge(2, 3, [-n[0], 0, -n[2]], 0);
  edge(1, 2, u, 1);
  edge(3, 0, [-u[0], 0, -u[2]], 1);
  const outline = k.pathOf(hull(flat([...front, ...back])), true);
  const face = k.pathOf(flat(front), true);
  const stripe = k.pathOf(flat([at(s1 - 7, h, y1 + 0.01), at(s1 - 4.6, h, y1 + 0.01), at(s1 - 4.6, -h, y1 + 0.01), at(s1 - 7, -h, y1 + 0.01)]), true);
  const pin = [cx, y1 + 0.2, cz];
  const weight = [cx - u[0] * 4.6, y1 + 0.3, cz - u[2] * 4.6];
  return (
    `<g class="iso-solid"><path class="iso-fill" d="${outline}"/>${faces.join("")}<path class="iso-shade" data-shade="2" d="${face}"/>` +
    `<path class="iso-line" data-tone="lo" d="${stripe}"/>` +
    `<path class="iso-line iso-crease" data-tone="lo" d="${face}"/><path class="iso-line iso-edge" data-tone="hi" d="${outline}"/></g>` +
    `<path class="iso-fill" d="${k.sideRing(weight, 3, "y", P, 24)}"/><path class="iso-line" data-tone="mid" d="${k.sideRing(weight, 3, "y", P, 24)}"/>` +
    `<path class="iso-line" data-tone="lo" d="${k.sideRing(weight, 1.6, "y", P, 18)}"/>` +
    `<path class="iso-fill" d="${k.sideRing(pin, 1.3, "y", P, 16)}"/><path class="iso-line" data-tone="mid" d="${k.sideRing(pin, 1.3, "y", P, 16)}"/>` +
    k.dotsSvg([k.iso(pin, P)], { size: 0.5, tone: "hi" })
  );
}
