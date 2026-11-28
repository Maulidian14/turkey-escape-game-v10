// Gobble Run v10 — central tuning numbers.
// Every number that decides how the game feels lives here, so a balance
// change is one edit in one file and nothing else has to move.
// The drift numbers below are the B3 fix from the R3 audit: the kitchen
// and forest drift bonuses were softened so a full sprint in the kitchen
// opens the gap again instead of slowly losing it.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;

export const PX_PER_METER = 28;
export const TOTAL_DISTANCE_M = 900;

// Horizontal world speed, in pixels per second.
export const BASE_SPEED = 300;
export const SPRINT_SPEED = 375;
export const SLOW_SPEED = 210;

// Vertical physics for the turkey.
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -1020;
export const DOUBLE_JUMP_VELOCITY = -920;
export const MAX_JUMPS = 2;

// Where the turkey runs on screen (the world scrolls past it).
export const TURKEY_X = 300;

// Farmer chase tuning. The farmer closes the gap by this drift whenever
// the turkey runs at full speed; sprinting adds (speed - 300) * 0.06.
//   farmyard: full run -2.0, sprint +2.5
//   barn:     full run -3.5, sprint +1.0
//   kitchen:  full run -3.5, sprint +1.0   (was -5.0 / -0.5 in v9)
//   forest:   full run -5.0, sprint -0.5   (was -6.5 / -2.0 in v9)
// A narrow escape stays tense, but a full sprint is never a slow death.
export const FARMER_DRIFT_BASE = 2;
export const FARMER_DRIFT_BONUS = [0, 1.5, 1.5, 3];
export const FARMER_START_GAP = 220;
export const FARMER_CAUGHT_GAP = 18;
export const FARMER_CORNER_GAP = 130;
export const FARMER_CORNER_EXTRA = 8;
export const FARMER_MAX_GAP = 320;

// Rewards that open the gap again.
export const HIDE_GAP_GAIN = 70;
export const CORN_GAP_GAIN = 4;
export const HIDE_SEARCH_SECONDS = 3;

// First-ten-seconds fairness (B3b): the first fence and the first thrown
// knife arrive late enough that a new player has seen the game breathe.
export const FIRST_FENCE_M = 95;
export const FIRST_KNIFE_SECONDS = 5;
// Knives every 8 s, not 6: at 6 s a knife and a ground hazard landed
// on the turkey within the same second too often for any jump timing
// to cover both. Fewer knives, same threat, fairer overlaps.
export const KNIFE_INTERVAL_SECONDS = 8;

export const START_LIVES = 3;
export const INVULNERABLE_SECONDS = 1.6;
export const ESCAPE_LIFE_BONUS = 300;
export const CORN_SCORE = 50;

// Stage boundaries in metres: farmyard, barn, kitchen, forest gate.
export const STAGE_EDGES_M = [0, 225, 450, 675, 900];
export const STAGE_NAMES = ['FARMYARD', 'THE BARN', 'THE KITCHEN', 'THE FOREST GATE'];
export const STAGE_SUBTITLES = [
  'ESCAPE THE FARMER — REACH THE FOREST GATE',
  'MIND THE BALES — THE FARMER IS CLOSE',
  'HOT OVENS — DODGE THE CARVING KNIFE',
  'ALMOST FREE — RUN FOR THE GATE!',
];

export function stageIndexAt(distanceM) {
  if (distanceM >= 675) return 3;
  if (distanceM >= 450) return 2;
  if (distanceM >= 225) return 1;
  return 0;
}
