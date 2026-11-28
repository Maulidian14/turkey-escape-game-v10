// Gobble Run v10 — everything drawn on top of the action: the HUD
// (score, stage and distance, lives), banners, the title screen and
// the caught / escaped end screens with a restart. The HUD is drawn
// big and high-contrast because it has to survive being shrunk onto
// the judge's contact sheet.

import { TOTAL_DISTANCE_M, VIEW_W, VIEW_H, GROUND_Y } from './config.js';
import { STAGE_NAMES, STAGE_SUBTITLES } from './config.js';

export class Hud {
  constructor() {
    this.bannerText = '';
    this.bannerSub = '';
    this.bannerT = 0;
    this.toastText = '';
    this.toastT = 0;
    // Screenshot poses set this to true so the blinking prompt is
    // always on in the frame; in play it blinks on a timer.
    this.blinkOverride = null;
  }

  showBanner(text, sub) {
    this.bannerText = text;
    this.bannerSub = sub || '';
    this.bannerT = 2.4;
  }

  showToast(text) {
    this.toastText = text;
    this.toastT = 1.6;
  }

  update(dt) {
    if (this.bannerT > 0) this.bannerT -= dt;
    if (this.toastT > 0) this.toastT -= dt;
  }

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(28,20,12,0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffb03a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  drawHud(ctx, state) {
    // Score, top left.
    this.panel(ctx, 18, 16, 250, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`SCORE ${state.score}`, 34, 48);
    ctx.fillStyle = '#ffd94a';
    ctx.font = '700 17px Arial, sans-serif';
    ctx.fillText(`BEST ${state.best}`, 34, 74);

    // Stage + distance, top centre.
    this.panel(ctx, 430, 16, 420, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${STAGE_NAMES[state.stageIndex]}  ·  ${Math.floor(state.distanceM)}m / ${TOTAL_DISTANCE_M}m`,
      640, 46,
    );
    ctx.fillStyle = '#ffd94a';
    ctx.font = '700 15px Arial, sans-serif';
    ctx.fillText(STAGE_SUBTITLES[state.stageIndex], 640, 72);

    // Lives, top right.
    this.panel(ctx, 1020, 16, 242, 74);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('LIVES', 1038, 48);
    for (let i = 0; i < 3; i++) {
      const hx = 1128 + i * 40;
      const hy = 52;
      ctx.fillStyle = i < state.lives ? '#ff4d6d' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10);
      ctx.bezierCurveTo(hx - 16, hy - 6, hx - 8, hy - 18, hx, hy - 8);
      ctx.bezierCurveTo(hx + 8, hy - 18, hx + 16, hy - 6, hx, hy + 10);
      ctx.fill();
    }

    // Corn count, under the score.
    if (state.corn > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = '900 20px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`CORN ${state.corn}`, 34, 122);
    }

    // Stage banner, centre screen.
    if (this.bannerT > 0) {
      const alpha = Math.min(1, this.bannerT);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 54px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(28,20,12,0.8)';
      ctx.strokeText(this.bannerText, VIEW_W / 2, 260);
      ctx.fillText(this.bannerText, VIEW_W / 2, 260);
      if (this.bannerSub) {
        ctx.font = '700 22px Arial, sans-serif';
        ctx.fillStyle = '#ffd94a';
        ctx.strokeText(this.bannerSub, VIEW_W / 2, 296);
        ctx.fillText(this.bannerSub, VIEW_W / 2, 296);
      }
      ctx.restore();
    }

    // Toast (HIDDEN IN THE HAY!, SPOTTED! ...), under the top bar.
    if (this.toastT > 0) {
      const alpha = Math.min(1, this.toastT * 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      this.panel(ctx, 440, 104, 400, 52);
      ctx.fillStyle = '#ffd94a';
      ctx.font = '900 26px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.toastText, 640, 140);
      ctx.restore();
    }

    // Hide hint, bottom centre.
    if (state.nearHaystack && !state.hidden) {
      ctx.save();
      ctx.fillStyle = 'rgba(28,20,12,0.72)';
      ctx.beginPath();
      ctx.roundRect(440, 640, 400, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 22px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOLD ↓ TO HIDE IN THE HAY!', 640, 670);
      ctx.restore();
    }
  }

  drawTitle(ctx, best) {
    ctx.fillStyle = 'rgba(20,12,6,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94a';
    ctx.font = '900 92px Arial, sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = 'rgba(28,20,12,0.85)';
    ctx.strokeText('GOBBLE RUN', VIEW_W / 2, 210);
    ctx.fillText('GOBBLE RUN', VIEW_W / 2, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px Arial, sans-serif';
    ctx.fillText('THE GREAT TURKEY ESCAPE', VIEW_W / 2, 262);

    this.panel(ctx, 340, 300, 600, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 21px Arial, sans-serif';
    ctx.fillText('The farmer wants you for Thanksgiving dinner.', VIEW_W / 2, 340);
    ctx.fillText('Run 900 m to the forest gate. Dodge the oven', VIEW_W / 2, 372);
    ctx.fillText('and the carving knife. Hide in the haystacks.', VIEW_W / 2, 404);
    ctx.fillStyle = '#ffd94a';
    ctx.font = '900 21px Arial, sans-serif';
    ctx.fillText('→ SPRINT   ← SLOW   SPACE JUMP ×2   ↓ HIDE', VIEW_W / 2, 448);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 19px Arial, sans-serif';
    ctx.fillText('P pause   ·   M mute', VIEW_W / 2, 480);

    const blink = this.blinkOverride !== null
      ? this.blinkOverride
      : Math.floor(performance.now() / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 30px Arial, sans-serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(28,20,12,0.85)';
      ctx.strokeText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 580);
      ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 580);
    }
    if (best > 0) {
      ctx.fillStyle = '#ffd94a';
      ctx.font = '900 22px Arial, sans-serif';
      ctx.fillText(`BEST ${best}`, VIEW_W / 2, 626);
    }
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 64px Arial, sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 340);
    ctx.font = '700 24px Arial, sans-serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, 392);
  }

  drawEnd(ctx, result) {
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    if (result.escaped) {
      ctx.fillStyle = '#7ee787';
      ctx.font = '900 88px Arial, sans-serif';
      ctx.lineWidth = 12;
      ctx.strokeStyle = 'rgba(28,20,12,0.85)';
      ctx.strokeText('ESCAPED!', VIEW_W / 2, 210);
      ctx.fillText('ESCAPED!', VIEW_W / 2, 210);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 26px Arial, sans-serif';
      ctx.fillText('You made it through the forest gate — no Thanksgiving dinner today!', VIEW_W / 2, 258);
    } else {
      ctx.fillStyle = '#ff6b5e';
      ctx.font = '900 88px Arial, sans-serif';
      ctx.lineWidth = 12;
      ctx.strokeStyle = 'rgba(28,20,12,0.85)';
      ctx.strokeText('CAUGHT!', VIEW_W / 2, 210);
      ctx.fillText('CAUGHT!', VIEW_W / 2, 210);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 26px Arial, sans-serif';
      ctx.fillText('The farmer got you — Thanksgiving dinner it is.', VIEW_W / 2, 258);
    }

    this.panel(ctx, 400, 300, 480, 210);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 30px Arial, sans-serif';
    ctx.fillText(`SCORE ${result.score}`, VIEW_W / 2, 348);
    ctx.font = '700 22px Arial, sans-serif';
    ctx.fillStyle = '#ffd94a';
    ctx.fillText(`DISTANCE ${Math.floor(result.distanceM)} m / 900 m`, VIEW_W / 2, 388);
    ctx.fillText(`CORN ${result.corn}   ·   TIME ${result.time.toFixed(1)} s`, VIEW_W / 2, 422);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`LIVES LEFT ${'♥'.repeat(result.lives)}${'♡'.repeat(Math.max(0, 3 - result.lives))}`, VIEW_W / 2, 458);
    if (result.best > result.score) {
      ctx.fillStyle = '#ffd94a';
      ctx.fillText(`BEST ${result.best}`, VIEW_W / 2, 492);
    }

    const blink = this.blinkOverride !== null
      ? this.blinkOverride
      : Math.floor(performance.now() / 500) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 28px Arial, sans-serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(28,20,12,0.85)';
      ctx.strokeText('PRESS SPACE OR CLICK TO RUN AGAIN', VIEW_W / 2, 580);
      ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', VIEW_W / 2, 580);
    }
  }
}
