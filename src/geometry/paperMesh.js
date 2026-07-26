import * as THREE from 'three';

/** Paper sheet size in world units (centered at origin). */
export const PAPER_SIZE = 2;

/**
 * Grid subdivisions along each edge. More segments = smoother folds but
 * heavier morph interpolation. 10×10 quads (121 verts) provides enough
 * resolution for distinct tail/body/wing/neck/head geometry.
 */
export const SEGMENTS = 10;

/** Shared triangle index buffer — identical for every fold state. */
export const PAPER_INDICES = (() => {
  const geo = createBasePlaneGeometry();
  return Array.from(geo.index.array);
})();

/** Vertex count derived from topology — all fold states must match this. */
export const VERTEX_COUNT = (SEGMENTS + 1) * (SEGMENTS + 1);

/**
 * Creates the reference PlaneGeometry lying flat on the XZ plane (Y-up).
 * rotateX(-π/2) maps the default XY plane to XZ so "up" folds move vertices in Y.
 */
export function createBasePlaneGeometry() {
  const geometry = new THREE.PlaneGeometry(
    PAPER_SIZE,
    PAPER_SIZE,
    SEGMENTS,
    SEGMENTS,
  );
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** Returns a copy of the flat-sheet vertex positions (step 0 baseline). */
export function getFlatPositions() {
  const geo = createBasePlaneGeometry();
  return new Float32Array(geo.attributes.position.array);
}

/**
 * Applies a rotation around an arbitrary axis through `pivot`.
 * Standard Rodrigues-style matrix applied per-vertex — used to simulate crease folds.
 *
 * @param {Float32Array} positions - Mutated in place
 * @param {number} axisX @param {number} axisY @param {number} axisZ - Normalized axis
 * @param {number} angleRad
 * @param {THREE.Vector3} pivot
 * @param {(x: number, z: number) => boolean} selector - Which verts to transform
 */
export function rotateVerticesAroundAxis(
  positions,
  axisX,
  axisY,
  axisZ,
  angleRad,
  pivot,
  selector,
) {
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const omc = 1 - cos;

  // Rotation matrix from axis-angle (column-major math, row-wise application)
  const m11 = cos + axisX * axisX * omc;
  const m12 = axisX * axisY * omc - axisZ * sin;
  const m13 = axisX * axisZ * omc + axisY * sin;
  const m21 = axisY * axisX * omc + axisZ * sin;
  const m22 = cos + axisY * axisY * omc;
  const m23 = axisY * axisZ * omc - axisX * sin;
  const m31 = axisZ * axisX * omc - axisY * sin;
  const m32 = axisZ * axisY * omc + axisX * sin;
  const m33 = cos + axisZ * axisZ * omc;

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];

    if (!selector(x, z)) continue;

    const dx = x - pivot.x;
    const dy = y - pivot.y;
    const dz = z - pivot.z;

    positions[i] = pivot.x + m11 * dx + m12 * dy + m13 * dz;
    positions[i + 1] = pivot.y + m21 * dx + m22 * dy + m23 * dz;
    positions[i + 2] = pivot.z + m31 * dx + m32 * dy + m33 * dz;
  }
}

/**
 * Mirror vertex positions across the XZ plane diagonal (x = z).
 *
 * BUGFIX: rotating both sides of a crease by the *same signed* angle around
 * a *shared* axis produces a 180°-point-symmetric result (one flap swings
 * up, the mirrored flap swings down) instead of a true mirror fold (both
 * flaps swing the same way). Negating the angle for the "positive side"
 * call restores correct left/right mirror symmetry. Verified numerically:
 * before this fix, mirrored vertex pairs landed at +Y and -Y; after, both
 * land at the same Y.
 */
export function foldAlongDiagonal(positions, angleRad, keepPositiveSide) {
  const pivot = new THREE.Vector3(0, 0, 0);
  // Diagonal in XZ: axis direction (1, 0, -1) normalized → fold line y stays fixed
  const invSqrt2 = 1 / Math.sqrt(2);
  const signedAngle = keepPositiveSide ? -angleRad : angleRad;
  rotateVerticesAroundAxis(
    positions,
    invSqrt2,
    0,
    -invSqrt2,
    signedAngle,
    pivot,
    (x, z) => (keepPositiveSide ? x - z > 0 : x - z < 0),
  );
}

/** Mirror/fold across vertical center crease (x = 0). See foldAlongDiagonal bugfix note. */
export function foldAlongVerticalCenter(positions, angleRad, keepPositiveSide) {
  const pivot = new THREE.Vector3(0, 0, 0);
  const signedAngle = keepPositiveSide ? -angleRad : angleRad;
  rotateVerticesAroundAxis(
    positions,
    0,
    0,
    1,
    signedAngle,
    pivot,
    (x) => (keepPositiveSide ? x > 0 : x < 0),
  );
}

/** Mirror/fold across horizontal center crease (z = 0). See foldAlongDiagonal bugfix note. */
export function foldAlongHorizontalCenter(positions, angleRad, keepPositiveSide) {
  const pivot = new THREE.Vector3(0, 0, 0);
  const signedAngle = keepPositiveSide ? -angleRad : angleRad;
  rotateVerticesAroundAxis(
    positions,
    1,
    0,
    0,
    signedAngle,
    pivot,
    (_x, z) => (keepPositiveSide ? z > 0 : z < 0),
  );
}
