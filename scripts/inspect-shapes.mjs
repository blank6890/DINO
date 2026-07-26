/**
 * Dev-only sanity check: logs axis-aligned bounds for each fold state.
 * Run: node scripts/inspect-shapes.mjs
 */
import { CRANE_POSITIONS } from '../src/geometry/craneShapes.js';
import { craneModel } from '../src/data/craneModel.js';

function bounds(positions) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (let i = 0; i < positions.length; i += 3) {
    minX = Math.min(minX, positions[i]);
    maxX = Math.max(maxX, positions[i]);
    minY = Math.min(minY, positions[i + 1]);
    maxY = Math.max(maxY, positions[i + 1]);
    minZ = Math.min(minZ, positions[i + 2]);
    maxZ = Math.max(maxZ, positions[i + 2]);
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

console.log(`Model: ${craneModel.name} (${craneModel.vertexCount} vertices, ${craneModel.indices.length / 3} triangles)\n`);

craneModel.steps.forEach((step, i) => {
  const b = bounds(step.positions);
  console.log(`Step ${i + 1}: ${step.name}`);
  console.log(`  X [${b.minX.toFixed(2)}, ${b.maxX.toFixed(2)}]  Y [${b.minY.toFixed(2)}, ${b.maxY.toFixed(2)}]  Z [${b.minZ.toFixed(2)}, ${b.maxZ.toFixed(2)}]`);
  console.log(`  → ${step.instruction}\n`);
});
