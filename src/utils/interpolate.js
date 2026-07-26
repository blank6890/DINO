/**
 * Linearly blend two position buffers of equal length.
 * Used for morphing between consecutive fold states.
 *
 * @param {Float32Array} from
 * @param {Float32Array} to
 * @param {number} t - 0..1 raw progress (easing applied by caller)
 * @param {Float32Array} [out] - optional reuse buffer
 */
export function lerpPositions(from, to, t, out) {
  const result = out ?? new Float32Array(from.length);
  for (let i = 0; i < from.length; i++) {
    result[i] = from[i] + (to[i] - from[i]) * t;
  }
  return result;
}

/**
 * Copy positions at a settled step (no transition in progress).
 */
export function copyPositions(source, out) {
  const result = out ?? new Float32Array(source.length);
  result.set(source);
  return result;
}
