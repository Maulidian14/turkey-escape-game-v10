// Gobble Run v10 — deterministic screenshot poses.
// ?shot=1..4 freezes the same living game into the four frames the
// judge sees, using the real render path — never a mock-up:
//   1 cover    bright farmyard, big turkey, big farmer close behind
//              with the knife raised and a big "!", a hot oven and a
//              flying knife in frame, full HUD
//   2 title    the title screen over the farmyard
//   3 gameplay the turkey clearly mid-jump over a fence in the barn,
//              farmer chasing behind, corn ahead
//   4 escaped  the escaped end screen at the forest gate
// ?shot also accepts &seed=N for a fixed random stream.

import { GROUND_Y, PX_PER_METER, TURKEY_X } from './config.js';

export function applyShot(game, shotNumber) {
  const g = game;
  if (shotNumber === 1) {
    // B1 cover: farmyard, bright sky, everything readable at once.
    g.startRun();
    g.world.distanceM = 40;
    g.world.scrollPx = 40 * PX_PER_METER;
    // The farmer stands clear of the turkey (gap 150), big, close,
    // knife raised, "!" overhead — not hidden behind the bird.
    g.farmer.gap = 150;
    g.farmer.mode = 'corner';
    g.farmer.armRaise = 1;
    g.farmer.throwWindup = 0.55;
    g.farmer.throwTimer = 6;
    g.turkey.scale = 1.3;
    g.farmer.scale = 1.18;
    g.score = 1280;
    g.best = 1280;
    g.obstacles.items = [
      { kind: 'oven', worldX: 40 * PX_PER_METER + 620, atM: 62, passed: false, hit: false, w: 96, h: 118 },
      { kind: 'fence', worldX: 40 * PX_PER_METER + 420, atM: 55, passed: false, hit: false, w: 46, h: 78 },
      { kind: 'corn', worldX: 40 * PX_PER_METER + 520, atM: 58.5, passed: false, hit: false, w: 34, h: 44, bob: 0 },
    ];
    g.obstacles.nextSpawnM = 200;
    // The flying knife hangs in open sky between turkey and oven —
    // never on top of the oven, where it read as part of it.
    g.obstacles.knives = [{ x: 520, y: 430, vx: 660, spin: 0.6, done: false }];
    g.shotFrozen = true;
  } else if (shotNumber === 2) {
    g.state = 'title';
    g.world.distanceM = 0;
    g.world.scrollPx = 0;
    g.hud.blinkOverride = true;
    g.shotFrozen = true;
  } else if (shotNumber === 3) {
    // B2: the turkey, big and unmistakable, mid-jump over a fence
    // with the farmer chasing behind it. Barn stage for variety.
    g.startRun();
    g.world.distanceM = 240;
    g.world.scrollPx = 240 * PX_PER_METER;
    g.farmer.gap = 150;
    g.farmer.mode = 'chase';
    g.farmer.throwTimer = 6;
    g.score = 940;
    g.best = 940;
    g.turkey.y = GROUND_Y - 150;
    g.turkey.vy = -260;
    g.turkey.jumpsUsed = 1;
    g.obstacles.items = [
      { kind: 'fence', worldX: 240 * PX_PER_METER + 330, atM: 242, passed: false, hit: false, w: 46, h: 78 },
      { kind: 'corn', worldX: 240 * PX_PER_METER + 580, atM: 250, passed: false, hit: false, w: 34, h: 44, bob: 1 },
      { kind: 'corn', worldX: 240 * PX_PER_METER + 640, atM: 252, passed: false, hit: false, w: 34, h: 44, bob: 2 },
      { kind: 'bale', worldX: 240 * PX_PER_METER + 860, atM: 260, passed: false, hit: false, w: 74, h: 66 },
    ];
    g.obstacles.nextSpawnM = 400;
    g.shotFrozen = true;
  } else if (shotNumber === 4) {
    // B5: escaped end screen, unchanged in spirit. The escape bonus
    // (+300 per life left) is added by finishRun, so the run score
    // is set to 2820 to land the panel on 3420 like the last version.
    g.startRun();
    g.world.distanceM = 900;
    g.world.scrollPx = 900 * PX_PER_METER;
    g.score = 2820;
    g.corn = 21;
    g.runTime = 74.6;
    g.lives = 2;
    g.finishRun(true);
    g.hud.blinkOverride = true;
    g.shotFrozen = true;
  }
  // Freeze the world for the shot: no scrolling, no timers advancing.
  // The stage banner and toast are cleared too: a half-faded banner
  // from the run start would ghost across the frame (and in shot 3
  // it even named the wrong stage).
  g.hud.bannerT = 0;
  g.hud.toastT = 0;
  g.frozen = true;
}
