import * as THREE from "three";
import {
  INFINITY_PATH_D,
  PIPELINE_VIEWBOX,
  type LabelSide,
} from "@/data/pipeline";

let pathSamples: { x: number; y: number }[] | null = null;
let curve3d: PiecewiseLinearCurve3 | null = null;

const VB = PIPELINE_VIEWBOX;

/** Follows SVG path exactly — CatmullRom bulges outward on side lobes */
class PiecewiseLinearCurve3 extends THREE.Curve<THREE.Vector3> {
  private readonly points: THREE.Vector3[];

  constructor(points: THREE.Vector3[]) {
    super();
    this.points = points;
  }

  getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const pts = this.points;
    if (!pts.length) return target.set(0, 0, 0);
    const clamped = Math.max(0, Math.min(1, t));
    const f = clamped * (pts.length - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(i0 + 1, pts.length - 1);
    return target.lerpVectors(pts[i0], pts[i1], f - i0);
  }
}

function circularDelta(a: number, b: number): number {
  let d = Math.abs(a - b);
  if (d > 0.5) d = 1 - d;
  return d;
}

/**
 * Map viewBox target → path parameter t.
 * Searches only near atHint so figure-8 crossover picks the correct lobe.
 */
export function findClosestT(
  x: number,
  y: number,
  atHint?: number,
  window = 0.1
): number {
  const samples = ensureSamples();
  if (!samples.length) return atHint ?? 0;

  const n = samples.length - 1;

  if (atHint === undefined) {
    let globalIdx = 0;
    let globalDist = Infinity;
    samples.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < globalDist) {
        globalDist = d;
        globalIdx = i;
      }
    });
    return globalIdx / n;
  }

  let bestIdx = Math.round(atHint * n);
  let bestDist = Infinity;
  samples.forEach((p, i) => {
    const t = i / n;
    if (circularDelta(t, atHint) > window) return;
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  });

  return bestIdx / n;
}

function ensureSamples(): { x: number; y: number }[] {
  if (pathSamples) return pathSamples;
  if (typeof document === "undefined") return [];

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", INFINITY_PATH_D);
  const len = path.getTotalLength();
  const count = 512;
  pathSamples = [];
  for (let i = 0; i <= count; i++) {
    const p = path.getPointAtLength((i / count) * len);
    pathSamples.push({ x: p.x, y: p.y });
  }
  return pathSamples;
}

/** Shared centerline curve (spine of the tube) */
export function getInfinityCurve3D(): PiecewiseLinearCurve3 {
  if (!curve3d) {
    const samples = ensureSamples();
    const scale = 0.0105;
    const points = samples.map(
      (p) =>
        new THREE.Vector3(
          (p.x - VB.w / 2) * scale,
          -(p.y - VB.h / 2) * scale,
          0
        )
    );
    curve3d = new PiecewiseLinearCurve3(points);
  }
  return curve3d;
}

/** SVG fallback: dot already lies on path at calibrated t */
export function refineDotOnTube(dot: { x: number; y: number }): { x: number; y: number } {
  return dot;
}

export function getCenterlinePoint3D(t: number, target = new THREE.Vector3()): THREE.Vector3 {
  return getInfinityCurve3D().getPoint(Math.max(0, Math.min(1, t)), target);
}

const _marker = new THREE.Vector3();
const _inward = new THREE.Vector3();

/**
 * Spine point shifted toward the figure-8 center in XY so markers sit in the
 * visible middle of the tube (not the outer rim) when the ring is tilted.
 */
export function getMarkerPoint3D(t: number, extraInset = 0): THREE.Vector3 {
  const curve = getInfinityCurve3D();
  const p = curve.getPoint(Math.max(0, Math.min(1, t)), _marker);
  _inward.set(-p.x, -p.y, 0);
  const dist = _inward.length();

  if (dist < 0.08) return p.clone();

  const autoInset = 0.038 + Math.min(0.028, dist * 0.022);
  const inset = autoInset + extraInset;
  _inward.multiplyScalar(inset / dist);
  return p.clone().add(_inward);
}

export function buildSvgPathFromPoints(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  const [first, ...rest] = points;
  const fmt = (n: number) => n.toFixed(1);
  return (
    `M ${fmt(first.x)} ${fmt(first.y)}` +
    rest.map((p) => ` L ${fmt(p.x)} ${fmt(p.y)}`).join("")
  );
}

/** 3D tube radius — must match TubeGeometry radius in PipelineInfinityCanvas */
export const TUBE_RADIUS_3D = 0.2;

export type PipelineProjection = {
  /** Projected centerline positions (= gold sphere screen positions) */
  dots: { x: number; y: number }[];
  /** Projected tube-surface positions (connector start points — outer face of tube) */
  surfaceDots: { x: number; y: number }[];
  /** Unit tangent in viewBox space */
  tangents: { x: number; y: number }[];
  centerlineD: string;
};

const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();

export function projectWorldToViewBox(
  camera: THREE.Camera,
  worldPos: THREE.Vector3
): { x: number; y: number } {
  _v.copy(worldPos).project(camera);
  return ndcToViewBox(_v.x, _v.y);
}

/** Project centerline; step dots prefer live marker meshes (matches gold spheres) */
export function projectCenterlineToViewBox(
  camera: THREE.Camera,
  group: THREE.Object3D,
  stepT: number[],
  markers?: (THREE.Object3D | null)[],
  sampleCount = 140
): PipelineProjection {
  const curve = getInfinityCurve3D();
  const centerlineSamples: { x: number; y: number }[] = [];

  for (let i = 0; i <= sampleCount; i++) {
    const t = i / sampleCount;
    curve.getPoint(t, _v);
    group.localToWorld(_v);
    centerlineSamples.push(projectWorldToViewBox(camera, _v));
  }

  const dots: { x: number; y: number }[] = [];
  const surfaceDots: { x: number; y: number }[] = [];
  const tangents: { x: number; y: number }[] = [];
  const epsilon = 0.004;

  const projectT = (t: number) => {
    curve.getPoint(t, _v);
    group.localToWorld(_v);
    return projectWorldToViewBox(camera, _v);
  };

  stepT.forEach((t, i) => {
    const marker = markers?.[i];
    const p =
      marker != null
        ? projectWorldToViewBox(camera, marker.getWorldPosition(_v))
        : projectT(t);
    const pPrev = projectT(Math.max(0, t - epsilon));
    const pNext = projectT(Math.min(1, t + epsilon));
    dots.push(p);
    tangents.push({ x: pNext.x - pPrev.x, y: pNext.y - pPrev.y });

    // Surface dot: tube centerline + TUBE_RADIUS_3D in the radial-outward direction
    // (outward = direction from ring-axis origin toward the curve point, in XY plane)
    curve.getPoint(t, _v2);
    const rLen = Math.sqrt(_v2.x * _v2.x + _v2.y * _v2.y) || 1;
    _v2.x += TUBE_RADIUS_3D * (_v2.x / rLen);
    _v2.y += TUBE_RADIUS_3D * (_v2.y / rLen);
    // z stays the same (offset only in the ring plane)
    group.localToWorld(_v2);
    surfaceDots.push(projectWorldToViewBox(camera, _v2));
  });

  return {
    dots,
    surfaceDots,
    tangents,
    centerlineD: buildSvgPathFromPoints(centerlineSamples),
  };
}

function ndcToViewBox(ndcX: number, ndcY: number): { x: number; y: number } {
  return {
    x: (ndcX * 0.5 + 0.5) * VB.w,
    y: (-ndcY * 0.5 + 0.5) * VB.h,
  };
}

export function getPointAtPathT(
  t: number,
  pathEl?: SVGPathElement | null
): { x: number; y: number } {
  if (pathEl) {
    const len = pathEl.getTotalLength();
    const p = pathEl.getPointAtLength(Math.max(0, Math.min(1, t)) * len);
    return { x: p.x, y: p.y };
  }

  const samples = ensureSamples();
  if (!samples.length) {
    return { x: VB.w / 2, y: VB.h / 2 };
  }
  const clamped = Math.max(0, Math.min(1, t));
  const idx = clamped * (samples.length - 1);
  const i0 = Math.floor(idx);
  const i1 = Math.min(i0 + 1, samples.length - 1);
  const f = idx - i0;
  return {
    x: samples[i0].x * (1 - f) + samples[i1].x * f,
    y: samples[i0].y * (1 - f) + samples[i1].y * f,
  };
}

/** L-shaped connector from centerline dot → label anchor */
export function getConnectorToAnchor(
  dot: { x: number; y: number },
  anchor: { x: number; y: number },
  side: LabelSide
): { d: string; ex: number; ey: number } {
  const ex = anchor.x;
  const ey = anchor.y;

  if (side === "up" || side === "down") {
    const d =
      Math.abs(ex - dot.x) < 1.5
        ? `M ${dot.x} ${dot.y} L ${ex} ${ey}`
        : `M ${dot.x} ${dot.y} L ${dot.x} ${ey} L ${ex} ${ey}`;
    return { d, ex, ey };
  }

  const d =
    Math.abs(ey - dot.y) < 1.5
      ? `M ${dot.x} ${dot.y} L ${ex} ${ey}`
      : `M ${dot.x} ${dot.y} L ${ex} ${dot.y} L ${ex} ${ey}`;
  return { d, ex, ey };
}

/** @deprecated use getInfinityCurve3D */
export function createInfinityCurve3D(): PiecewiseLinearCurve3 {
  return getInfinityCurve3D();
}
