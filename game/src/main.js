// Gobble Run v10 — the game itself: states, the loop, collisions,
// scoring, the autopilot playtest and the render order.
// States: title, playing, paused, escaped, caught. One frame is:
// read input (or the autopilot), move the world, move the farmer,
// move the hazards, resolve collisions, then draw world, hazards,
// farmer, turkey, HUD.

import {
  VIEW_W, VIEW_H, GROUND_Y, GRAVITY, DOUBLE_JUMP_VELOCITY, BASE_SPEED, SPRINT_SPEED, SLOW_SPEED,
  START_LIVES, INVULNERABLE_SECONDS, ESCAPE_LIFE_BONUS, CORN_SCORE,
  TOTAL_DISTANCE_M, TURKEY_X, FARMER_MAX_GAP, CORN_GAP_GAIN,
} from './config.js';
import { makeRandom } from './random.js';
import { stageAt } from './stages.js';
import { World } from './world.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import { Hud } from './hud.js';
import { GameAudio } from './audio.js';
import { GameInput } from './input.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.params = new URLSearchParams(window.location.search);
    this.seed = parseInt(this.params.get('seed') || '20261128', 10);
    this.random = makeRandom(this.seed);
    this.audio = new GameAudio();
    this.input = new GameInput(canvas);
    this.world = new World();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.obstacles = new ObstacleField(this.random);
    this.hud = new Hud();

    this.state = 'title';
    this.score = 0;
    this.corn = 0;
    this.lives = START_LIVES;
    this.runTime = 0;
    this.invulnerableT = 0;
    this.shakeT = 0;
    this.time = 0;
    this.frozen = false;
    this.shotFrozen = false;
    this.stageShown = -1;
    this.best = 0;
    try {
      this.best = parseInt(window.localStorage.getItem('gobble-run-best') || '0', 10) || 0;
    } catch (e) {
      this.best = 0;
    }

    // Autopilot playtest: ?playtest=escape runs the game by itself.
    this.autopilot = this.params.get('playtest') === 'escape';
    this.frames = 0;
    this.fps = 0;
    this.fpsWindowStart = performance.now();
    this.resultLogged = false;

    this.input.onFirstGesture = () => this.audio.ensure();
    this.input.onJumpPress = () => {
      if (this.state === 'playing' && !this.frozen) this.turkey.jump(this.audio);
    };
    this.input.onActionPress = () => {
      if (this.state === 'title' || this.state === 'escaped' || this.state === 'caught') {
        this.startRun();
      }
    };
    this.input.onPausePress = () => {
      if (this.state === 'playing') this.state = 'paused';
      else if (this.state === 'paused') this.state = 'playing';
    };
    this.input.onMutePress = () => {
      const muted = this.audio.toggleMute();
      this.hud.showToast(muted ? 'SOUND OFF' : 'SOUND ON');
    };

    window.__gobble = this;
    this.lastTick = performance.now();

    const shot = parseInt(this.params.get('shot') || '0', 10);
    if (shot >= 1 && shot <= 4) {
      applyShot(this, shot);
    } else if (this.autopilot) {
      this.startRun();
    }
    requestAnimationFrame((t) => this.tick(t));
  }

  startRun() {
    this.random = makeRandom(this.seed);
    this.world.reset();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.obstacles = new ObstacleField(this.random);
    this.score = 0;
    this.corn = 0;
    this.lives = START_LIVES;
    this.runTime = 0;
    this.invulnerableT = 0;
    this.shakeT = 0;
    this.state = 'playing';
    this.resultLogged = false;
    this.stageShown = 0;
    this.hud.showBanner('FARMYARD', 'ESCAPE THE FARMER — REACH THE FOREST GATE');
    this.audio.ensure();
    this.audio.gobble();
  }

  finishRun(escaped) {
    if (escaped) this.score += this.lives * ESCAPE_LIFE_BONUS;
    this.state = escaped ? 'escaped' : 'caught';
    if (this.score > this.best) {
      this.best = this.score;
      try {
        window.localStorage.setItem('gobble-run-best', String(this.best));
      } catch (e) {
        // Storage unavailable (file://, private mode): best is session-only.
      }
    }
    if (escaped) this.audio.escaped();
    else this.audio.caught();
    if (!this.resultLogged) {
      this.resultLogged = true;
      console.log(
        `GOBBLE-RESULT state=${this.state} score=${this.score} `
        + `distance=${Math.floor(this.world.distanceM)} corn=${this.corn} `
        + `lives=${this.lives} time=${this.runTime.toFixed(1)}`,
      );
    }
  }

  tick(now) {
    const dt = Math.min(0.05, (now - this.lastTick) / 1000);
    this.lastTick = now;
    this.time += dt;
    this.frames++;
    if (now - this.fpsWindowStart >= 1000) {
      this.fps = Math.round((this.frames * 1000) / (now - this.fpsWindowStart));
      this.frames = 0;
      this.fpsWindowStart = now;
    }
    if (!this.frozen) this.update(dt);
    this.hud.update(dt);
    this.render();
    this.input.endFrame();
    requestAnimationFrame((t) => this.tick(t));
  }

  update(dt) {
    if (this.state !== 'playing') return;
    this.runTime += dt;
    if (this.invulnerableT > 0) this.invulnerableT -= dt;
    if (this.shakeT > 0) this.shakeT -= dt;
    this.turkey.flash = this.invulnerableT;

    if (this.autopilot) this.driveAutopilot();

    const haystack = this.obstacles.haystackNear(this.world.scrollPx);
    const hiding = !!haystack && this.input.hideHeld && this.turkey.onGround;

    let speedPx = BASE_SPEED;
    if (this.input.sprint) speedPx = SPRINT_SPEED;
    if (this.input.slow) speedPx = SLOW_SPEED;
    if (hiding || this.farmer.mode === 'search') speedPx = 0;

    this.turkey.update(dt, speedPx, hiding);
    if (!hiding && this.farmer.mode !== 'search') {
      this.world.advance(dt, speedPx);
    }
    const stageIndex = this.world.stageIndex();
    if (stageIndex !== this.stageShown) {
      this.stageShown = stageIndex;
      const stage = stageAt(this.world.distanceM);
      this.hud.showBanner(stage.name, stage.subtitle);
      this.audio.stageClear();
    }

    const throwEvent = this.farmer.update(dt, speedPx, stageIndex, hiding, this.audio);
    if (throwEvent && throwEvent.kind === 'knife') {
      this.obstacles.throwKnife(throwEvent.x, throwEvent.y);
    }
    if (throwEvent && throwEvent.kind === 'windup') {
      this.hud.showToast('SPOTTED!');
    }
    if (this.farmer.mode === 'search' && !this.hud.searchToastShown) {
      this.hud.showToast('HIDDEN IN THE HAY!');
      this.hud.searchToastShown = true;
    }
    if (this.farmer.mode !== 'search') this.hud.searchToastShown = false;

    this.obstacles.update(dt, this.world.scrollPx, speedPx, this.world.distanceM);
    this.score = Math.floor(this.world.distanceM) * 2 + this.corn * CORN_SCORE;

    this.checkCollisions();

    if (this.farmer.caught) {
      this.finishRun(false);
      return;
    }
    if (this.world.distanceM >= TOTAL_DISTANCE_M) {
      this.finishRun(true);
    }
  }

  checkCollisions() {
    if (this.invulnerableT > 0 || this.turkey.hidden) return;
    const tBox = this.turkey.box;
    for (const item of this.obstacles.items) {
      if (item.hit) continue;
      const sx = this.obstacles.screenX(item.worldX, this.world.scrollPx);
      if (sx < TURKEY_X - 160 || sx > TURKEY_X + 200) continue;
      if (item.kind === 'corn') {
        const r = this.obstacles.rectOf(item, this.world.scrollPx);
        if (this.overlaps(tBox, r)) {
          item.hit = true;
          this.corn++;
          this.farmer.gap = Math.min(FARMER_MAX_GAP, this.farmer.gap + CORN_GAP_GAIN);
          this.audio.corn();
        }
        continue;
      }
      if (item.kind === 'haystack') continue;
      const r = this.obstacles.rectOf(item, this.world.scrollPx);
      // Forgiving hitbox: shave the edges so a graze reads as a dodge.
      const hit = {
        x: r.x + 7, y: r.y + 8, w: Math.max(4, r.w - 14), h: Math.max(4, r.h - 8),
      };
      if (this.overlaps(tBox, hit)) {
        this.takeHit();
        return;
      }
    }
    // Corn picked up above is removed here, after the loop.
    this.obstacles.items = this.obstacles.items.filter((item) => !item.hit);
    for (const knife of this.obstacles.knives) {
      const kBox = { x: knife.x - 10, y: knife.y - 9, w: 72, h: 18 };
      if (this.overlaps(tBox, kBox)) {
        knife.done = true;
        this.takeHit();
        return;
      }
    }
  }

  overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  takeHit() {
    this.lives--;
    this.invulnerableT = INVULNERABLE_SECONDS;
    this.shakeT = 0.45;
    this.farmer.gap = Math.max(30, this.farmer.gap - 30);
    this.audio.hit();
    this.hud.showToast(this.lives > 0 ? 'OUCH!' : 'CAUGHT!');
    if (this.lives <= 0) this.finishRun(false);
  }

  // The autopilot: the same inputs a good player would give, computed
  // from what is on screen. It jumps ground hazards and knives in
  // time, slows for a falling bale, and hides when the farmer is close
  // and a haystack is near. Used by ?playtest=escape only.
  driveAutopilot() {
    const v = this.input.virtual;
    v.right = true;
    v.left = false;
    v.down = false;

    const scroll = this.world.scrollPx;
    const turkey = this.turkey;

    // Falling bale: slow down and let it land ahead of the turkey.
    for (const item of this.obstacles.items) {
      if (item.kind !== 'fallingBale' || item.landed) continue;
      const sx = this.obstacles.screenX(item.worldX, scroll);
      if (sx > TURKEY_X - 30 && sx < TURKEY_X + 190) {
        v.right = false;
        v.left = true;
      }
    }

    // Hide when the farmer is breathing down the turkey's neck.
    if (this.farmer.gap < 100 || this.farmer.mode === 'search') {
      const hay = this.obstacles.haystackNear(scroll);
      if (hay && turkey.onGround) v.down = true;
    }

    // Jump the nearest ground hazard or knife in range.
    // Two separate clocks: the ground hazard's front edge, and the
    // knife's leading tip. The double jump is a scarce resource — it
    // is spent only on a ground hazard it can actually clear, never
    // on a knife while the turkey is still high: landing and jumping
    // again from the ground clears a knife far more reliably than a
    // double jump fired at the knife's spawn.
    let nearestGround = Infinity;
    let nearestGroundItem = null;
    for (const item of this.obstacles.items) {
      if (item.kind === 'corn' || item.kind === 'haystack') continue;
      const sx = this.obstacles.screenX(item.worldX, scroll);
      const front = sx + item.w;
      // Wide window (600 px): the knife-rescue suppression below must
      // see a hazard that is still 1.5 s out, not just one in jump
      // range — a double jump fired for a knife lands the turkey
      // exactly onto a hazard that was just outside the old window.
      if (front > TURKEY_X - 40 && front < TURKEY_X + 600) {
        const d = front - TURKEY_X;
        if (d < nearestGround) {
          nearestGround = d;
          nearestGroundItem = item;
        }
      }
    }
    let nearestKnife = Infinity;
    let nearestKnifeX = 0;
    for (const knife of this.obstacles.knives) {
      // The blade's tip leads its centre by ~70 px: react to the tip.
      // The knife is thrown from behind the turkey, so its tip is
      // already close when it appears — jump the moment it exists,
      // while it is still ~0.5 s out, not when it reaches the turkey.
      const knifeFront = knife.x + 70;
      if (knifeFront > TURKEY_X - 100 && knife.x < TURKEY_X + 120) {
        const d = knifeFront - TURKEY_X;
        if (d < nearestKnife) {
          nearestKnife = d;
          nearestKnifeX = knife.x;
        }
      }
    }

    const nearest = Math.min(nearestGround, nearestKnife);
    // Ground hazards are jumped earlier (210 px) than knives (175 px):
    // a tall oven needs ~110 px of rise, and a graze on its top edge
    // cost a life in testing — the extra lead buys the clearance.
    if (turkey.onGround && (nearestGround < 210 || nearestKnife < 175)) {
      turkey.jump(this.audio);
      return;
    }
    if (turkey.onGround || turkey.jumpsUsed >= 2) return;
    // Airborne rescue: project the flight after a double jump and
    // fire only when the double jump is both needed and sufficient.
    const rise = GROUND_Y - turkey.y;
    const djv = Math.abs(DOUBLE_JUMP_VELOCITY);
    const landAfterDoubleJump =
      (djv + Math.sqrt(djv * djv + 2 * GRAVITY * Math.max(0, rise))) / GRAVITY;
    if (nearestGroundItem && nearestGround < 210 && nearestGround > 32 && turkey.vy > -50 && rise < nearestGroundItem.h + 30) {
      const itemSx = this.obstacles.screenX(nearestGroundItem.worldX, scroll);
      const clearIn = Math.max(0, itemSx - 270) / Math.max(1, this.world.speedPx);
      if (landAfterDoubleJump > clearIn + 0.05) turkey.jump(this.audio);
      return;
    }
    // Last-resort knife rescue: clearly descending, the knife about
    // to arrive, and the double jump long enough to stay above it.
    // Two guards, both learned from traces: (a) necessity — fire
    // only if the turkey would land before the knife has cleared,
    // never while it is still high above the knife's path; (b) a
    // ground hazard suppresses the rescue only when the turkey is
    // actually low over it (rise < h + 30) — a pan 111 px below a
    // flying turkey is no reason to stay on the ground.
    const knifeClearIn = Math.max(0, 342 - nearestKnifeX) / 285;
    const timeToLand =
      (-turkey.vy + Math.sqrt(turkey.vy * turkey.vy + 2 * GRAVITY * Math.max(0, rise))) / GRAVITY;
    const groundBlocksRescue =
      nearestGroundItem && nearestGround < 300 && rise < nearestGroundItem.h + 30;
    if (
      nearestKnife < 140 && turkey.vy > 200 && !groundBlocksRescue
      && timeToLand < knifeClearIn + 0.1
      && landAfterDoubleJump > knifeClearIn + 0.05
    ) {
      turkey.jump(this.audio);
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shakeT > 0) {
      const mag = this.shakeT * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }
    this.world.draw(ctx, this.time);
    this.obstacles.draw(ctx, this.world.scrollPx, this.time);
    this.farmer.draw(ctx, this.time);
    this.turkey.draw(ctx, this.time);
    ctx.restore();

    if (this.state === 'title') {
      this.hud.drawTitle(ctx, this.best);
      return;
    }
    if (this.state === 'paused') {
      this.hud.drawHud(ctx, this.hudState());
      this.hud.drawPaused(ctx);
      return;
    }
    if (this.state === 'escaped' || this.state === 'caught') {
      // No HUD on end screens: the end panel already shows score /
      // distance / corn / lives — drawing the HUD too duplicates them
      // under the dim overlay.
      this.hud.drawEnd(ctx, {
        escaped: this.state === 'escaped',
        score: this.score,
        distanceM: this.world.distanceM,
        corn: this.corn,
        lives: this.lives,
        time: this.runTime,
        best: this.best,
      });
      return;
    }
    this.hud.drawHud(ctx, this.hudState());
  }

  hudState() {
    return {
      score: this.score,
      best: this.best,
      stageIndex: this.world.stageIndex(),
      distanceM: this.world.distanceM,
      lives: this.lives,
      corn: this.corn,
      hidden: this.turkey.hidden,
      nearHaystack: !!this.obstacles.haystackNear(this.world.scrollPx),
    };
  }
}

// Boot: the canvas is a fixed 1280x720 stage; the game scales to the
// window through CSS while its drawing stays at that resolution.
const canvas = document.getElementById('game');
new Game(canvas);
