// Gobble Run v10 — one palette and one danger mix per stage.
// The farmyard is deliberately the brightest stage: it is the cover
// screenshot, and it has to read at a glance when shrunk to a contact
// sheet. The kitchen keeps its warm reds but is lifted well above the
// muddy darks of the previous version.

export const STAGES = [
  {
    name: 'FARMYARD',
    subtitle: 'ESCAPE THE FARMER — REACH THE FOREST GATE',
    skyTop: '#7ec8f2',
    skyBottom: '#fdf0c0',
    sun: '#ffd94a',
    hillFar: '#9ccb6a',
    hillNear: '#79b34a',
    ground: '#c98f4e',
    groundDark: '#a96f35',
    accent: '#e8703a',
    // Obstacle mix for this stage (weights, picked per spawn).
    spawnWeights: { fence: 5, bale: 3, corn: 4, haystack: 3, fallingBale: 1 },
    spawnGapMinM: 52,
    spawnGapMaxM: 84,
  },
  {
    name: 'THE BARN',
    subtitle: 'MIND THE BALES — THE FARMER IS CLOSE',
    skyTop: '#8a5a34',
    skyBottom: '#d9a05b',
    sun: '#ffe9a8',
    hillFar: '#6e4526',
    hillNear: '#5d3a20',
    ground: '#b98a52',
    groundDark: '#96692f',
    accent: '#d94f30',
    spawnWeights: { fence: 4, bale: 5, corn: 4, haystack: 3, fallingBale: 2 },
    spawnGapMinM: 48,
    spawnGapMaxM: 74,
  },
  {
    name: 'THE KITCHEN',
    subtitle: 'HOT OVENS — DODGE THE CARVING KNIFE',
    skyTop: '#c65a3c',
    skyBottom: '#f2c184',
    sun: '#fff0b0',
    hillFar: '#8a3d28',
    hillNear: '#6e2f1e',
    ground: '#9a6a3f',
    groundDark: '#7d5230',
    accent: '#ffb03a',
    spawnWeights: { fence: 3, bale: 3, oven: 5, pan: 4, corn: 4, haystack: 2, fallingBale: 2 },
    spawnGapMinM: 42,
    spawnGapMaxM: 68,
  },
  {
    name: 'THE FOREST GATE',
    subtitle: 'ALMOST FREE — RUN FOR THE GATE!',
    skyTop: '#5fae6e',
    skyBottom: '#e8f5c8',
    sun: '#fff3a0',
    hillFar: '#3f8a4f',
    hillNear: '#2f7038',
    ground: '#8a6a3f',
    groundDark: '#6e5230',
    accent: '#ffd94a',
    spawnWeights: { fence: 4, bale: 4, corn: 5, haystack: 3, fallingBale: 3 },
    spawnGapMinM: 42,
    spawnGapMaxM: 64,
  },
];

export function stageAt(distanceM) {
  if (distanceM >= 675) return STAGES[3];
  if (distanceM >= 450) return STAGES[2];
  if (distanceM >= 225) return STAGES[1];
  return STAGES[0];
}
