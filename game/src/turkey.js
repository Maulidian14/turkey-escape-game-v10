// Gobble Run v10 — the turkey: the player.
// A single canvas-drawn bird: brown body, fanned tail, red head and
// wattle, orange legs that run. Jump is a real double jump; hiding
// tucks the bird into a haystack while the farmer searches.

import {
  GROUND_Y, GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY, MAX_JUMPS,
  TURKEY_X,
} from './config.js';

export class Turkey {
  constructor() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.jumpsUsed = 0;
    this.hidden = false;
    this.runCycle = 0;
    this.scale = 1;
    this.flash = 0;
  }

  get onGround() {
    return this.y >= GROUND_Y;
  }

  // Collision box, deliberately a little smaller than the drawing so
  // a graze reads as a dodge, not a hit.
  get box() {
    return { x: this.x - 30, y: this.y - 96, w: 62, h: 92 };
  }

  jump(audio) {
    if (this.hidden) return false;
    if (this.jumpsUsed >= MAX_JUMPS) return false;
    if (this.jumpsUsed === 0) {
      this.vy = JUMP_VELOCITY;
      if (audio) audio.jump();
    } else {
      this.vy = DOUBLE_JUMP_VELOCITY;
      if (audio) audio.doubleJump();
    }
    this.jumpsUsed++;
    return true;
  }

  update(dt, speedPx, hiding) {
    this.hidden = hiding;
    if (this.hidden) {
      this.vy = 0;
      this.y = GROUND_Y;
      this.jumpsUsed = 0;
      return;
    }
    this.vy += GRAVITY * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.jumpsUsed = 0;
    }
    this.runCycle += dt * (speedPx / 28);
    if (this.flash > 0) this.flash -= dt;
  }

  draw(ctx, time) {
    const s = this.scale;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(s, s);
    if (this.flash > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

    const airborne = !this.onGround;
    const legSwing = airborne ? 0.5 : Math.sin(this.runCycle * 6) * 0.55;
    const bodyBob = airborne ? -6 : Math.abs(Math.sin(this.runCycle * 6)) * -3;

    if (this.hidden) {
      // Tucked in the hay: only the head peeks out above the stack,
      // eyes darting while the farmer searches.
      ctx.fillStyle = '#b03a2e';
      ctx.beginPath();
      ctx.arc(18, -100, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2a93b';
      ctx.beginPath();
      ctx.moveTo(30, -104);
      ctx.lineTo(48, -98);
      ctx.lineTo(30, -92);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(22, -104, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1c1c';
      ctx.beginPath();
      ctx.arc(24, -104, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Tail fan: five feathers, blue and gold.
    ctx.save();
    ctx.translate(-34, -58 + bodyBob);
    ctx.rotate(-0.35);
    const featherColors = ['#2f6fb2', '#e8a13a', '#2f6fb2', '#e8a13a', '#2f6fb2'];
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i - 2) * 0.28);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -34, 11, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4e3b2';
      ctx.beginPath();
      ctx.ellipse(0, -52, 5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Legs.
    ctx.strokeStyle = '#e8862e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-8 + legSwing * 16, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(8 - legSwing * 16, 0);
    ctx.stroke();

    // Body.
    ctx.fillStyle = '#8a5a2e';
    ctx.beginPath();
    ctx.ellipse(0, -52 + bodyBob, 42, 38, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly.
    ctx.fillStyle = '#c99a5b';
    ctx.beginPath();
    ctx.ellipse(6, -42 + bodyBob, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(-6, -52 + bodyBob, 24, 18, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head.
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.ellipse(34, -92 + bodyBob, 10, 26, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(40, -116 + bodyBob, 15, 0, Math.PI * 2);
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d94f3d';
    ctx.beginPath();
    ctx.ellipse(46, -104 + bodyBob, 5, 10, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#f2a93b';
    ctx.beginPath();
    ctx.moveTo(52, -120 + bodyBob);
    ctx.lineTo(70, -114 + bodyBob);
    ctx.lineTo(52, -108 + bodyBob);
    ctx.closePath();
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(44, -120 + bodyBob, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(46, -120 + bodyBob, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
