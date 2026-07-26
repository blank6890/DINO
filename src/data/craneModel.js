/**
 * Hardcoded paper-crane model: 6 simplified fold states.
 *
 * Topology (indices + vertex count) is shared across all steps.
 * Geometry (positions) changes per step — animation interpolates between
 * consecutive snapshots (see upcoming interpolate utility + store).
 */

import { PAPER_INDICES, VERTEX_COUNT } from '../geometry/paperMesh.js';
import { CRANE_POSITIONS } from '../geometry/craneShapes.js';

/** @type {import('../types/origami.js').OrigamiModel} */
export const craneModel = {
  id: 'paper-crane',
  name: 'Paper Crane',
  description:
    'A simplified 6-step crane tutorial using placeholder procedural geometry. ' +
    'Real folded-paper morph targets would replace CRANE_POSITIONS in production.',
  vertexCount: VERTEX_COUNT,
  indices: PAPER_INDICES,
  steps: [
    {
      id: 'crane-1-flat',
      name: 'Flat Sheet',
      instruction: 'Start with a square sheet of paper, color-side down.',
      positions: CRANE_POSITIONS[0],
    },
    {
      id: 'crane-2-diagonal',
      name: 'Diagonal Fold',
      instruction: 'Fold corner to corner along the diagonal. Crease and unfold.',
      positions: CRANE_POSITIONS[1],
    },
    {
      id: 'crane-3-double-diagonal',
      name: 'Double Diagonal',
      instruction: 'Fold both diagonals. Collapse into a flat diamond shape.',
      positions: CRANE_POSITIONS[2],
    },
    {
      id: 'crane-4-kite-base',
      name: 'Kite Base',
      instruction: 'Fold the side corners inward to form a kite / bird base.',
      positions: CRANE_POSITIONS[3],
    },
    {
      id: 'crane-5-wings',
      name: 'Wing Folds',
      instruction: 'Fold the lower flaps outward to form the wings.',
      positions: CRANE_POSITIONS[4],
    },
    {
      id: 'crane-6-finished',
      name: 'Finished Crane',
      instruction: 'Pull the head and tail out. Your crane is complete!',
      positions: CRANE_POSITIONS[5],
    },
  ],
};

/** Default model for the MVP — library would expand this later. */
export const DEFAULT_MODEL = craneModel;
