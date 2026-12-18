// Live behaviour for the judge bench. Runs after the kit, model.mjs and parts.mjs are inlined.
// Expects: P, ROOT (the figure's root element).
const stage = ROOT.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = ROOT.querySelector("[data-readout]");
const q = (name) => svg.querySelector(`[data-part="${name}"]`);
const legs = [q("leg")];
const beam = q("beam");
const needle = q("needle");
const bands = { ref: q("band-ref"), ans: q("band-ans") };
const plungers = { ref: q("plunger-ref"), ans: q("plunger-ans") };
const ansBlocks = SLOT_X.map((_, slot) => svg.querySelector(`[data-ans="${slot}"]`));
const sliders = [q("slider-fid"), q("slider-comp")];
const flag = q("flag");
const still = matchMedia("(prefers-reduced-motion: reduce)");

let scenario = 0;
let states = SCENARIOS[0].slice();
let pending = null;
const shown = states.map((state, slot) => ({ h: answerHeight(state, slot), o: state === "missing" ? 0 : 1, drawn: -1 }));
const bridge = { x: PARK };
const tips = { ref: { at: ANVIL_TOP, rate: 0 }, ans: { at: ANVIL_TOP, rate: 0 } };
const scores = [{ at: 0 }, { at: 0 }];
const arm = { at: 0, rate: 0 };
let result = judge(states, 0);
let phase = { name: "zero", t: 0, slot: -1 };
let touring = !still.matches;
let idle = 0;
let visible = false;
let frame = 0;
let last = 0;
let said = "";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const follow = (v, target, dt, seconds) => v + (target - v) * (1 - Math.exp(-dt / seconds));
const spring = (s, target, dt, stiff, drag) => {
  for (let i = 0; i < 4; i++) {
    s.rate += ((target - s.at) * stiff - s.rate * drag) * (dt / 4);
    s.at += s.rate * (dt / 4);
  }
};
const fmt = (v) => String(Math.round(v));
const say = (text) => {
  if (text === said) return;
  said = text;
  readout.textContent = text;
  stage.setAttribute("aria-valuetext", text);
};

function tipTarget(row) {
  const n = phase.name;
  if (n === "zero" || n === "verdict" || (n === "home" && phase.down)) return ANVIL_TOP;
  if ((n === "lower" || n === "read") && phase.slot >= 0) {
    if (row === "ref") return TRAY_Z + REF[phase.slot];
    return TRAY_Z + shown[phase.slot].h * (shown[phase.slot].o > 0.5 ? 1 : 0);
  }
  return RAISED;
}

const settled = (row) => Math.abs(tips[row].at - tipTarget(row)) < 0.05 && Math.abs(tips[row].rate) < 0.2;
const bothSettled = () => settled("ref") && settled("ans");
const raised = () => tips.ref.at > RAISED - 0.4 && tips.ans.at > RAISED - 0.4;

function go(name, extra = {}) {
  phase = { name, t: 0, slot: phase.slot, ...extra };
}

function verdictText(r) {
  return `fidelity ${fmt(r.fidelity)} · completeness ${fmt(r.completeness)} · score ${fmt(r.score)} · ${r.pass ? "pass" : "fail"}`;
}

function step(dt) {
  phase.t += dt;
  const n = phase.name;
  if (n === "zero") {
    if (pending) {
      states = pending;
      pending = null;
    }
    result = judge(states, 0);
    say("zeroing both plungers on the anvils");
    if (phase.t > 1.1 && bothSettled() && shown.every((s, slot) => Math.abs(s.h - answerHeight(states[slot], slot)) < 0.05)) go("lift", { slot: 0 });
  } else if (n === "lift") {
    if (raised()) go("travel");
  } else if (n === "travel") {
    if (Math.abs(bridge.x - SLOT_X[phase.slot]) < 0.05) go("lower");
  } else if (n === "lower") {
    if (phase.t > 0.25 && bothSettled()) {
      const state = states[phase.slot];
      const delta = answerHeight(state, phase.slot) - REF[phase.slot];
      say(`fact ${phase.slot + 1} of ${SLOTS} · ${state === "match" ? "matches the truth" : state === "wrong" ? `off by ${delta > 0 ? "+" : ""}${delta}` : "missing from the answer"}`);
      result = judge(states, phase.slot + 1);
      go("read");
    }
  } else if (n === "read") {
    if (phase.t > (states[phase.slot] === "match" ? 0.55 : 1.1)) go("raise");
  } else if (n === "raise") {
    if (raised()) {
      if (phase.slot < SLOTS - 1) go("travel", { slot: phase.slot + 1 });
      else go("home", { slot: -1 });
    }
  } else if (n === "home") {
    if (!phase.down && Math.abs(bridge.x - PARK) < 0.05) phase.down = true;
    if (phase.down && bothSettled()) {
      result = judge(states, SLOTS);
      go("verdict");
    }
  } else if (n === "verdict") {
    say(verdictText(result));
    if (touring && phase.t > 4.2) {
      scenario = (scenario + 1) % SCENARIOS.length;
      pending = SCENARIOS[scenario].slice();
      go("park");
    }
  } else if (n === "park") {
    if (raised()) go("home2");
  } else if (n === "home2") {
    if (Math.abs(bridge.x - PARK) < 0.05) go("zero", { slot: -1 });
  }
}

function bridgeTarget() {
  const n = phase.name;
  if (n === "travel" || n === "lower" || n === "read" || n === "raise") return SLOT_X[phase.slot];
  if (n === "lift" || n === "park") return bridge.x;
  return PARK;
}

function animate(dt, calm) {
  // answer blocks change only while the bridge is parked on the anvils
  shown.forEach((s, slot) => {
    const want = answerHeight(states[slot], slot);
    const wantO = states[slot] === "missing" ? 0 : 1;
    if (phase.name === "zero" || calm) {
      if (wantO === 0) s.o = calm ? 0 : follow(s.o, 0, dt, 0.18);
      else {
        if (s.o < 0.05 && s.h !== want) s.h = want;
        s.o = calm ? 1 : follow(s.o, 1, dt, 0.18);
      }
      if (wantO === 1 || s.o < 0.05) s.h = calm ? want : follow(s.h, want, dt, 0.22);
      if (Math.abs(s.h - want) < 0.02) s.h = want;
      if (Math.abs(s.o - wantO) < 0.01) s.o = wantO;
    }
  });
  const bx = bridgeTarget();
  bridge.x = calm ? bx : follow(bridge.x, bx, dt, 0.32);
  if (Math.abs(bridge.x - bx) < 0.02) bridge.x = bx;
  for (const row of ["ref", "ans"]) {
    const target = tipTarget(row);
    if (calm) {
      tips[row].at = target;
      tips[row].rate = 0;
    } else spring(tips[row], target, dt, 380, 30);
  }
  const wantScores = [result.fidelity, result.completeness];
  scores.forEach((s, i) => {
    s.at = calm ? wantScores[i] : follow(s.at, wantScores[i], dt, 0.35);
  });
  const wantArm = phase.name === "verdict" && result.pass ? 0.92 : 0;
  if (calm) arm.at = wantArm;
  else spring(arm, wantArm, dt, 60, 9);
}

function place(row) {
  const band = bands[row];
  const el = plungers[row];
  let after = null;
  for (const child of band.children) {
    if (child === el) continue;
    const x = Number(child.dataset.x);
    if (!Number.isNaN(x) && x <= bridge.x + 1) after = child;
  }
  const want = after ? after.nextSibling : band.firstChild;
  if (want !== el) band.insertBefore(el, want);
}

function draw() {
  shown.forEach((s, slot) => {
    const key = Math.round(s.h * 20);
    if (key !== s.drawn) {
      ansBlocks[slot].innerHTML = blockSvg(k, P, "ans", slot, s.h);
      s.drawn = key;
    }
    ansBlocks[slot].setAttribute("opacity", s.o.toFixed(3));
  });
  const move = translateAlong(P, [bridge.x, 0, 0]);
  legs.forEach((leg) => leg.setAttribute("transform", move));
  beam.setAttribute("transform", move);
  for (const row of ["ref", "ans"]) {
    plungers[row].setAttribute("transform", translateAlong(P, [bridge.x, 0, tips[row].at]));
    place(row);
  }
  needle.setAttribute("d", needleD(k, P, bridge.x, (tips.ans.at - tips.ref.at) / PER_TURN));
  sliders.forEach((el, i) => el.setAttribute("transform", translateAlong(P, [0, 0, SCORE.z0 + scores[i].at * SCORE.per - 1.5])));
  flag.innerHTML = flagSvg(k, P, arm.at);
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (calm) finishNow();
  else step(dt);
  animate(dt, calm);
  draw();
  frame = visible && !calm ? requestAnimationFrame(tick) : 0;
}

function finishNow() {
  if (pending) {
    states = pending;
    pending = null;
  }
  result = judge(states, SLOTS);
  phase = { name: "verdict", t: 0, slot: -1 };
  say(verdictText(result));
}

const run = () => {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
};

function rescan(next) {
  pending = next;
  clearTimeout(idle);
  touring = false;
  idle = setTimeout(() => {
    touring = !still.matches;
    run();
  }, 9000);
  if (still.matches) {
    finishNow();
    animate(0, true);
    draw();
    return;
  }
  if (phase.name === "zero") return;
  go("park", { slot: -1 });
  run();
}

function cycle(slot) {
  const base = (pending || states).slice();
  base[slot] = STATES[(STATES.indexOf(base[slot]) + 1) % STATES.length];
  rescan(base);
}

stage.addEventListener("click", (event) => {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const local = point.matrixTransform(svg.getScreenCTM().inverse());
  let best = -1;
  let gap = 20;
  SLOT_X.forEach((x, slot) => {
    const [sx, sy] = iso([x, ROW_MID.ans, TRAY_Z + 8], P);
    const d = Math.hypot(sx - local.x, sy - local.y);
    if (d < gap) {
      gap = d;
      best = slot;
    }
  });
  if (best >= 0) cycle(best);
});

stage.addEventListener("keydown", (event) => {
  const digit = Number(event.key);
  if (digit >= 1 && digit <= SLOTS) {
    event.preventDefault();
    cycle(digit - 1);
  } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    event.preventDefault();
    scenario = (scenario + (event.key === "ArrowRight" ? 1 : SCENARIOS.length - 1)) % SCENARIOS.length;
    rescan(SCENARIOS[scenario].slice());
  }
});

stage.addEventListener("pointermove", (event) => {
  const point = svg.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  const local = point.matrixTransform(svg.getScreenCTM().inverse());
  const near = SLOT_X.some((x) => {
    const [sx, sy] = iso([x, ROW_MID.ans, TRAY_Z + 8], P);
    return Math.hypot(sx - local.x, sy - local.y) < 20;
  });
  stage.style.cursor = near ? "pointer" : "";
});

new IntersectionObserver(
  (entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) run();
  },
  { rootMargin: "120px 0px" },
).observe(stage);

still.addEventListener("change", () => {
  touring = !still.matches;
  run();
});

if (still.matches) finishNow();
animate(0, still.matches);
draw();
