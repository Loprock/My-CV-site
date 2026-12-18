// The judge, as a pure model. The bench in the figure is driven by these numbers only.
//
// Six facts are expected for one test. The ground truth for each comes from the
// product's own APIs (the back row of master blocks). The assistant's answer states
// each fact correctly, states it wrongly, or leaves it out (the front row).
//
//   data fidelity = stated facts that match the truth / facts the answer states
//   completeness  = expected facts the answer states   / facts expected
//   score         = 0.9 x fidelity + 0.1 x completeness   (fidelity-first)
//
// The test, not the judge, owns the pass mark; this figure uses 90.

export const SLOTS = 6;
export const REF = [12, 16, 10, 14, 18, 12];
export const PASS_MARK = 90;
export const WEIGHTS = { fidelity: 0.9, completeness: 0.1 };
export const STATES = ["match", "wrong", "missing"];

export const wrongHeight = (height) => (height + 6 <= 20 ? height + 6 : height - 6);

export function answerHeight(state, slot) {
  if (state === "missing") return 0;
  return state === "wrong" ? wrongHeight(REF[slot]) : REF[slot];
}

export function judge(states, upto = SLOTS) {
  let stated = 0;
  let matched = 0;
  for (let slot = 0; slot < upto; slot++) {
    if (states[slot] === "missing") continue;
    stated++;
    if (states[slot] === "match") matched++;
  }
  const fidelity = stated ? (matched / stated) * 100 : 0;
  const completeness = upto ? (stated / upto) * 100 : 0;
  const score = WEIGHTS.fidelity * fidelity + WEIGHTS.completeness * completeness;
  return { checked: upto, stated, matched, fidelity, completeness, score, pass: upto === SLOTS && score >= PASS_MARK };
}

export const SCENARIOS = [
  ["match", "match", "match", "match", "match", "match"],
  ["match", "match", "wrong", "match", "match", "match"],
  ["match", "match", "match", "match", "missing", "match"],
];
