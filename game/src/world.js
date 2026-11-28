// Gobble Run v10 — the world: distance, scrolling and the stage
// backdrop. The turkey stays at a fixed screen x and the farm scrolls
// past it; the backdrop changes completely at each stage boundary so
// the run visibly grows harder from the farmyard to the kitchen.

import { GROUND_Y, PX_PER_METER, VIEW_H, VIEW_W } from './config.js';
import { stageAt } from './stages.js';
import {
  drawClouds, drawSun, drawHills, drawPumpkins, drawTrees,
  drawBarnWall, drawKitchenWall, drawForestGate,
} from './props.js';

export class World {
  constructor() {
    this.distanceM = 0;
    this.scrollPx = 0;
    this.speedPx = 0;
  }

  reset() {
    this.distanceM = 0;
    this.scrollPx = 0;
    this.speedPx = 0;
  }

  // Advance the world by one frame. Returns the metres covered.
  advance(dt, speedPx) {
    this.speedPx = speedPx;
    const dx = speedPx * dt;
    this.scrollPx += dx;
    this.distanceM += dx / PX_PER_METER;
    return dx / PX_PER_METER;
  }

  draw(ctx, time) {
    const stage = stageAt(this.distanceM);
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, stage.skyTop);
    sky.addColorStop(1, stage.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

    const stageIndex = this.stageIndex();
    if (stageIndex === 1) {
      drawBarnWall(ctx, this.scrollPx);
    } else if (stageIndex === 2) {
      drawKitchenWall(ctx, this.scrollPx);
    } else {
      drawSun(ctx, stage.sun);
      drawClouds(ctx, this.scrollPx, time, 'rgba(255,255,255,0.85)');
      drawHills(ctx, this.scrollPx, stage.hillFar, stage.hillNear);
      if (stageIndex === 0) drawPumpkins(ctx, this.scrollPx);
      if (stageIndex === 3) drawTrees(ctx, this.scrollPx);
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
    // Ground texture: tufts and planks drifting with the scroll.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let x = -((this.scrollPx) % 90); x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 34);
      ctx.lineTo(x + 26, GROUND_Y + 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + 40, GROUND_Y + 78);
      ctx.lineTo(x + 66, GROUND_Y + 78);
      ctx.stroke();
    }

    if (stageIndex === 3) drawForestGate(ctx, this.scrollPx, this.distanceM);
  }

  stageIndex() {
    if (this.distanceM >= 675) return 3;
    if (this.distanceM >= 450) return 2;
    if (this.distanceM >= 225) return 1;
    return 0;
  }
}
