import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { svgPathProperties } = require("svg-path-properties");

const INFINITY_PATH_D =
  "M 400 220 C 400 95, 580 95, 580 220 C 580 345, 400 345, 400 220 C 400 95, 220 95, 220 220 C 220 345, 400 345, 400 220";

const steps = [
  ["Discovery & Scope", 537, 138, 0.167],
  ["Architecture", 557, 155, 0.189],
  ["Full-Stack Build", 580, 218, 0.248],
  ["Vision AI Integration", 540, 299, 0.329],
  ["QA & Performance", 435, 296, 0.426],
  ["Long-term Support", 248, 150, 0.684],
  ["Monitor & Iterate", 220, 218, 0.748],
  ["Deploy & CI/CD", 236, 275, 0.8],
];

function circularDelta(a, b) {
  let d = Math.abs(a - b);
  if (d > 0.5) d = 1 - d;
  return d;
}

function samplePath(d, count = 1024) {
  const props = new svgPathProperties(d);
  const len = props.getTotalLength();
  const pts = [];
  for (let i = 0; i <= count; i++) {
    pts.push(props.getPointAtLength((i / count) * len));
  }
  return pts;
}

function pointAt(pts, t) {
  const n = pts.length - 1;
  const f = t * n;
  const i0 = Math.floor(f);
  const i1 = Math.min(i0 + 1, n);
  const f2 = f - i0;
  return {
    x: pts[i0].x * (1 - f2) + pts[i1].x * f2,
    y: pts[i0].y * (1 - f2) + pts[i1].y * f2,
  };
}

function findGlobal(pts, x, y, atHint) {
  const n = pts.length - 1;
  let globalIdx = 0;
  let globalDist = Infinity;
  pts.forEach((p, i) => {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < globalDist) {
      globalDist = d;
      globalIdx = i;
    }
  });
  const tieThreshold = globalDist * 1.35 + 400;
  let pickIdx = globalIdx;
  let pickHintDist = circularDelta(globalIdx / n, atHint);
  pts.forEach((p, i) => {
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d > tieThreshold) return;
    const hintDist = circularDelta(i / n, atHint);
    if (hintDist < pickHintDist) {
      pickHintDist = hintDist;
      pickIdx = i;
    }
  });
  return { t: pickIdx / n, p: pts[pickIdx], dist: Math.sqrt(globalDist) };
}

function findWindow(pts, x, y, atHint, window = 0.14) {
  const n = pts.length - 1;
  let bestIdx = Math.round(atHint * n);
  let bestDist = Infinity;
  pts.forEach((p, i) => {
    const t = i / n;
    if (circularDelta(t, atHint) > window) return;
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  });
  return { t: bestIdx / n, p: pts[bestIdx], dist: Math.sqrt(bestDist) };
}

const pts = samplePath(INFINITY_PATH_D);

console.log("Step                  | atHint | @hint Δ | window t | win Δ | onPath px");
console.log("----------------------|--------|---------|----------|-------|----------");

for (const [name, x, y, hint] of steps) {
  const atHintPt = pointAt(pts, hint);
  const hintDelta = Math.hypot(atHintPt.x - x, atHintPt.y - y);
  const win = findWindow(pts, x, y, hint);
  const glob = findGlobal(pts, x, y, hint);
  console.log(
    `${name.padEnd(21)} | ${hint.toFixed(3)}  | ${hintDelta.toFixed(1).padStart(6)} | ${win.t.toFixed(3)} ${win.dist.toFixed(0).padStart(4)}px | glob ${glob.t.toFixed(3)} ${glob.dist.toFixed(0).padStart(4)}px | (${Math.round(glob.p.x)}, ${Math.round(glob.p.y)})`
  );
}

console.log("\n--- Path order (t 0.40 → 1.0) ---");
for (let i = 410; i <= 1024; i += 40) {
  const t = i / 1024;
  const p = pointAt(pts, t);
  console.log(`  t=${t.toFixed(3)}  (${Math.round(p.x)}, ${Math.round(p.y)})`);
}

console.log("\n--- Suggested pipeline.ts (atHint + onPath on centerline) ---\n");
for (const [name, x, y, hint] of steps) {
  const win = findWindow(pts, x, y, hint, 0.18);
  const p = pointAt(pts, win.t);
  console.log(`  // ${name}`);
  console.log(`  onPath: { x: ${Math.round(p.x)}, y: ${Math.round(p.y)} },`);
  console.log(`  atHint: ${win.t.toFixed(3)},`);
}
