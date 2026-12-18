// Live behaviour for the judging workstation. Runs after the kit, model.mjs and parts.mjs are inlined.
// Expects: P, ROOT (the figure's root element).
//
// One run is a fixed timeline; every frame the whole machine is posed from the run and the time
// into it, so the picture is always a pure function of (run, t).
const stage = ROOT.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = ROOT.querySelector("[data-readout]");
const q = (sel) => svg.querySelector(sel);
const parts = {
  countIn: q('[data-part="count-in"]'),
  countOut: q('[data-part="count-out"]'),
  lamp: q('[data-part="lamp"]'),
  leds: q('[data-part="leds"]'),
  sliderIn: q('[data-part="slider-in"]'),
  sliderOut: q('[data-part="slider-out"]'),
  cart: q('[data-part="cart"]'),
  slatsL: q('[data-part="slats-l"]'),
  slatsR: q('[data-part="slats-r"]'),
  ticket: q('[data-part="ticket"]'),
  ticketOld: q('[data-part="ticket-old"]'),
  turret: q('[data-part="turret"]'),
  card: q('[data-part="card"]'),
};
const pieces = Object.fromEntries([...SOURCES, "response"].map((s) => [s, q(`[data-piece="${s}"]`)]));
const gates = Object.fromEntries(SOURCES.map((s) => [s, q(`[data-gate="${s}"]`)]));
const levers = Object.fromEntries(SOURCES.map((s) => [s, q(`[data-lever="${s}"]`)]));
const still = matchMedia("(prefers-reduced-motion: reduce)");

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (u) => {
  const x = clamp(u);
  return x * x * (3 - 2 * x);
};
const span = (t, a, b) => ease((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const at = (x, y, z) => k.translateAlong(P, [x, y, z]);
const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ---------- the timeline of one run ----------
function plan(run) {
  const T = { card: [0, 0.8], cart: [0.8, 1.6], query: [1.6, 2.4], turn: [2.4, 3.8], resp: [3.8, 5.6] };
  const used = SOURCES.filter((s) => run.sources.includes(s));
  T.src = {};
  used.forEach((s, i) => {
    const t0 = 5.6 + i * 1.0;
    T.src[s] = { lever: [t0, t0 + 0.3], gate: [t0 + 0.3, t0 + 0.5], fall: [t0 + 0.5, t0 + 0.85], slide: [t0 + 0.85, t0 + 2.0], close: [t0 + 0.9, t0 + 1.1] };
  });
  const srcEnd = 5.6 + (used.length - 1) * 1.0 + 2.0;
  T.compare = [srcEnd + 0.2, srcEnd + 2.6];
  T.stamp = [T.compare[1], T.compare[1] + 0.8];
  T.hit = T.stamp[0] + 0.3;
  T.eject = [T.stamp[1] + 0.2, T.stamp[1] + 1.6];
  T.end = T.eject[1] + 1.8;
  T.used = used;
  return T;
}

const thetaFor = (expert) => -expert * 72;
function shortest(from, to) {
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return from + d;
}

let caseIndex = 0;
let run = { ...CASES[0] };
let T = plan(run);
let t = 0;
let prev = { theta: 0, inTokens: 0, outTokens: 0, hadTicket: false };
let target = shortest(prev.theta, thetaFor(run.expert));
let touring = !still.matches;
let visible = false;
let frame = 0;
let last = 0;
let idle = 0;

function start(next, keepTour) {
  const pose = poseAt(t);
  prev = { theta: pose.theta, inTokens: pose.inTokens, outTokens: pose.outTokens, hadTicket: t >= T.eject[0] || prev.hadTicket };
  run = next;
  T = plan(run);
  target = shortest(prev.theta, thetaFor(run.expert));
  t = still.matches ? T.end : 0;
  if (!keepTour) {
    touring = false;
    clearTimeout(idle);
    idle = setTimeout(() => {
      touring = !still.matches;
      kick();
    }, 9000);
  }
  shown = {};
  kick();
}

// ---------- pose: everything the frame shows, from (run, t) ----------
function poseAt(t) {
  const p = {};
  // query card: out, then in, then back into the reader at the end
  const hidden = COLLAR_TOP - CARD.h;
  if (t < T.query[0]) p.card = lerp(hidden, CARD.out, span(t, ...T.card));
  else if (t < T.eject[0] + 0.6) p.card = lerp(CARD.out, CARD.in, span(t, ...T.query));
  else p.card = lerp(CARD.in, hidden, span(t, T.eject[0] + 0.6, T.eject[1]));
  // cartridge: pressed in to load the prompt, back up at the end
  p.cart = t < T.eject[0] ? lerp(CART_Z.out, CART_Z.in, span(t, ...T.cart)) : lerp(CART_Z.in, CART_Z.out, span(t, T.eject[1] - 0.5, T.eject[1]));
  p.lamp = p.cart < 47;
  // turret
  p.theta = lerp(prev.theta, target, span(t, ...T.turn));
  p.selected = t >= T.turn[1] - 0.15 && t < T.eject[1] ? run.expert : -1;
  const hover = span(t, T.compare[0], T.compare[0] + 0.3) * (1 - span(t, T.stamp[0], T.stamp[0] + 0.05));
  const down = span(t, T.stamp[0], T.hit) * (1 - span(t, T.hit + 0.15, T.stamp[1]));
  p.drop = Math.max(HOVER_DROP * hover, STAMP_DROP * down);
  // ticket
  p.stamped = t >= T.hit;
  if (t < T.eject[0]) p.ticket = [TICKET_AT.inY + (TICKET_AT.workY - TICKET_AT.inY) * span(t, ...T.card), ANVIL.h];
  else {
    const y = lerp(TICKET_AT.workY, TICKET_AT.trayY, span(t, T.eject[0], T.eject[0] + 1.0));
    const edge = ANVIL.y + ANVIL.d + TICKET.d / 2;
    p.ticket = [y, y < edge ? ANVIL.h : Math.max(TICKET_AT.trayZ, ANVIL.h - (y - edge) * 0.6)];
  }
  p.oldOpacity = prev.hadTicket ? 1 - span(t, 0, 0.6) : 0;
  // pieces
  const fade = 1 - span(t, T.eject[0], T.eject[0] + 0.6);
  p.pieces = {};
  p.levers = {};
  p.gates = {};
  let movedL = 0;
  for (const s of SOURCES) {
    const w = T.src[s];
    if (!w) {
      p.pieces[s] = null;
      p.levers[s] = 0;
      p.gates[s] = 0;
      continue;
    }
    p.levers[s] = span(t, ...w.lever) * (1 - span(t, T.eject[0], T.eject[0] + 0.5));
    p.gates[s] = span(t, ...w.gate) * (1 - span(t, ...w.close));
    const top = HOPPER.gate - PIECES[s].h;
    const u = clamp((t - w.fall[0]) / (w.fall[1] - w.fall[0]));
    const z = lerp(top, BELT_Z, u * u);
    const slide = span(t, ...w.slide);
    const x = lerp(HOPPERS[s], SLOT_L[s], slide);
    movedL += x - HOPPERS[s];
    p.pieces[s] = t < w.fall[0] ? null : { x, z, o: Math.min(clamp((t - w.fall[0]) / 0.12), fade) };
  }
  const rx = lerp(BOT.x + 8, RESPONSE_AT, span(t, ...T.resp));
  p.pieces.response = t < T.resp[0] ? null : { x: rx, z: BELT_Z, o: fade };
  p.slatsL = movedL;
  p.slatsR = rx - (BOT.x + 8);
  // which pieces are being compared
  p.lit = null;
  if (t >= T.compare[0] + 0.3 && t < T.stamp[0]) {
    const step = Math.floor((t - T.compare[0] - 0.3) / 0.35);
    p.lit = step % 2 === 0 ? "response" : T.used[((step - 1) / 2) % T.used.length];
  }
  // tokens
  const steps = stepsOf(run);
  const windowOf = { prompt: T.cart, query: T.query, expert: T.turn, response: T.resp };
  for (const s of T.used) windowOf[s] = T.src[s].slide;
  let inTokens = 0;
  for (const step of steps) if (windowOf[step.name]) inTokens += step.tokens * span(t, ...windowOf[step.name]);
  const reset = 1 - span(t, 0, 0.6);
  p.inTokens = t < 0.6 ? prev.inTokens * reset : inTokens;
  p.outTokens = t < 0.6 ? prev.outTokens * reset : TOKENS.output * span(t, T.hit, T.hit + 0.35);
  // words
  const names = T.used.map((s) => SOURCE_NAMES[s]);
  const truth = names.length === 1 ? names[0] : names.length === 2 ? names.join(" + ") : "static + API + image";
  if (t < T.cart[1]) p.say = "loading the judge prompt";
  else if (t < T.turn[0]) p.say = "reading the query";
  else if (t < T.resp[0]) p.say = `choosing the expert: ${run.expert + 1} of ${EXPERTS}`;
  else if (t < T.src[T.used[0]].lever[0]) p.say = "the bot's response comes in";
  else if (t < T.compare[0]) p.say = `ground truth: ${truth}`;
  else if (t < T.hit) p.say = "comparing the response with the ground truth";
  else p.say = `fixed JSON verdict · ${thousands(tokensIn(run))} tokens in · ${TOKENS.output} out`;
  return p;
}

// ---------- draw: write only what changed ----------
let shown = {};
const changed = (key, value) => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (shown[key] === text) return false;
  shown[key] = text;
  return true;
};
const round = (v) => Math.round(v * 100) / 100;

function draw(p) {
  if (changed("card", [round(p.card), run.expert])) parts.card.innerHTML = cardSvg(k, P, p.card, run.expert);
  if (changed("cart", round(p.cart))) parts.cart.innerHTML = cartridgeSvg(k, P, p.cart);
  if (changed("lamp", p.lamp)) parts.lamp.innerHTML = lampSvg(k, P, p.lamp);
  if (changed("leds", p.selected)) parts.leds.innerHTML = expertLedsSvg(k, P, p.selected);
  if (changed("sin", round(p.inTokens / 50))) parts.sliderIn.setAttribute("transform", at(0, 0, sliderZ(p.inTokens)));
  if (changed("sout", round(p.outTokens))) parts.sliderOut.setAttribute("transform", at(0, 0, sliderZ(p.outTokens)));
  if (changed("turret", [round(p.theta), p.selected, round(p.drop)])) parts.turret.innerHTML = turretSvg(k, P, p.theta, p.selected, p.drop);
  if (changed("stamped", p.stamped)) parts.ticket.innerHTML = ticketSvg(k, P, p.stamped, false);
  if (changed("ticket", p.ticket.map(round))) parts.ticket.setAttribute("transform", at(0, p.ticket[0], p.ticket[1]));
  if (changed("old", round(p.oldOpacity))) {
    parts.ticketOld.setAttribute("transform", at(0, TICKET_AT.trayY, TICKET_AT.trayZ));
    parts.ticketOld.style.opacity = round(p.oldOpacity);
  }
  for (const [s, piece] of Object.entries(p.pieces)) {
    const el = pieces[s];
    const state = piece ? [round(piece.x), round(piece.z), round(piece.o)] : null;
    if (changed(`piece-${s}`, state)) {
      if (!piece) el.style.opacity = 0;
      else {
        el.setAttribute("transform", at(piece.x, 0, piece.z));
        el.style.opacity = piece.o;
      }
    }
    const lit = p.lit === s;
    if (changed(`lit-${s}`, lit)) el.querySelectorAll(".iso-solid").forEach((g, i) => (i === 0 && lit ? g.setAttribute("data-lit", "") : i === 0 && g.removeAttribute("data-lit")));
  }
  for (const s of SOURCES) {
    if (changed(`lever-${s}`, round(p.levers[s]))) levers[s].setAttribute("transform", at(0, 0, LEVER_TRAVEL * p.levers[s]));
    if (changed(`gate-${s}`, round(p.gates[s]))) gates[s].setAttribute("transform", at(8 * p.gates[s], 0, 0));
  }
  if (changed("slatsL", round(p.slatsL % 5))) parts.slatsL.innerHTML = slatsSvg(k, P, BELT_L.x0, BELT_L.x1, p.slatsL);
  if (changed("slatsR", round(p.slatsR % 5))) parts.slatsR.innerHTML = slatsSvg(k, P, BELT_R.x0, BELT_R.x1, p.slatsR);
  if (changed("in", Math.round(p.inTokens))) parts.countIn.innerHTML = counterText(k, P, "in", p.inTokens);
  if (changed("out", Math.round(p.outTokens))) parts.countOut.innerHTML = counterText(k, P, "out", p.outTokens);
  if (changed("say", p.say)) {
    readout.textContent = p.say;
    stage.setAttribute("aria-valuetext", p.say);
  }
}

// ---------- loop ----------
function tick(now) {
  frame = 0;
  const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
  last = now;
  t += dt;
  if (t >= T.end) {
    if (touring) {
      caseIndex = (caseIndex + 1) % CASES.length;
      t = T.end;
      start({ ...CASES[caseIndex] }, true);
      return;
    }
    t = T.end;
    draw(poseAt(t));
    last = 0;
    return;
  }
  draw(poseAt(t));
  kick();
}

function kick() {
  if (still.matches) {
    t = T.end;
    draw(poseAt(t));
    return;
  }
  if (!visible || frame) return;
  if (t >= T.end && !touring) return;
  frame = requestAnimationFrame(tick);
}

// ---------- input ----------
function local(event) {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(svg.getScreenCTM().inverse());
}
const targets = [
  ...SOURCES.map((s) => ({ kind: s, at: iso([HOPPERS[s], HOPPER.y + HOPPER.d / 2, (HOPPER.z0 + HOPPER.z1) / 2], P), r: 18 })),
  { kind: "turret", at: iso([TURRET.cx, TURRET.cy, 30], P), r: 26 },
  { kind: "turret", at: iso([CARD.x + CARD.w / 2, CARD.y, 72], P), r: 14 },
];
function hit(event) {
  const p = local(event);
  let best = null;
  let gap = Infinity;
  for (const target of targets) {
    const d = Math.hypot(target.at[0] - p.x, target.at[1] - p.y);
    if (d < target.r && d < gap) {
      gap = d;
      best = target.kind;
    }
  }
  return best;
}
function toggle(source) {
  const has = run.sources.includes(source);
  if (has && run.sources.length === 1) return;
  const sources = has ? run.sources.filter((s) => s !== source) : [...run.sources, source];
  start({ expert: run.expert, sources });
}
const nextExpert = (by = 1) => start({ expert: (run.expert + by + EXPERTS) % EXPERTS, sources: run.sources.slice() });

stage.addEventListener("click", (event) => {
  const kind = hit(event);
  if (kind === "turret") nextExpert();
  else if (kind) toggle(kind);
});
stage.addEventListener("pointermove", (event) => {
  stage.style.cursor = hit(event) ? "pointer" : "";
});
stage.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const digit = Number(event.key);
  if (digit >= 1 && digit <= EXPERTS) start({ expert: digit - 1, sources: run.sources.slice() });
  else if (key === "s") toggle("static");
  else if (key === "a") toggle("api");
  else if (key === "i") toggle("image");
  else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    caseIndex = (caseIndex + (event.key === "ArrowRight" ? 1 : CASES.length - 1)) % CASES.length;
    start({ ...CASES[caseIndex] });
  } else return;
  event.preventDefault();
});

new IntersectionObserver(
  (entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    last = 0;
    if (visible) kick();
  },
  { rootMargin: "120px 0px" },
).observe(stage);

still.addEventListener("change", () => {
  touring = !still.matches;
  kick();
});

// test hook for captures: jump to a time in the current run
ROOT.judgeSeek = (time, next) => {
  if (next) start(next, true);
  touring = false;
  t = Math.min(time, T.end);
  shown = {};
  draw(poseAt(t));
  return T;
};

draw(poseAt(still.matches ? T.end : 0));
