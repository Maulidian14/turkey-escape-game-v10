// Gobble Run v10 — keyboard, mouse and touch input.
// One object owns every key: the game asks it "is this held?" and
// "was this just pressed?" once per frame, and the autopilot playtest
// drives the same answers through the virtual methods.

export class GameInput {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.virtual = { right: false, left: false, down: false, jump: false };
    this.onFirstGesture = null;
    this.onJumpPress = null;
    this.onActionPress = null;
    this.onPausePress = null;
    this.onMutePress = null;

    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        this.keys.add(event.code);
        this.pressed.add(event.code);
        if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
          if (this.onJumpPress) this.onJumpPress();
        }
        if (event.code === 'Enter' || event.code === 'Space') {
          if (this.onActionPress) this.onActionPress();
        }
        if (event.code === 'KeyP' || event.code === 'Escape') {
          if (this.onPausePress) this.onPausePress();
        }
        if (event.code === 'KeyM') {
          if (this.onMutePress) this.onMutePress();
        }
      }
      if (this.onFirstGesture) this.onFirstGesture();
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });

    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (this.onFirstGesture) this.onFirstGesture();
      // Click low on the screen hides; anywhere else jumps / starts.
      const rect = canvas.getBoundingClientRect();
      const y = (event.clientY - rect.top) / rect.height;
      if (y > 0.82) {
        this.keys.add('ArrowDown');
        setTimeout(() => this.keys.delete('ArrowDown'), 350);
      } else {
        if (this.onJumpPress) this.onJumpPress();
        if (this.onActionPress) this.onActionPress();
      }
    });
  }

  held(code) {
    return this.keys.has(code);
  }

  get sprint() {
    return this.held('ArrowRight') || this.held('KeyD') || this.virtual.right;
  }

  get slow() {
    return this.held('ArrowLeft') || this.held('KeyA') || this.virtual.left;
  }

  get hideHeld() {
    return this.held('ArrowDown') || this.held('KeyS') || this.virtual.down;
  }

  // Called by the game at the end of each frame: a key pressed this
  // frame stops counting as "just pressed" on the next one.
  endFrame() {
    this.pressed.clear();
    this.virtual.jump = false;
  }
}
