// rain.js — the falling letter tiles: spawning, falling, splashing.
// A tile is one letter on a glowing raindrop card. The spawner guarantees the
// letter the player needs next keeps arriving (never more than one copy of it
// in the sky at once), while decoy letters fill the storm around it.

export const SKY = { left: 70, right: 1210, spawnY: 332, groundY: 742 };
export const TILE = 58; // tile width/height in canvas pixels

const DECOY_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** One falling letter tile. `needed` marks the copy of the next answer letter. */
export function makeTile(letter, x, y, speed, swayPhase) {
  return { letter, x, y, speed, swayPhase, age: 0, flash: 0 };
}

export class LetterRain {
  constructor(random) {
    this.random = random;
    this.tiles = [];
    this.spawnClock = 0;
  }

  clear() {
    this.tiles = [];
    this.spawnClock = 0;
  }

  /** Is a copy of `letter` already falling? */
  hasLetter(letter) {
    return this.tiles.some((tile) => tile.letter === letter);
  }

  spawn(letter, fallSpeed) {
    const x = SKY.left + this.random() * (SKY.right - SKY.left - TILE);
    const speed = fallSpeed * (0.85 + this.random() * 0.4);
    this.tiles.push(makeTile(letter, x, SKY.spawnY - TILE, speed, this.random() * 6.28));
  }

  /**
   * Advance the storm by dt seconds. `neededLetter` is the next letter of the
   * answer; `fallSpeed` and `spawnEvery` tighten as rounds climb. Returns the
   * tiles that hit the ground this step (the caller splashes them).
   */
  update(dt, neededLetter, fallSpeed, spawnEvery) {
    this.spawnClock -= dt;
    if (this.spawnClock <= 0) {
      this.spawnClock = spawnEvery;
      // The needed letter first if it is missing, otherwise a decoy — but
      // never a second copy of the needed letter, so a catch is unambiguous.
      if (neededLetter && !this.hasLetter(neededLetter)) {
        this.spawn(neededLetter, fallSpeed);
      } else {
        let decoy = DECOY_LETTERS[Math.floor(this.random() * 26)];
        if (decoy === neededLetter) decoy = decoy === 'Z' ? 'A' : String.fromCharCode(decoy.charCodeAt(0) + 1);
        this.spawn(decoy, fallSpeed);
      }
    }
    const landed = [];
    for (const tile of this.tiles) {
      tile.age += dt;
      tile.y += tile.speed * dt;
      tile.x += Math.sin(tile.age * 1.7 + tile.swayPhase) * 14 * dt;
      if (tile.flash > 0) tile.flash -= dt;
      if (tile.y + TILE >= SKY.groundY) landed.push(tile);
    }
    if (landed.length) this.tiles = this.tiles.filter((tile) => !landed.includes(tile));
    return landed;
  }

  /** Topmost tile under a point, or null. */
  tileAt(px, py) {
    for (let i = this.tiles.length - 1; i >= 0; i--) {
      const tile = this.tiles[i];
      if (px >= tile.x && px <= tile.x + TILE && py >= tile.y && py <= tile.y + TILE) return tile;
    }
    return null;
  }

  /** The falling tile carrying `letter`, preferring the lowest one. */
  tileWithLetter(letter) {
    let best = null;
    for (const tile of this.tiles) {
      if (tile.letter === letter && (!best || tile.y > best.y)) best = tile;
    }
    return best;
  }

  remove(tile) {
    this.tiles = this.tiles.filter((other) => other !== tile);
  }
}
