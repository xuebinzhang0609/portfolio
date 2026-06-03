import * as THREE from "three";
import { pipelineSteps, PIPELINE_VIEWBOX } from "@/data/pipeline";
import {
  getCenterlinePoint3D,
  getPointAtPathT,
  projectWorldToViewBox,
  type PipelineProjection,
} from "@/utils/infinityCurve";

export type PipelineStepDebug = {
  title: string;
  atHint: number;
  calibratedT: number;
  side: string;
  onPath: { x: number; y: number };
  onPathDelta: { x: number; y: number; dist: number };
  anchor: { x: number; y: number };
  centerline2d: { x: number; y: number };
  spine3dLocal: { x: number; y: number; z: number };
  marker3dLocal: { x: number; y: number; z: number };
  marker3dWorld: { x: number; y: number; z: number } | null;
  projectedDot: { x: number; y: number } | null;
  /** Projected dot vs flat SVG path (expect small when 3D group has no tilt) */
  deltaSpineToDot: { x: number; y: number; dist: number } | null;
  /** Projected dot vs marker mesh re-projected (expect ~0) */
  deltaMarkerToDot: { x: number; y: number; dist: number } | null;
  labelPct: { lx: string; ly: string } | null;
};

export type PipelineDebugReport = {
  ts: string;
  mode: "webgl" | "svg";
  flags: {
    showWebGL: boolean;
    webglFailed: boolean;
    stageVisible: boolean;
    prefersReducedMotion: boolean;
    isMobile: boolean;
  };
  viewport: { innerWidth: number; innerHeight: number };
  viewBox: typeof PIPELINE_VIEWBOX;
  scrollProgress: number;
  activeIndex: number;
  centerlinePathLength: number;
  steps: PipelineStepDebug[];
};

let lastReport: PipelineDebugReport | null = null;
let lastLogMs = 0;
let dumpedAtScrollEnd = false;
const LOG_INTERVAL_MS = 2000;

export function isPipelineDebugEnabled(): boolean {
  if (typeof window === "undefined") return false;
  if (!import.meta.env.DEV) return false;
  const q = new URLSearchParams(window.location.search);
  return (
    q.has("pipelineDebug") ||
    localStorage.getItem("pipeline-debug") === "1"
  );
}

export function dumpPipelineDebug(): string {
  return lastReport
    ? JSON.stringify(lastReport, null, 2)
    : "No pipeline debug report yet. Open #pipeline with ?pipelineDebug=1 and wait ~2s.";
}

export function getLastPipelineDebugReport(): PipelineDebugReport | null {
  return lastReport;
}

const _world = new THREE.Vector3();

export function buildPipelineDebugReport(options: {
  mode: "webgl" | "svg";
  stepT: number[];
  projection?: PipelineProjection;
  markers?: (THREE.Object3D | null)[];
  camera?: THREE.Camera;
  scrollProgress: number;
  activeIndex: number;
  centerlinePathLength: number;
  flags: PipelineDebugReport["flags"];
}): PipelineDebugReport {
  const { stepT, projection, markers, camera, mode } = options;
  const _proj = new THREE.Vector3();

  const steps: PipelineStepDebug[] = pipelineSteps.map((step, i) => {
    const t = stepT[i] ?? step.atHint;
    const spine3 = getCenterlinePoint3D(t);
    const marker3 = getCenterlinePoint3D(t);

    const centerline2d = getPointAtPathT(t);

    let marker3dWorld: PipelineStepDebug["marker3dWorld"] = null;
    const marker = markers?.[i];
    if (marker) {
      marker.getWorldPosition(_world);
      marker3dWorld = {
        x: round(_world.x),
        y: round(_world.y),
        z: round(_world.z),
      };
    }

    const projectedDot = projection?.dots[i]
      ? { x: round(projection.dots[i].x), y: round(projection.dots[i].y) }
      : null;

    const onPathDelta = {
      x: round(centerline2d.x - step.onPath.x),
      y: round(centerline2d.y - step.onPath.y),
      dist: round(
        Math.hypot(centerline2d.x - step.onPath.x, centerline2d.y - step.onPath.y)
      ),
    };

    let deltaSpineToDot: PipelineStepDebug["deltaSpineToDot"] = null;
    if (projectedDot) {
      const dx = projectedDot.x - centerline2d.x;
      const dy = projectedDot.y - centerline2d.y;
      deltaSpineToDot = {
        x: round(dx),
        y: round(dy),
        dist: round(Math.hypot(dx, dy)),
      };
    }

    let deltaMarkerToDot: PipelineStepDebug["deltaMarkerToDot"] = null;
    if (projectedDot && marker && camera) {
      const fromMarker = projectWorldToViewBox(
        camera,
        marker.getWorldPosition(_proj)
      );
      const dx = projectedDot.x - fromMarker.x;
      const dy = projectedDot.y - fromMarker.y;
      deltaMarkerToDot = {
        x: round(dx),
        y: round(dy),
        dist: round(Math.hypot(dx, dy)),
      };
    }

    return {
      title: step.title,
      atHint: step.atHint,
      calibratedT: round(t),
      side: step.side,
      onPathDelta,
      onPath: step.onPath,
      anchor: step.anchor,
      centerline2d: { x: round(centerline2d.x), y: round(centerline2d.y) },
      spine3dLocal: {
        x: round(spine3.x),
        y: round(spine3.y),
        z: round(spine3.z),
      },
      marker3dLocal: {
        x: round(marker3.x),
        y: round(marker3.y),
        z: round(marker3.z),
      },
      marker3dWorld,
      projectedDot,
      deltaSpineToDot,
      deltaMarkerToDot,
      labelPct: null,
    };
  });

  return {
    ts: new Date().toISOString(),
    mode,
    flags: options.flags,
    viewport: {
      innerWidth: typeof window !== "undefined" ? window.innerWidth : 0,
      innerHeight: typeof window !== "undefined" ? window.innerHeight : 0,
    },
    viewBox: { ...PIPELINE_VIEWBOX },
    scrollProgress: round(options.scrollProgress),
    activeIndex: options.activeIndex,
    centerlinePathLength: round(options.centerlinePathLength),
    steps,
  };
}

export function logPipelineDebug(
  report: PipelineDebugReport,
  options?: { force?: boolean }
): void {
  if (!isPipelineDebugEnabled()) return;

  const now = Date.now();
  if (!options?.force && now - lastLogMs < LOG_INTERVAL_MS) {
    lastReport = report;
    return;
  }
  lastLogMs = now;
  lastReport = report;

  console.groupCollapsed(
    `%c[pipeline debug] %c${report.mode} %cscroll=${report.scrollProgress} active=${report.activeIndex}`,
    "color:#f5d76e;font-weight:bold",
    "color:#c4a0ff",
    "color:#aaa"
  );
  console.table(
    report.steps.map((s) => ({
      step: s.title,
      atHint: s.atHint,
      calibratedT: s.calibratedT,
      onPathΔ: s.onPathDelta.dist,
      dotX: s.projectedDot?.x ?? "—",
      dotY: s.projectedDot?.y ?? "—",
      flatX: s.centerline2d.x,
      flatY: s.centerline2d.y,
      projVsFlat: s.deltaSpineToDot?.dist ?? "—",
      markerVsProj: s.deltaMarkerToDot?.dist ?? "—",
      anchorX: s.anchor.x,
      anchorY: s.anchor.y,
    }))
  );
  console.log("flags", report.flags);
  console.log("viewport", report.viewport);

  const worst = [...report.steps]
    .filter((s) => s.deltaSpineToDot)
    .sort((a, b) => (b.deltaSpineToDot?.dist ?? 0) - (a.deltaSpineToDot?.dist ?? 0))[0];
  if (worst?.deltaSpineToDot) {
    console.log(
      `Largest spine↔dot gap: "${worst.title}" = ${worst.deltaSpineToDot.dist}px (dot ${worst.projectedDot?.x},${worst.projectedDot?.y} vs spine ${worst.centerline2d.x},${worst.centerline2d.y})`
    );
  }

  if (report.scrollProgress >= 0.98 && !dumpedAtScrollEnd) {
    dumpedAtScrollEnd = true;
    console.log("%c[pipeline debug] SCROLL COMPLETE — full JSON below (also: copy(pipelineDebugDump()))", "color:#f5d76e;font-weight:bold");
    console.log(dumpPipelineDebug());
  } else {
    console.log("Copy full JSON → copy(pipelineDebugDump())");
  }

  console.groupEnd();
}

export function installPipelineDebugConsole(): void {
  if (!isPipelineDebugEnabled() || typeof window === "undefined") return;

  const w = window as Window & { pipelineDebugDump?: () => string };
  w.pipelineDebugDump = dumpPipelineDebug;

  console.info(
    "%c[pipeline debug] enabled",
    "color:#f5d76e;font-weight:bold",
    "\n  URL: ?pipelineDebug=1\n  Or: localStorage.setItem('pipeline-debug','1')\n  Copy: pipelineDebugDump()"
  );
}

function round(n: number, d = 2): number {
  return Math.round(n * 10 ** d) / 10 ** d;
}
