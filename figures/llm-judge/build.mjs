// Builds the LLM-as-a-Judge workstation figure.
//   node figures/llm-judge/build.mjs            -> llm-judge.html (dark) + site fragment + site script
//   node figures/llm-judge/build.mjs --light    -> llm-judge-light.html
//   add --no-site to write only the standalone page
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import * as M from "./model.mjs";
import * as G from "./parts.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, "..", "..");
const theme = process.argv.includes("--light") ? "light" : "dark";
const WIDTH = 640;
const HEIGHT = 330;

const P = k.fitProjection(
  [
    ...k.boxCorners(G.PLATE, -G.PLATE_H - G.FOOT_H, 0),
    ...k.boxCorners(G.HOUSE, 0, G.HOUSE_TOP),
    [G.CART.x, G.CART.y, G.CART_Z.out + G.CART.h],
    [G.CARD.x + G.CARD.w, G.CARD.y + G.CARD.d, G.CARD.out + G.CARD.h],
    ...k.boxCorners(G.METER, 0, G.POSTS.z1 + 1.6),
    [G.BOT.x + 17, G.BOT.y + 21, G.BOT.h + 12.2],
    [G.HOPPERS.static - 9, G.HOPPER.y, G.HOPPER.z1],
  ],
  WIDTH,
  HEIGHT,
  { pad: 18, azimuth: 60, elevation: 34 },
);

const first = M.CASES[0];
const at = (x, y, z) => k.translateAlong(P, [x, y, z]);
const sourcesByX = [...M.SOURCES].sort((a, b) => G.HOPPERS[a] - G.HOPPERS[b]);
const pockets = M.SOURCES.map((s) => G.pocketOf(G.SLOT_L[s], G.PIECES[s]));

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A judging workstation that stands for an LLM judge. A prompt cartridge plugs into the top and lights the machine. A query card goes into the reader and a turret of five expert tools turns the right one into place. On the left three hoppers, static values, an API response and an image, drop ground-truth pieces onto a belt into the truth tray; on the right a bot pushes its response into the response tray. The expert compares the two and stamps a small ticket with four fixed fields. Two counters show the input tokens running into the tens of thousands and the output staying at a few dozen.",
  body: [
    G.plateSvg(k, P),
    G.meterSvg(k, P),
    `<g data-part="count-in">${G.counterText(k, P, "in", 0)}</g>`,
    `<g data-part="count-out">${G.counterText(k, P, "out", 0)}</g>`,
    `<g data-part="slider-in" transform="${at(0, 0, G.sliderZ(0))}">${G.sliderSvg(k, P, "in")}</g>`,
    `<g data-part="slider-out" transform="${at(0, 0, G.sliderZ(0))}">${G.sliderSvg(k, P, "out")}</g>`,
    G.cabinetSvg(k, P),
    `<g data-part="lamp">${G.lampSvg(k, P, false)}</g>`,
    `<g data-part="leds"></g>`,
    `<g data-part="cart">${G.cartridgeSvg(k, P, G.CART_Z.out)}</g>`,
    `<g data-part="card">${G.cardSvg(k, P, G.CARD.out, first.expert)}</g>`,
    G.legsSvg(k, P, 12.4),
    G.beltSvg(k, P, G.BELT_L.x0, G.BELT_L.x1),
    `<g data-part="slats-l">${G.slatsSvg(k, P, G.BELT_L.x0, G.BELT_L.x1, 0)}</g>`,
    G.traySvg(k, P, G.TRAY_L, pockets),
    G.beltSvg(k, P, G.BELT_R.x0, G.BELT_R.x1),
    `<g data-part="slats-r">${G.slatsSvg(k, P, G.BELT_R.x0, G.BELT_R.x1, 0)}</g>`,
    G.traySvg(k, P, G.TRAY_R, [G.pocketOf(G.RESPONSE_AT, G.PIECES.response)]),
    G.anvilSvg(k, P),
    G.outTraySvg(k, P),
    `<g transform="${at(0.6, G.TICKET_AT.trayY - 0.8, G.OUT_TRAY.h)}">${G.ticketSvg(k, P, true, false)}</g>`,
    `<g transform="${at(-0.4, G.TICKET_AT.trayY + 0.6, G.OUT_TRAY.h + G.TICKET.h)}">${G.ticketSvg(k, P, true, false)}</g>`,
    ...M.SOURCES.map((s) => `<g data-piece="${s}" style="opacity:0">${G.pieceSvg(k, P, s)}</g>`),
    `<g data-piece="response" style="opacity:0">${G.pieceSvg(k, P, "response")}</g>`,
    `<g data-part="ticket-old" style="opacity:0">${G.ticketSvg(k, P, true, false)}</g>`,
    `<g data-part="ticket" transform="${at(0, G.TICKET_AT.inY, G.ANVIL.h)}">${G.ticketSvg(k, P, false, false)}</g>`,
    G.lidSvg(k, P),
    ...sourcesByX.map((s) => `<g data-gate="${s}">${G.gateSvg(k, P, s)}</g>${G.neckSvg(k, P, s)}`),
    G.legsSvg(k, P, 33.6),
    ...sourcesByX.map((s) => G.hopperSvg(k, P, s) + `<g data-lever="${s}">${G.leverSvg(k, P, s)}</g>`),
    G.botSvg(k, P),
    `<g data-part="turret">${G.turretSvg(k, P, 0, -1, 0)}</g>`,
  ],
});

const plate = k.plateHtml({
  fig: "Fig 1",
  title: "LLM-as-a-Judge",
  hint: "Click a hopper or the turret",
  readout: "loading the judge prompt",
  keys: [
    { mark: "lit", label: "The expert chosen for this query" },
    { mark: "raised", label: "Left: ground truth from static values, an API, an image · right: the bot's answer" },
  ],
  caption:
    "One evaluation call as a workstation. The judge prompt goes in first: it is what makes the model a judge. The query is read and the turret brings up the expert for that kind of question, with its rubric. Then the bot's response arrives, with the ground truth for the test, built from static expected values, a live API response or an image, alone or together. The expert compares them and stamps a fixed JSON verdict. Everything goes in as input, so the input is tens of thousands of tokens while the output stays at a few dozen. Token counts are illustrative.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="LLM judge workstation. Keys 1 to 5 choose the expert; S, A and I switch the static, API and image sources; arrows switch examples.">${svg}</div>`,
});

const strip = (file) => readFileSync(join(HERE, file), "utf8").replace(/^export /gm, "").replace(/^import .*$/gm, "");
const kitSource = readFileSync(join(HERE, "..", "kit", "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
const kitNames = [...readFileSync(join(HERE, "..", "kit", "iso-kit.mjs"), "utf8").matchAll(/^export (?:function|const) (\w+)/gm)].map((m) => m[1]);
const script = (rootExpr) =>
  `${kitSource}\nconst k = { ${kitNames.join(", ")} };\n${strip("model.mjs")}\n${strip("parts.mjs")}\nconst P = ${JSON.stringify(P)};\nconst ROOT = ${rootExpr};\nif (ROOT) {\n${readFileSync(join(HERE, "live.js"), "utf8")}\n}\n`;

const name = theme === "light" ? "llm-judge-light.html" : "llm-judge.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "LLM-as-a-Judge", theme, body: plate, script: script("document.querySelector('.iso-figure')"), width: 720 }));
console.log("wrote", name);

if (theme === "dark" && !process.argv.includes("--no-site")) {
  writeFileSync(join(HERE, "fragment.html"), plate);
  const indexFile = join(SITE, "index.html");
  const page = readFileSync(indexFile, "utf8");
  const marked = /(<!-- judge-figure:start -->)[\s\S]*?(<!-- judge-figure:end -->)/;
  if (!marked.test(page)) throw new Error("index.html has no judge-figure markers");
  writeFileSync(indexFile, page.replace(marked, (_, open, close) => `${open}
${plate}
${close}`));
  writeFileSync(join(SITE, "js", "judge-figure.js"), `// Generated by figures/llm-judge/build.mjs. Do not edit by hand.\n${script("document.getElementById('judgeFigure')")}`);
  writeFileSync(join(SITE, "css", "iso.css"), `/* Generated by figures/llm-judge/build.mjs from the anatomy kit (MIT). */\n${k.ISO_CSS}`);
  console.log("wrote fragment.html, js/judge-figure.js, css/iso.css, and the figure into index.html");
}
