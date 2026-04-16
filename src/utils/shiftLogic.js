/**
 * shiftLogic.js
 * Pure functions implementing circular q-shift on a 2D mesh.
 * Fully testable with no UI dependencies.
 */

/**
 * Returns true if n is a perfect square >= 4
 */
export function isPerfectSquare(n) {
  if (n < 4) return false;
  const s = Math.sqrt(n);
  return Number.isInteger(s);
}

/**
 * Build the initial state: node i holds data value i
 * @param {number} p - total nodes (perfect square)
 * @returns {number[]} array of length p
 */
export function buildInitialData(p) {
  return Array.from({ length: p }, (_, i) => i);
}

/**
 * Perform Stage 1: Row Shift
 * Each node shifts within its row by (q mod sqrt(p)) positions
 * @param {number[]} data - current data array indexed by node position
 * @param {number} p
 * @param {number} q
 * @returns {number[]} new data array after row shift
 */
export function applyRowShift(data, p, q) {
  const side = Math.sqrt(p);
  const rowShift = q % side;
  const result = new Array(p);

  for (let row = 0; row < side; row++) {
    for (let col = 0; col < side; col++) {
      const srcCol = (col - rowShift + side) % side;
      const srcIdx = row * side + srcCol;
      const dstIdx = row * side + col;
      result[dstIdx] = data[srcIdx];
    }
  }
  return result;
}

/**
 * Perform Stage 2: Column Shift
 * Each node shifts within its column by floor(q / sqrt(p)) positions
 * @param {number[]} data - data after row shift
 * @param {number} p
 * @param {number} q
 * @returns {number[]} new data array after column shift
 */
export function applyColShift(data, p, q) {
  const side = Math.sqrt(p);
  const colShift = Math.floor(q / side);
  const result = new Array(p);

  for (let col = 0; col < side; col++) {
    for (let row = 0; row < side; row++) {
      const srcRow = (row - colShift + side) % side;
      const srcIdx = srcRow * side + col;
      const dstIdx = row * side + col;
      result[dstIdx] = data[srcIdx];
    }
  }
  return result;
}

/**
 * Full circular q-shift: returns { after1, after2 }
 */
export function circularShift(p, q) {
  const initial = buildInitialData(p);
  const after1 = applyRowShift(initial, p, q);
  const after2 = applyColShift(after1, p, q);
  return { initial, after1, after2 };
}

/**
 * Complexity calculations
 */
export function getComplexity(p, q) {
  const side = Math.sqrt(p);
  const rowShiftAmt = q % side;
  const colShiftAmt = Math.floor(q / side);
  const meshSteps = rowShiftAmt + colShiftAmt;
  const ringSteps = Math.min(q, p - q);
  return {
    rowShiftAmt,
    colShiftAmt,
    meshSteps,
    ringSteps,
    improvement: ringSteps - meshSteps,
    improvementPct: ringSteps > 0 ? Math.round(((ringSteps - meshSteps) / ringSteps) * 100) : 0,
  };
}

/**
 * Generate row-shift arrow data for animation
 * Returns array of { fromNode, toNode, value } for each data movement
 */
export function getRowShiftArrows(p, q) {
  const side = Math.sqrt(p);
  const rowShift = q % side;
  const arrows = [];
  const initial = buildInitialData(p);

  for (let row = 0; row < side; row++) {
    for (let col = 0; col < side; col++) {
      const srcCol = (col - rowShift + side) % side;
      const fromNode = row * side + srcCol;
      const toNode = row * side + col;
      if (fromNode !== toNode) {
        arrows.push({ fromNode, toNode, value: initial[fromNode] });
      }
    }
  }
  return arrows;
}

/**
 * Generate column-shift arrow data for animation
 */
export function getColShiftArrows(p, q) {
  const side = Math.sqrt(p);
  const colShift = Math.floor(q / side);
  const after1 = applyRowShift(buildInitialData(p), p, q);
  const arrows = [];

  for (let col = 0; col < side; col++) {
    for (let row = 0; row < side; row++) {
      const srcRow = (row - colShift + side) % side;
      const fromNode = srcRow * side + col;
      const toNode = row * side + col;
      if (fromNode !== toNode) {
        arrows.push({ fromNode, toNode, value: after1[fromNode] });
      }
    }
  }
  return arrows;
}
