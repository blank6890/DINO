/**
 * PLACEHOLDER CRANE FOLD SHAPES
 * ─────────────────────────────
 * We do NOT have scanned morph-target data from a real folded crane mesh.
 * These 6 states are procedurally generated for a 5×5 (25-vertex) grid that
 * shares ONE fixed triangle topology across every step (see PAPER_INDICES in
 * paperMesh.js). They suggest the *sequence* of a crane (flat → diagonals →
 * kite → bird base → wings → stylized crane) but are NOT anatomically
 * accurate origami geometry.
 *
 * BUGFIX (see debug session): earlier versions of this file reshaped vertices
 * using hard *absolute-position* thresholds (`if (z > 0.5) ...`). Because the
 * mesh topology connects each grid cell to its immediate row/col neighbors,
 * a threshold that caught one vertex but not its next-door neighbor produced
 * a long thin triangle stretched between two very different final positions
 * — visible as sharp spikes/blades jutting out of the finished shape.
 *
 * This version generates every step from ONE continuous function of the
 * vertex's fixed (row, col) grid address, blended by a single progress value
 * `t` (0 = flat sheet, 1 = finished crane). Because every parameter (spine
 * height, half-width, wing lift, wing sweep) varies smoothly across
 * neighboring rows/cols, adjacent-index vertices can never diverge sharply —
 * there is no coordinate threshold left to accidentally split a triangle's
 * corners apart.
 *
 * Column (0..4) walks the tail → body → neck → head axis (asymmetric).
 * Row (0..4) walks the left-wingtip → spine → right-wingtip axis (symmetric).
 */

import { SEGMENTS } from './paperMesh.js';

const GRID_SIZE = SEGMENTS + 1; // 5

/** Per-column control values at t=0 (flat square sheet). */
const FLAT = {
  z: [-1, -0.5, 0, 0.5, 1],
  baseY: [0, 0, 0, 0, 0],
  halfWidth: [1, 1, 1, 1, 1],
  wingLift: [0, 0, 0, 0, 0],
  wingSweep: [0, 0, 0, 0, 0],
};

/** Per-column control values at t=1 (finished crane silhouette). */
const FINISHED = {
  z: [-1.3, -0.5, 0.0, 0.55, 0.85], // tail -> rear body -> wing root -> neck -> head
  baseY: [0.05, 0.1, 0.15, 0.35, 0.55], // rises from tail to head
  halfWidth: [0.05, 0.55, 0.75, 0.15, 0.04], // narrow tail, wide wing root, narrow neck/head
  wingLift: [0.0, 0.5, 0.65, 0.1, 0.0], // wings swept upward at the wing root columns
  wingSweep: [0.0, 0.25, 0.35, 0.05, 0.0], // wings swept backward (toward tail) as they spread
};

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Builds the 25-vertex position buffer for a given fold progress `t` (0..1).
 * Smooth by construction: every value below is a continuous function of
 * (row, col), so no two mesh-adjacent vertices can be pulled apart sharply.
 */
function buildShape(t) {
  const positions = new Float32Array(GRID_SIZE * GRID_SIZE * 3);

  const colZ = FLAT.z.map((v, i) => lerp(v, FINISHED.z[i], t));
  const colBaseY = FLAT.baseY.map((v, i) => lerp(v, FINISHED.baseY[i], t));
  const colHalfWidth = FLAT.halfWidth.map((v, i) => lerp(v, FINISHED.halfWidth[i], t));
  const colWingLift = FLAT.wingLift.map((v, i) => lerp(v, FINISHED.wingLift[i], t));
  const colWingSweep = FLAT.wingSweep.map((v, i) => lerp(v, FINISHED.wingSweep[i], t));

  for (let row = 0; row < GRID_SIZE; row++) {
    const rowOffset = (row - 2) / 2; // -1, -0.5, 0, 0.5, 1 (left -> right)
    const absOffset = Math.abs(rowOffset);

    for (let col = 0; col < GRID_SIZE; col++) {
      const idx = row * GRID_SIZE + col;
      const x = rowOffset * colHalfWidth[col];
      const y = colBaseY[col] + absOffset * colWingLift[col];
      const z = colZ[col] - absOffset * colWingSweep[col];

      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;
    }
  }

  return positions;
}

/** Fold progress for each of the 6 tutorial steps (eased toward the end). */
const STEP_PROGRESS = [0, 0.12, 0.32, 0.58, 0.8, 1.0];

/** Step 0 — Square sheet, flat on the table. */
export function shapeFlatSheet() {
  return buildShape(STEP_PROGRESS[0]);
}

/** Step 1 — Early fold: gentle lift as the first creases go in. */
export function shapeDiagonalFold() {
  return buildShape(STEP_PROGRESS[1]);
}

/** Step 2 — Both diagonals folded; square collapsed toward a diamond. */
export function shapeDoubleDiagonal() {
  return buildShape(STEP_PROGRESS[2]);
}

/** Step 3 — Kite / preliminary base silhouette narrows and lifts. */
export function shapeKiteBase() {
  return buildShape(STEP_PROGRESS[3]);
}

/** Step 4 — Wings spread and sweep back, neck/head starting to rise. */
export function shapeWingFold() {
  return buildShape(STEP_PROGRESS[4]);
}

/** Step 5 — Finished crane: full spine curve, swept wings, raised head. */
export function shapeFinishedCrane() {
  return buildShape(STEP_PROGRESS[5]);
}

/** All shape generators in fold order — used by craneModel.js */
export const CRANE_SHAPE_GENERATORS = [
  shapeFlatSheet,
  shapeDiagonalFold,
  shapeDoubleDiagonal,
  shapeKiteBase,
  shapeWingFold,
  shapeFinishedCrane,
];

/**
 * Precomputed position buffers for all steps (avoids recomputing on every frame).
 * Each entry is an independent Float32Array snapshot.
 */
export const CRANE_POSITIONS = CRANE_SHAPE_GENERATORS.map((fn) => fn());
