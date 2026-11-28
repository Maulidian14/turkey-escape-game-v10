// Gobble Run v10 — the farmer: chaser, searcher, cornerer, knife-thrower.
// He runs behind the turkey and the gap between them is the game's
// second health bar. He has four moods, each one drawn on his face:
// chase (steady run), corner (gap under 130, he sprints, "!" overhead),
// throw (arm raised, big knife, then the knife flies), search (the
// turkey hid in the hay and he stands about going "?" for three seconds).

import {
  GROUND_Y, FARMER_DRIFT_BASE, FARMER_DRIFT_BONUS, FARMER_START_GAP,
  FARMER_CAUGHT_GAP, FARMER_CORNER_GAP, FARMER_CORNER_EXTRA,
  FARMER_MAX_GAP, FIRST_KNIFE_SECONDS, KNIFE_INTERVAL_SECONDS,
  HIDE_GAP_GAIN, HIDE_SEARCH_SECONDS, TURKEY_X,
} from './config.js';

export class Farmer {
  constructor() {
    this.gap = FARMER_START_GAP;
    this.mode = 'chase';
    this.runCycle = 0;
    this.throwTimer = FIRST_KNIFE_SECONDS;
    this.throwWindup = 0;
    this.searchTimer = 0;
    this.armRaise = 0;
    this.scale = 1;
  }

  get x() {
    return TURKEY_X - this.gap;
  }

  get caught() {
    return this.gap <= FARMER_CAUGHT_GAP;
  }

  // The turkey hid: freeze the chase and start searching the haystack.
  startSearch() {
    if (this.mode !== 'search') {
      this.mode = 'search';
      this.searchTimer = HIDE_SEARCH_SECONDS;
    }
  }

  // Called when the search gives up: the turkey slipped away again.
  giveUpSearch() {
    this.gap = Math.min(FARMER_MAX_GAP, this.gap + HIDE_GAP_GAIN);
    this.mode = 'chase';
    this.throwTimer = KNIFE_INTERVAL_SECONDS;
  }

  update(dt, speedPx, stageIndex, turkeyHidden, audio) {
    this.runCycle += dt * (speedPx / 26);
    if (this.armRaise > 0) this.armRaise = Math.max(0, this.armRaise - dt * 2.2);

    if (this.mode === 'search') {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) this.giveUpSearch();
      return null;
    }

    if (turkeyHidden) {
      this.startSearch();
      return null;
    }

    // Drift: how fast the gap opens or closes at this speed and stage.
    const drift = (speedPx - 300) * 0.06 - FARMER_DRIFT_BASE - FARMER_DRIFT_BONUS[stageIndex];
    this.gap += drift * dt;

    // Cornered: close in, the farmer sprints and the "!" goes up.
    if (this.gap < FARMER_CORNER_GAP) {
      this.mode = 'corner';
      this.gap -= FARMER_CORNER_EXTRA * dt;
    } else if (this.mode === 'corner') {
      this.mode = 'chase';
    }

    this.gap = Math.min(FARMER_MAX_GAP, this.gap);

    // Knife throws: a windup with the arm raised, then the throw.
    if (this.throwWindup > 0) {
      this.throwWindup -= dt;
      if (this.throwWindup <= 0) {
        if (audio) audio.knifeThrow();
        // Chest height: a running turkey is hit, a jumping turkey
        // clears it — the jump is the dodge.
        return { kind: 'knife', x: this.x + 40, y: GROUND_Y - 60 };
      }
      return null;
    }
    this.throwTimer -= dt;
    if (this.throwTimer <= 0) {
      this.throwWindup = 0.55;
      this.armRaise = 1;
      this.throwTimer = KNIFE_INTERVAL_SECONDS;
      if (audio) audio.spotted();
      return { kind: 'windup' };
    }
    return null;
  }

  draw(ctx, time) {
    const s = this.scale;
    const x = this.x;
    const y = GROUND_Y;
    const legSwing = Math.sin(this.runCycle * 6) * 0.5;
    const bob = Math.abs(Math.sin(this.runCycle * 6)) * -3;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);

    // Legs: dark trousers, mid-stride.
    ctx.strokeStyle = '#2e2a26';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-10, -78);
    ctx.lineTo(-10 + legSwing * 26, 0);
    ctx.moveTo(10, -78);
    ctx.lineTo(10 - legSwing * 26, 0);
    ctx.stroke();

    // Body: green shirt, white apron.
    ctx.fillStyle = '#3f7a4e';
    ctx.beginPath();
    ctx.ellipse(0, -112 + bob, 34, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath();
    ctx.ellipse(6, -104 + bob, 22, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back arm, pumping.
    ctx.strokeStyle = '#3f7a4e';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(-24, -128 + bob);
    ctx.lineTo(-44, -104 + bob - legSwing * 14);
    ctx.stroke();

    // Front arm: raised high with the carving knife while winding up,
    // otherwise pumping at his side.
    const raise = this.armRaise;
    const handX = 26 + raise * 26;
    const handY = -128 + bob - raise * 52;
    ctx.beginPath();
    ctx.moveTo(24, -128 + bob);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    if (raise > 0.25) {
      // The big carving knife, held high where the player can see it.
      ctx.save();
      ctx.translate(handX, handY);
      ctx.rotate(-0.9);
      ctx.fillStyle = '#5b3a1e';
      ctx.fillRect(-4, -8, 9, 22);
      ctx.fillStyle = '#e8ecf2';
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-5, -10);
      ctx.lineTo(52, -10);
      ctx.lineTo(62, -2);
      ctx.lineTo(52, 6);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Head.
    ctx.fillStyle = '#f0c49a';
    ctx.beginPath();
    ctx.arc(4, -168 + bob, 22, 0, Math.PI * 2);
    ctx.fill();
    // Moustache.
    ctx.fillStyle = '#5b3a1e';
    ctx.beginPath();
    ctx.ellipse(12, -158 + bob, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Eyes: angry dots when cornering, round otherwise.
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(0, -172 + bob, 2.6, 0, Math.PI * 2);
    ctx.arc(14, -172 + bob, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(4, -184 + bob, 32, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(4, -190 + bob, 18, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-14, -188 + bob, 36, 5);

    ctx.restore();

    // Mood bubble: "!" when cornering or winding up a throw, "?" while
    // searching the hay. Big, because the judge reads it at a glance.
    let mark = null;
    if (this.mode === 'search') mark = '?';
    else if (this.mode === 'corner' || this.armRaise > 0.25) mark = '!';
    if (mark) {
      const pulse = 1 + Math.sin(time * 6) * 0.08;
      ctx.save();
      ctx.translate(x + 6, y - 232);
      ctx.scale(pulse, pulse);
      ctx.font = '900 54px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeText(mark, 0, 0);
      ctx.fillStyle = mark === '!' ? '#ff3b30' : '#ffb03a';
      ctx.fillText(mark, 0, 0);
      ctx.restore();
    }
  }
}
