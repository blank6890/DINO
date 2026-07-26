/**
 * PLACEHOLDER CRANE FOLD SHAPES
 * ─────────────────────────────
 * We do NOT have scanned morph-target data from a real folded crane mesh.
 * These 6 states are procedurally generated from a subdivided square sheet
 * using axis-angle vertex transforms. They suggest the *sequence* of a crane
 * (flat → diagonals → kite → bird base → wings → stylized crane) but are
 * NOT anatomically accurate origami geometry.
 *
 * Every function returns a Float32Array of length VERTEX_COUNT * 3 with the
 * SAME vertex ordering as createBasePlaneGeometry() in paperMesh.js.
 */

import {
  getFlatPositions,
  foldAlongDiagonal,
  foldAlongVerticalCenter,
  foldAlongHorizontalCenter,
} from './paperMesh.js';

/** Step 0 — Square sheet, flat on the table. */
export function shapeFlatSheet() {
  return getFlatPositions();
}

/**
 * Step 1 — Single diagonal valley fold (corner to corner).
 * One half lifts to ~90° so the fold is visible in 3D (not coplanar).
 * Real origami often creases-and-unfolds here; we keep a raised flap for clarity.
 */
export function shapeDiagonalFold() {
  const positions = getFlatPositions();
  foldAlongDiagonal(positions, Math.PI / 2, false);
  return positions;
}

/**
 * Step 2 — Both diagonals folded; square collapsed to a flat triangle/diamond.
 * Simulates the classic "fold both diagonals" prep step as a flattened kite.
 */
export function shapeDoubleDiagonal() {
  const positions = getFlatPositions();
  foldAlongDiagonal(positions, Math.PI, false);
  // Second diagonal fold on the remaining visible layer
  foldAlongDiagonal(positions, Math.PI, true);
  // Slight squash toward center to read as a layered diamond.
  // BUGFIX: a full Math.PI fold lays every vertex flat back onto y = 0, so
  // `Math.abs(y) * 0.3` was always `0` here — the "layered diamond" rendered
  // as a perfectly flat pancake with no visible thickness. Give it a small,
  // deterministic dome (tallest at the center crease, tapering to 0 at the
  // outer points) so the layered paper is actually visible from any angle.
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i] * 0.85;
    const z = positions[i + 2] * 0.85;
    positions[i] = x;
    positions[i + 2] = z;
    const distFromCenter = Math.sqrt(x * x + z * z);
    positions[i + 1] = Math.max(0, 0.06 * (1 - distFromCenter / 0.85));
  }
  return positions;
}

/**
 * Step 3 — Kite / preliminary base silhouette.
 * Vertical center fold narrows the body; top corner pulled up as future head.
 */
export function shapeKiteBase() {
  const positions = shapeDoubleDiagonal();
  // BUGFIX: only the x<0 side was ever folded here, leaving the other side
  // of the kite at full width — the model was never symmetric left-to-right.
  // Fold both sides in, same as shapeWingFold does one step later.
  foldAlongVerticalCenter(positions, Math.PI * 0.55, true);
  foldAlongVerticalCenter(positions, Math.PI * 0.55, false);

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];

    // Pull top vertices upward to hint at head/neck region (positive Z = "north")
    if (z > 0.3) {
      positions[i + 1] = y + (z - 0.3) * 0.6;
    }
    // Narrow the tail end
    if (z < -0.2) {
      positions[i] = x * 0.6;
      positions[i + 2] = z * 0.8;
    }
  }
  return positions;
}

/**
 * Step 4 — Wing fold: lower flaps rotated outward to suggest spread wings.
 * Horizontal center fold opens wing flaps on left/right.
 */
export function shapeWingFold() {
  const positions = shapeKiteBase();
  foldAlongHorizontalCenter(positions, Math.PI * 0.45, true);
  foldAlongHorizontalCenter(positions, Math.PI * 0.45, false);

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];

    // Extend wing tips outward
    if (Math.abs(x) > 0.4 && z < 0.2) {
      positions[i] = x * 1.4;
      positions[i + 1] = Math.max(y, 0.15);
    }
  }
  return positions;
}

/**
 * Step 5 — Stylized finished crane (prototype placeholder).
 * Head bump, tail taper, wings held outward — recognizable silhouette only.
 */
export function shapeFinishedCrane() {
  const positions = shapeWingFold();

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    let y = positions[i + 1];
    const z = positions[i + 2];

    // Head: highest positive-Z vertex cluster
    if (z > 0.5 && Math.abs(x) < 0.25) {
      positions[i + 1] = y + 0.35;
      positions[i] = x * 0.5;
      positions[i + 2] = z + 0.15;
    }

    // Tail taper
    if (z < -0.4) {
      positions[i] = x * 0.3;
      positions[i + 2] = z * 1.1;
      positions[i + 1] = Math.max(y, 0.05);
    }

    // Wing tips slightly drooped for resting pose
    if (Math.abs(x) > 0.55) {
      positions[i + 1] = Math.max(y - 0.1, 0.05);
    }
  }
  return positions;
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
 * Each entry is a independent Float32Array snapshot.
 */
export const CRANE_POSITIONS = CRANE_SHAPE_GENERATORS.map((fn) => fn());
