/**
 * Core data model for the origami tutorial prototype.
 *
 * An OrigamiModel is a fixed-topology mesh whose shape is defined by a
 * sequence of FoldStates. Each FoldState stores a full snapshot of vertex
 * positions (not a delta). Transitions between steps interpolate those
 * positions — there is no cloth/physics simulation.
 */

/** @typedef {Object} FoldState
 * @property {string} id - Stable slug, e.g. "crane-step-3"
 * @property {string} name - Short label shown in the step list
 * @property {string} instruction - One-line fold instruction for the user
 * @property {Float32Array} positions - Flat xyz buffer, length = vertexCount * 3
 */

/** @typedef {Object} OrigamiModel
 * @property {string} id
 * @property {string} name
 * @property {string} description
 * @property {number} vertexCount - Must match every FoldState.positions length / 3
 * @property {number[]} indices - Triangle index buffer (shared across all steps)
 * @property {FoldState[]} steps - Ordered fold states; step[0] is the starting shape
 */

/** @typedef {'idle' | 'transitioning' | 'scrubbing'} PlaybackMode */

/** @typedef {Object} OrigamiSessionState
 * @property {number} currentStep - Index into model.steps (0-based)
 * @property {number} transitionProgress - 0..1 progress within current step transition
 * @property {PlaybackMode} playbackMode
 * @property {boolean} isPlaying
 * @property {number} maxVisitedStep - Highest step the user has reached (for jump rules)
 */

export {};
