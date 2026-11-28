// Gobble Run v10 — background dressing: clouds, pumpkins, trees,
// kitchen shelves and barn beams. Pure decoration, drawn behind the
// action, one function per prop so the world can place them by stage.

import { GROUND_Y, VIEW_W } from './config.js';

export function drawClouds(ctx, scrollPx, time, color) {
  ctx.fillStyle = color;
  const clouds = [120, 420, 760, 1040, 1330];
  for (let i = 0; i < clouds.length; i++) {
    const cx = ((clouds[i] - scrollPx * 0.15) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + (i % 3) * 46 + Math.sin(time * 0.4 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 36, cy + 8, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSun(ctx, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(1120, 84, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1120 + Math.cos(a) * 56, 84 + Math.sin(a) * 56);
    ctx.lineTo(1120 + Math.cos(a) * 72, 84 + Math.sin(a) * 72);
    ctx.stroke();
  }
}

export function drawHills(ctx, scrollPx, colorFar, colorNear) {
  ctx.fillStyle = colorFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + scrollPx * 0.3;
    ctx.lineTo(x, GROUND_Y - 90 - Math.sin(wx * 0.006) * 46);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = colorNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 40) {
    const wx = x + scrollPx * 0.55;
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin(wx * 0.009 + 2) * 22);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

export function drawPumpkins(ctx, scrollPx) {
  for (let i = 0; i < 6; i++) {
    const wx = i * 340 + 90;
    const sx = ((wx - scrollPx * 0.85) % 1700 + 1700) % 1700 - 200;
    if (sx < -60 || sx > VIEW_W + 60) continue;
    ctx.fillStyle = '#e8703a';
    ctx.beginPath();
    ctx.ellipse(sx, GROUND_Y - 16, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c85a28';
    ctx.beginPath();
    ctx.ellipse(sx, GROUND_Y - 16, 8, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3f7a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, GROUND_Y - 32);
    ctx.quadraticCurveTo(sx + 4, GROUND_Y - 42, sx + 10, GROUND_Y - 40);
    ctx.stroke();
  }
}

export function drawTrees(ctx, scrollPx) {
  for (let i = 0; i < 7; i++) {
    const wx = i * 260 + 40;
    const sx = ((wx - scrollPx * 0.7) % 1800 + 1800) % 1800 - 220;
    if (sx < -90 || sx > VIEW_W + 90) continue;
    ctx.fillStyle = '#6e4520';
    ctx.fillRect(sx - 7, GROUND_Y - 120, 14, 120);
    ctx.fillStyle = i % 2 === 0 ? '#2f7038' : '#3f8a4f';
    ctx.beginPath();
    ctx.moveTo(sx - 52, GROUND_Y - 110);
    ctx.lineTo(sx, GROUND_Y - 220);
    ctx.lineTo(sx + 52, GROUND_Y - 110);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx - 42, GROUND_Y - 160);
    ctx.lineTo(sx, GROUND_Y - 250);
    ctx.lineTo(sx + 42, GROUND_Y - 160);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawBarnWall(ctx, scrollPx) {
  // Big red barn boards and a beam, drifting slowly behind the run.
  ctx.fillStyle = '#8a3d28';
  for (let x = -((scrollPx * 0.4) % 120); x < VIEW_W; x += 120) {
    ctx.fillRect(x, 150, 6, GROUND_Y - 150);
  }
  ctx.fillStyle = '#6e2f1e';
  ctx.fillRect(0, 150, VIEW_W, 16);
  ctx.fillRect(0, 330, VIEW_W, 12);
  // Round barn window.
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(1050, 240, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6e2f1e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(1050, 240, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1006, 240);
  ctx.lineTo(1094, 240);
  ctx.moveTo(1050, 196);
  ctx.lineTo(1050, 284);
  ctx.stroke();
}

export function drawKitchenWall(ctx, scrollPx) {
  // Warm checkerboard tiles, a glowing window and hanging pans.
  const tile = 86;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 16; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? '#b0502f' : '#96401f';
      ctx.fillRect(col * tile, 60 + row * tile, tile, tile);
    }
  }
  // Window with the sun outside.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(96, 92, 150, 130);
  ctx.fillStyle = '#ffd94a';
  ctx.fillRect(108, 104, 126, 106);
  ctx.fillStyle = '#ff9a3d';
  ctx.beginPath();
  ctx.arc(170, 150, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(166, 104, 8, 106);
  ctx.fillRect(108, 152, 126, 8);
  // Shelf with jars.
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(980, 180, 260, 12);
  const jarColors = ['#f2c14e', '#e8703a', '#7ec850', '#e85a6a'];
  jarColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(994 + i * 58, 128, 42, 52, 8);
    ctx.fill();
    ctx.fillStyle = '#2e2a26';
    ctx.fillRect(1002 + i * 58, 120, 26, 10);
  });
  // Hanging pans.
  for (let i = 0; i < 4; i++) {
    const px = 420 + i * 110;
    ctx.strokeStyle = '#2e2a26';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#3a3f4a';
    ctx.beginPath();
    ctx.arc(px, 132, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(px, 132, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawForestGate(ctx, scrollPx, distanceM) {
  // The finish: a wooden arch with a corn garland at 900 m. Its world
  // x carries the turkey's screen offset, like every obstacle, so the
  // gate stands at the turkey when the run ends.
  const gateWorldX = 900 * 28 + 300;
  const sx = gateWorldX - scrollPx;
  if (sx < -260 || sx > VIEW_W + 260) return;
  ctx.fillStyle = '#5d3a20';
  ctx.fillRect(sx - 16, GROUND_Y - 300, 32, 300);
  ctx.fillRect(sx + 184, GROUND_Y - 300, 32, 300);
  ctx.fillRect(sx - 40, GROUND_Y - 330, 280, 36);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(sx - 40, GROUND_Y - 330, 280, 10);
  ctx.fillStyle = '#ffd94a';
  ctx.font = '900 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM', sx + 100, GROUND_Y - 340);
  // Corn garland under the beam.
  for (let i = 0; i < 5; i++) {
    const gx = sx + 10 + i * 45;
    ctx.fillStyle = i % 2 === 0 ? '#ffd94a' : '#e8a13a';
    ctx.beginPath();
    ctx.ellipse(gx, GROUND_Y - 288, 12, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
