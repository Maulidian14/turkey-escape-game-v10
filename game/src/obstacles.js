// Gobble Run v10 — everything the turkey must dodge, jump or hide from.
// Fences, bales, ovens and pans are jumped. A falling bale is dodged by
// changing speed under its warning shadow. A thrown carving knife is
// jumped over — it flies low, under a jumping turkey. Corn is picked up
// for score and gap. A haystack is a hiding place, not an obstacle.
//
// B4 (R3 audit): the thrown knife is drawn BIG with a dark outline and a
// motion streak, and the oven carries a bright flame and a readable
// HOT! label, so both dangers read at a glance on the contact sheet.

import {
  GROUND_Y, PX_PER_METER, FIRST_FENCE_M, VIEW_W, TURKEY_X,
} from './config.js';
import { stageAt } from './stages.js';

const KNIFE_FLY_SPEED = 660;
// Spawn a hazard once it is this far from entering the right edge,
// so it is visible and readable long before the turkey reaches it.
const SPAWN_LOOKAHEAD_M = 40;

export class ObstacleField {
  constructor(random) {
    this.random = random;
    this.items = [];
    this.knives = [];
    this.nextSpawnM = FIRST_FENCE_M;
    this.firstFenceDone = false;
    this.fallingWarned = new Set();
  }

  reset() {
    this.items = [];
    this.knives = [];
    this.nextSpawnM = FIRST_FENCE_M;
    this.firstFenceDone = false;
    this.fallingWarned = new Set();
  }

  // Spawn the next hazard once the run has come within lookahead of
  // its distance. The very first spawn is always a fence, at 95 m, so
  // a new player has time to learn the jump before anything else
  // arrives. An obstacle's world x is its distance plus the turkey's
  // screen offset, so it sits ahead of the turkey until it is reached.
  spawnUpTo(distanceM) {
    while (distanceM >= this.nextSpawnM - SPAWN_LOOKAHEAD_M) {
      const atM = this.nextSpawnM;
      const stage = stageAt(atM);
      let kind;
      if (!this.firstFenceDone) {
        kind = 'fence';
        this.firstFenceDone = true;
      } else {
        kind = this.pickKind(stage.spawnWeights);
      }
      const worldX = atM * PX_PER_METER + TURKEY_X;
      this.items.push(this.makeObstacle(kind, worldX, atM));
      const gapM = this.random.range(stage.spawnGapMinM, stage.spawnGapMaxM);
      this.nextSpawnM = atM + gapM;
    }
  }

  pickKind(weights) {
    const entries = Object.entries(weights);
    let total = 0;
    for (const [, w] of entries) total += w;
    let roll = this.random.next() * total;
    for (const [kind, w] of entries) {
      roll -= w;
      if (roll <= 0) return kind;
    }
    return 'fence';
  }

  makeObstacle(kind, worldX, atM) {
    const base = { kind, worldX, atM, passed: false, hit: false };
    switch (kind) {
      case 'fence':
        return { ...base, w: 46, h: 78 };
      case 'bale':
        return { ...base, w: 74, h: 66 };
      case 'oven':
        return { ...base, w: 96, h: 118 };
      case 'pan':
        return { ...base, w: 58, h: 34 };
      case 'corn':
        return { ...base, w: 34, h: 44, bob: this.random.range(0, 6.28) };
      case 'haystack':
        return { ...base, w: 120, h: 92 };
      case 'fallingBale':
        return {
          ...base, w: 84, h: 64, fallY: -160, falling: false,
          warnT: 0.9, landed: false, warnShown: false,
        };
      default:
        return { ...base, w: 46, h: 78 };
    }
  }

  throwKnife(x, y) {
    this.knives.push({ x, y, vx: KNIFE_FLY_SPEED, spin: 0, done: false });
  }

  // Screen x of a world-x object, given how far the world has scrolled.
  screenX(worldX, scrollPx) {
    return worldX - scrollPx;
  }

  update(dt, scrollPx, speedPx, distanceM) {
    this.spawnUpTo(distanceM);
    for (const item of this.items) {
      if (item.kind === 'fallingBale') {
        const sx = this.screenX(item.worldX, scrollPx);
        if (!item.falling && !item.landed && sx < VIEW_W + 120 && sx > 0) {
          item.warnT -= dt;
          if (item.warnT <= 0) {
            item.falling = true;
            item.fallY = -160;
          }
        }
        if (item.falling && !item.landed) {
          item.fallY += 1500 * dt;
          if (item.fallY >= GROUND_Y - item.h) {
            item.fallY = GROUND_Y - item.h;
            item.landed = true;
          }
        }
      }
    }
    for (const knife of this.knives) {
      knife.x += (knife.vx - speedPx) * dt;
      knife.spin += dt * 14;
      if (knife.x > VIEW_W + 120) knife.done = true;
    }
    this.knives = this.knives.filter((k) => !k.done);
    // Forget anything far behind the turkey.
    this.items = this.items.filter((item) => this.screenX(item.worldX, scrollPx) > -260);
  }

  // The nearest haystack the turkey could hide in right now, if any.
  haystackNear(scrollPx) {
    for (const item of this.items) {
      if (item.kind !== 'haystack') continue;
      const sx = this.screenX(item.worldX, scrollPx);
      if (sx > 180 && sx < 520) return item;
    }
    return null;
  }

  // Rect of an item on screen, for collision checks.
  rectOf(item, scrollPx) {
    const sx = this.screenX(item.worldX, scrollPx);
    if (item.kind === 'fallingBale') {
      return { x: sx, y: item.fallY, w: item.w, h: item.h };
    }
    return { x: sx, y: GROUND_Y - item.h, w: item.w, h: item.h };
  }

  draw(ctx, scrollPx, time) {
    for (const item of this.items) {
      const sx = this.screenX(item.worldX, scrollPx);
      if (sx < -260 || sx > VIEW_W + 260) continue;
      switch (item.kind) {
        case 'fence': this.drawFence(ctx, sx); break;
        case 'bale': this.drawBale(ctx, sx, GROUND_Y - item.h, item.w, item.h); break;
        case 'oven': this.drawOven(ctx, sx, time); break;
        case 'pan': this.drawPan(ctx, sx); break;
        case 'corn': this.drawCorn(ctx, sx, time + item.bob); break;
        case 'haystack': this.drawHaystack(ctx, sx); break;
        case 'fallingBale': this.drawFallingBale(ctx, sx, item, time); break;
        default: break;
      }
    }
    for (const knife of this.knives) this.drawFlyingKnife(ctx, knife);
  }

  drawFence(ctx, sx) {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(sx, GROUND_Y - 78, 8, 78);
    ctx.fillRect(sx + 38, GROUND_Y - 78, 8, 78);
    ctx.fillStyle = '#96602e';
    ctx.fillRect(sx - 4, GROUND_Y - 66, 54, 10);
    ctx.fillRect(sx - 4, GROUND_Y - 38, 54, 10);
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.moveTo(sx + 4, GROUND_Y - 86);
    ctx.lineTo(sx + 12, GROUND_Y - 78);
    ctx.lineTo(sx + 4, GROUND_Y - 78);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx + 42, GROUND_Y - 86);
    ctx.lineTo(sx + 50, GROUND_Y - 78);
    ctx.lineTo(sx + 42, GROUND_Y - 78);
    ctx.closePath();
    ctx.fill();
  }

  drawBale(ctx, sx, topY, w, h) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(sx + w / 2, topY + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8762a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(sx + w / 2, topY + h / 2, w / 2 - 8, h / 2 - 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(sx + w / 2, topY + h / 2, w / 2 - 18, h / 2 - 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // B4: a big oven with a bright flame and a HOT! label you can read
  // even when the screenshot is shrunk to a contact-sheet cell.
  drawOven(ctx, sx, time) {
    const w = 96;
    const h = 118;
    const top = GROUND_Y - h;
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.roundRect(sx, top, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffb03a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Bright window with a lively flame.
    const flicker = Math.sin(time * 9 + sx) * 4;
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.roundRect(sx + 12, top + 18, w - 24, 52, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.moveTo(sx + w / 2 - 14, top + 62);
    ctx.quadraticCurveTo(sx + w / 2 - 20, top + 34 + flicker, sx + w / 2, top + 24 + flicker);
    ctx.quadraticCurveTo(sx + w / 2 + 20, top + 34 + flicker, sx + w / 2 + 14, top + 62);
    ctx.closePath();
    ctx.fill();
    // Warning triangle.
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.moveTo(sx + w / 2, top + 80);
    ctx.lineTo(sx + w / 2 + 13, top + 102);
    ctx.lineTo(sx + w / 2 - 13, top + 102);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.font = '900 16px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', sx + w / 2, top + 100);
    ctx.fillStyle = '#ffe14d';
    ctx.font = '900 17px Arial, sans-serif';
    ctx.fillText('HOT!', sx + w / 2, top + h - 8);
  }

  drawPan(ctx, sx) {
    ctx.fillStyle = '#2e2a26';
    ctx.beginPath();
    ctx.ellipse(sx + 29, GROUND_Y - 14, 29, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4a52';
    ctx.beginPath();
    ctx.ellipse(sx + 29, GROUND_Y - 18, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(sx + 52, GROUND_Y - 22, 26, 7);
  }

  drawCorn(ctx, sx, time) {
    const bob = Math.sin(time * 3) * 5;
    const cx = sx + 17;
    const cy = GROUND_Y - 46 + bob;
    ctx.fillStyle = '#3f7a2e';
    ctx.beginPath();
    ctx.ellipse(cx - 12, cy + 12, 6, 16, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, cy + 12, 6, 16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 12, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13a';
    for (let row = -2; row <= 2; row++) {
      ctx.fillRect(cx - 9, cy + row * 9, 18, 2);
    }
  }

  drawHaystack(ctx, sx) {
    const cx = sx + 60;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y);
    ctx.quadraticCurveTo(cx - 58, GROUND_Y - 96, cx, GROUND_Y - 96);
    ctx.quadraticCurveTo(cx + 58, GROUND_Y - 96, sx + 120, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a8762a';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 18, GROUND_Y - 92);
      ctx.quadraticCurveTo(cx + i * 22, GROUND_Y - 50, cx + i * 26, GROUND_Y - 4);
      ctx.stroke();
    }
  }

  drawFallingBale(ctx, sx, item, time) {
    if (!item.falling && !item.landed) {
      // Warning shadow on the ground + a blinking "!" above it.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(sx + item.w / 2, GROUND_Y - 4, item.w / 2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      if (Math.floor(time * 5) % 2 === 0) {
        ctx.font = '900 34px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText('!', sx + item.w / 2, GROUND_Y - 96);
        ctx.fillStyle = '#ff3b30';
        ctx.fillText('!', sx + item.w / 2, GROUND_Y - 96);
      }
      return;
    }
    this.drawBale(ctx, sx, item.fallY, item.w, item.h);
  }

  // B4: the flying knife is BIG — a 70 px blade with a dark outline
  // and a white motion streak — so it reads as a knife, not a speck.
  drawFlyingKnife(ctx, knife) {
    ctx.save();
    ctx.translate(knife.x, knife.y);
    ctx.rotate(knife.spin % (Math.PI * 2));
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(-78, -3, 46, 6);
    ctx.fillStyle = '#5b3a1e';
    ctx.fillRect(-16, -6, 16, 12);
    ctx.fillStyle = '#eef1f6';
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(56, -11);
    ctx.lineTo(70, 0);
    ctx.lineTo(56, 11);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(56, -11);
    ctx.lineTo(56, 11);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
