/**
 * PLACEHOLDER CRANE FOLD SHAPES
 * ─────────────────────────────
 * We do NOT have scanned morph-target data from a real folded crane mesh.
 * These 6 states are procedurally generated for an (SEGMENTS+1)^2-vertex grid
 * that shares ONE fixed triangle topology across every step (see
 * PAPER_INDICES in paperMesh.js). They suggest the *sequence* of a crane
 * (flat → diagonals → kite → bird base → wings → stylized crane) but are
 * NOT anatomically accurate origami geometry.
 *
 * BUGFIX HISTORY (see debug session):
 * 1. Earlier versions reshaped vertices using hard *absolute-position*
 *    thresholds (`if (z > 0.5) ...`). Because mesh topology connects each
 *    grid cell to its immediate row/col neighbors, a threshold catching one
 *    vertex but not its next-door neighbor stretched a triangle across two
 *    very different final positions — visible as sharp spikes/blades.
 * 2. The first fix (index-based, continuous blend over only 5 columns) killed
 *    the spikes but over-smoothed the shape into a single wedge/sail — 5
 *    control points isn't enough resolution to carve a distinct tail, wing
 *    crease, neck, and head out of one continuous surface.
 *
 * This version keeps the index-based approach (still spike-free, still
 * mirror-symmetric by construction) but (a) raises mesh resolution via
 * SEGMENTS in paperMesh.js, and (b) drives the shape from continuous profile
 * *functions* of a normalized column position `u` (0 = tail, 1 = head)
 * instead of a handful of flat control points, so there's room for a real
 * tail taper, a wing crease, a narrowed neck, and a distinct head.
 */

import { SEGMENTS } from './paperMesh.js';

const GRID_SIZE = SEGMENTS + 1;

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

/** Gaussian bump centered at `center` with the given `width`. */
function bump(u, center, width) {
  const d = (u - center) / width;
  return Math.exp(-d * d);
}

/**
 * Continuous profile functions along the tail(u=0) -> head(u=1) spine,
 * evaluated at fold progress `t` (0 = flat sheet, 1 = finished crane).
 */
function profileAt(u, t) {
  // Spine height: low at the tail, rises through the body, peaks at the head.
  const finishedHeight =
    0.06 +
    0.18 * bump(u, 0.28, 0.22) + // gentle body rise
    0.55 * bump(u, 0.92, 0.1); // head lift
  const baseY = lerp(0, finishedHeight, t);

  // Spine depth (z): tail stretches back, head stretches forward, with a
  // slight forward dip right at the tip to suggest a bent head/beak.
  const finishedZ =
    lerp(-1.3, 0.95, u) - 0.12 * bump(u, 0.97, 0.05);
  const z = lerp(lerp(-1, 1, u), finishedZ, t);

  // Half-width: narrow tail, wide wing root/body, narrow neck, tiny head.
  const finishedHalfWidth =
    0.04 +
    0.9 * bump(u, 0.32, 0.16) +
    0.05 * bump(u, 0.92, 0.08);
  const halfWidth = lerp(1, finishedHalfWidth, t);

  // Wing lift: how much the outer edge rises above the spine at this column
  // (0 away from the wing root — tail, neck, and head stay flat/thin).
  const finishedWingLift = 0.65 * bump(u, 0.3, 0.14);
  const wingLift = lerp(0, finishedWingLift, t);

  // Wing sweep: how much the outer edge pulls backward (toward the tail) as
  // it spreads — same falloff region as the wing lift.
  const finishedWingSweep = 0.4 * bump(u, 0.3, 0.16);
  const wingSweep = lerp(0, finishedWingSweep, t);

  return { baseY, z, halfWidth, wingLift, wingSweep };
}

/**
 * Builds the position buffer for a given fold progress `t` (0..1).
 * Smooth by construction along both row and col, so no two mesh-adjacent
 * vertices can be pulled sharply apart (no spikes) — while still having
 * enough resolution (see SEGMENTS) to read as a tail/body/wing/neck/head
 * silhouette rather than a single wedge.
 */
function buildShape(t) {
  const positions = new Float32Array(GRID_SIZE * GRID_SIZE * 3);

  for (let row = 0; row < GRID_SIZE; row++) {
    const rowOffset = (row / (GRID_SIZE - 1)) * 2 - 1; // -1 (left) .. 1 (right)
    const absOffset = Math.abs(rowOffset);

    for (let col = 0; col < GRID_SIZE; col++) {
      const u = col / (GRID_SIZE - 1); // 0 (tail) .. 1 (head)
      const { baseY, z, halfWidth, wingLift, wingSweep } = profileAt(u, t);

      const idx = row * GRID_SIZE + col;
      positions[idx * 3] = rowOffset * halfWidth;
      positions[idx * 3 + 1] = baseY + absOffset * wingLift;
      positions[idx * 3 + 2] = z - absOffset * wingSweep;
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

/** Step 5 — Finished crane: tail taper, swept wing crease, raised head. */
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
