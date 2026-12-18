// The judge's run, as a pure model. Every number the figure shows comes from here.
//
// One evaluation call:
//   1. The judge prompt goes in first: it is what makes the model a judge.
//   2. The query is read, and the expert for that kind of query is chosen (its rubric goes in).
//   3. The bot's response goes in, with the ground truth for the test, assembled from up to
//      three sources: static expected values, a live API response, and an image. Any one of
//      them can be used alone, or with the others.
//   4. The judge compares the response with the ground truth and answers in a fixed JSON
//      format: fidelity, completeness, reasons, violations.
//
// Because everything arrives as input and the answer is a small fixed structure, the input
// is large and the output is tiny. Token counts below are illustrative, of the order of the
// real workload (tens of thousands of input tokens per case, a few dozen output tokens).

export const EXPERTS = 5;

export const SOURCES = ["static", "api", "image"];
export const SOURCE_NAMES = { static: "static expected values", api: "API response", image: "image" };

export const TOKENS = {
  prompt: 1200,
  query: 150,
  rubric: 1800,
  response: 2400,
  static: 1500,
  api: 18000,
  image: 1600,
  output: 60,
};

export const CASES = [
  { expert: 1, sources: ["api"] },
  { expert: 3, sources: ["static", "image"] },
  { expert: 4, sources: ["static", "api", "image"] },
];

export function tokensIn(run) {
  return TOKENS.prompt + TOKENS.query + TOKENS.rubric + TOKENS.response + run.sources.reduce((sum, source) => sum + TOKENS[source], 0);
}

// The steps of one run, in order, with the input tokens each one adds.
export function stepsOf(run) {
  const steps = [
    { name: "prompt", tokens: TOKENS.prompt },
    { name: "query", tokens: TOKENS.query },
    { name: "expert", tokens: TOKENS.rubric },
    { name: "response", tokens: TOKENS.response },
  ];
  for (const source of SOURCES) if (run.sources.includes(source)) steps.push({ name: source, tokens: TOKENS[source] });
  steps.push({ name: "compare", tokens: 0 }, { name: "verdict", tokens: 0, out: TOKENS.output });
  return steps;
}
