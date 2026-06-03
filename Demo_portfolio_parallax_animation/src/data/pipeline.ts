export type LabelSide = "up" | "down" | "left" | "right";

/** Scroll progress 0–1 along infinity path */
export type PipelineStep = {
  title: string;
  /** Dot on SVG centerline (viewBox px) — calibrated to INFINITY_PATH_D */
  onPath: { x: number; y: number };
  /** Path parameter 0–1 (disambiguates figure-8; matches scroll order along path) */
  atHint: number;
  /** Label anchor (viewBox px) */
  anchor: { x: number; y: number };
  side: LabelSide;
};

export const pipelineHeadline = {
  label: "Delivery Pipeline",
  title: "From idea to production — with vision AI built in",
  subtitle: "Scroll — the line traces each stage of how I ship software.",
};

/**
 * Clockwise along INFINITY_PATH_D from top of right lobe.
 * Left-lobe steps are ordered by increasing atHint (path goes up then down).
 */
export const pipelineSteps: PipelineStep[] = [
  {
    title: "Discovery & Scope",
    onPath: { x: 537, y: 138 },
    atHint: 0.167,
    anchor: { x: 562, y: 38 },
    side: "up",
  },
  {
    title: "Architecture",
    onPath: { x: 557, y: 155 },
    atHint: 0.189,
    anchor: { x: 662, y: 128 },
    side: "right",
  },
  {
    title: "Full-Stack Build",
    onPath: { x: 580, y: 218 },
    atHint: 0.248,
    anchor: { x: 672, y: 218 },
    side: "right",
  },
  {
    title: "Vision AI Integration",
    onPath: { x: 540, y: 299 },
    atHint: 0.329,
    anchor: { x: 672, y: 312 },
    side: "right",
  },
  {
    title: "QA & Performance",
    onPath: { x: 435, y: 296 },
    atHint: 0.426,
    anchor: { x: 400, y: 408 },
    side: "down",
  },
  {
    title: "Long-term Support",
    onPath: { x: 248, y: 150 },
    atHint: 0.684,
    anchor: { x: 118, y: 128 },
    side: "left",
  },
  {
    title: "Monitor & Iterate",
    onPath: { x: 220, y: 218 },
    atHint: 0.748,
    anchor: { x: 118, y: 218 },
    side: "left",
  },
  {
    title: "Deploy & CI/CD",
    onPath: { x: 236, y: 275 },
    atHint: 0.8,
    anchor: { x: 128, y: 312 },
    side: "left",
  },
];

export const INFINITY_PATH_D =
  "M 400 220 C 400 95, 580 95, 580 220 C 580 345, 400 345, 400 220 C 400 95, 220 95, 220 220 C 220 345, 400 345, 400 220";

export const PIPELINE_VIEWBOX = { w: 800, h: 440 };
