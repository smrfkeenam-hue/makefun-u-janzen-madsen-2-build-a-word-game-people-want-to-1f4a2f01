// render.js — every pixel of Opposite Rain: the storm sky, the clue word and
// its answer slots, the falling letter tiles, feedback banners, and the
// how-to-play and results panels. Drawing only; game state lives in main.js.

import { SKY, TILE } from './rain.js';

export const VIEW = { width: 1280, height: 800 };
const FONT = '"Trebuchet MS", Verdana, Geneva, sans-serif';
const CREAM = '#fff6df';
const INK = '#17203d';
const CYAN = '#7fe7dc';
const GOLD = '#ffd166';
const GREEN = '#4ade80';
const RED = '#fb7185';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

/** Dusk storm sky: gradient, moon, drifting clouds, rain streaks, rooftops. */
export function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#141b45');
  sky.addColorStop(0.55, '#1d3a6e');
  sky.addColorStop(1, '#14666b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Stars fading into the dusk.
  ctx.fillStyle = 'rgba(255,246,223,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW.width;
    const y = (i * 97) % 300;
    const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + i));
    ctx.globalAlpha = twinkle * (1 - y / 340);
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  ctx.globalAlpha = 1;

  // Moon with a soft halo, top right.
  const halo = ctx.createRadialGradient(1148, 104, 10, 1148, 104, 120);
  halo.addColorStop(0, 'rgba(255,241,196,0.5)');
  halo.addColorStop(1, 'rgba(255,241,196,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(1000, 0, 280, 260);
  ctx.fillStyle = '#fff1c4';
  ctx.beginPath();
  ctx.arc(1148, 104, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(230,205,150,0.65)';
  ctx.beginPath();
  ctx.arc(1132, 92, 8, 0, Math.PI * 2);
  ctx.arc(1162, 118, 6, 0, Math.PI * 2);
  ctx.fill();

  // Clouds the letters rain out of.
  ctx.fillStyle = 'rgba(38,48,96,0.92)';
  for (let i = 0; i < 7; i++) {
    const drift = ((time * (6 + i * 2) + i * 230) % 1500) - 110;
    const y = 236 + (i % 3) * 16;
    ctx.beginPath();
    ctx.ellipse(drift, y, 105, 27, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 62, y + 8, 78, 21, 0, 0, Math.PI * 2);
    ctx.ellipse(drift - 66, y + 9, 72, 19, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rain streaks.
  ctx.strokeStyle = 'rgba(165,225,255,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + Math.floor(time * 60) * 3) % VIEW.width;
    const y = (i * 211 + time * 560) % VIEW.height;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();

  // Rooftop silhouette and the puddled ground the letters splash into.
  ctx.fillStyle = '#101736';
  const roofs = [[0, 688, 190], [170, 660, 150], [300, 696, 210], [790, 668, 170], [940, 694, 200], [1120, 662, 160]];
  for (const [x, y, w] of roofs) ctx.fillRect(x, y, w, SKY.groundY - y);
  ctx.fillStyle = 'rgba(255,209,102,0.85)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 197) % 1240 + 14;
    const y = 688 + (i * 37) % 42;
    if (i % 3) ctx.fillRect(x, y, 9, 12);
  }
  ctx.fillStyle = '#0d2b33';
  ctx.fillRect(0, SKY.groundY, VIEW.width, VIEW.height - SKY.groundY);
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140;
    const shimmer = 0.16 + 0.1 * Math.sin(time * 2.2 + i * 1.7);
    ctx.fillStyle = `rgba(127,231,220,${shimmer})`;
    ctx.beginPath();
    ctx.ellipse(x, SKY.groundY + 26 + (i % 2) * 14, 56, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 30, size / 30);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -9, -16, 0, -7);
  ctx.bezierCurveTo(9, -16, 16, -4, 0, 10);
  ctx.closePath();
  ctx.fillStyle = filled ? '#fb7185' : 'rgba(255,246,223,0.22)';
  ctx.fill();
  ctx.restore();
}

/** Top bar: title, round, score, streak, hearts. */
export function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,38,0.72)';
  ctx.fillRect(0, 0, VIEW.width, 54);
  text(ctx, 'OPPOSITE RAIN', 26, 28, 24, GOLD, 'left', 900);
  text(ctx, `ROUND ${Math.min(state.round + 1, state.roundsTotal)} / ${state.roundsTotal}`, 470, 28, 23, CREAM);
  text(ctx, `SCORE ${state.score}`, 720, 28, 23, CREAM);
  if (state.streak >= 2) text(ctx, `STREAK x${state.streak}`, 905, 28, 23, CYAN);
  for (let i = 0; i < 3; i++) drawHeart(ctx, 1130 + i * 44, 27, 30, i < state.hearts);
  if (state.muted) text(ctx, 'MUTED', 1040, 28, 17, 'rgba(255,246,223,0.6)');
}

/** The clue word, the answer slots filling in, and the round timer bar. */
export function drawClueAndSlots(ctx, state, time) {
  text(ctx, 'S P E L L   T H E   O P P O S I T E   O F', VIEW.width / 2, 84, 21, CYAN, 'center', 800);
  text(ctx, state.clue, VIEW.width / 2, 140, 78, CREAM, 'center', 900);

  const answer = state.answer;
  const slot = 62;
  const gap = 10;
  const totalWidth = answer.length * slot + (answer.length - 1) * gap;
  let x = (VIEW.width - totalWidth) / 2;
  const y = 188;
  for (let i = 0; i < answer.length; i++) {
    const filled = i < state.caught;
    const isNext = i === state.caught;
    roundedRect(ctx, x, y, slot, slot, 12);
    ctx.fillStyle = filled ? GREEN : 'rgba(10,14,38,0.55)';
    ctx.fill();
    ctx.lineWidth = isNext ? 4 : 2;
    ctx.strokeStyle = isNext ? (Math.sin(time * 5) > 0 ? GOLD : '#fff0bd') : 'rgba(255,246,223,0.55)';
    ctx.stroke();
    if (filled) text(ctx, answer[i], x + slot / 2, y + slot / 2 + 2, 40, INK, 'center', 900);
    else text(ctx, '·', x + slot / 2, y + slot / 2, 34, 'rgba(255,246,223,0.5)');
    x += slot + gap;
  }

  // Timer bar: green draining to red.
  const fraction = Math.max(0, state.timeLeft / state.timeTotal);
  roundedRect(ctx, VIEW.width / 2 - 260, 262, 520, 12, 6);
  ctx.fillStyle = 'rgba(10,14,38,0.6)';
  ctx.fill();
  if (fraction > 0) {
    roundedRect(ctx, VIEW.width / 2 - 260, 262, 520 * fraction, 12, 6);
    ctx.fillStyle = fraction > 0.35 ? CYAN : RED;
    ctx.fill();
  }
}

/** One falling letter tile: a cream raindrop card with a bold letter. */
export function drawTiles(ctx, tiles) {
  for (const tile of tiles) {
    ctx.save();
    ctx.translate(tile.x + TILE / 2, tile.y + TILE / 2);
    ctx.rotate(Math.sin(tile.age * 1.7 + tile.swayPhase) * 0.06);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 5;
    roundedRect(ctx, -TILE / 2, -TILE / 2, TILE, TILE, 14);
    ctx.fillStyle = CREAM;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2b3a7a';
    ctx.stroke();
    // A little droplet shine in the corner.
    ctx.fillStyle = 'rgba(127,231,220,0.85)';
    ctx.beginPath();
    ctx.arc(-TILE / 2 + 13, -TILE / 2 + 12, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, tile.letter, 0, 3, 36, INK, 'center', 900);
    ctx.restore();
  }
}

/** Splash bursts and floating score text. */
export function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const floater of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, floater.life));
    text(ctx, floater.text, floater.x, floater.y, 27, floater.color, 'center', 900);
  }
  ctx.globalAlpha = 1;
}

/** Transient feedback pill: good catch, wrong letter, or the solved banner. */
export function drawFeedback(ctx, state) {
  const feedback = state.feedback;
  if (!feedback || feedback.life <= 0) return;
  const colors = { good: GREEN, bad: RED, banner: GOLD };
  const color = colors[feedback.kind] || CREAM;
  ctx.font = `900 ${feedback.kind === 'banner' ? 40 : 27}px ${FONT}`;
  const width = ctx.measureText(feedback.text).width + 56;
  const y = feedback.kind === 'banner' ? 430 : 306;
  ctx.globalAlpha = Math.min(1, feedback.life * 2);
  roundedRect(ctx, VIEW.width / 2 - width / 2, y - 32, width, 64, 32);
  ctx.fillStyle = 'rgba(10,14,38,0.88)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = color;
  ctx.stroke();
  text(ctx, feedback.text, VIEW.width / 2, y + 2, feedback.kind === 'banner' ? 40 : 27, color, 'center', 900);
  ctx.globalAlpha = 1;
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(8,11,32,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 34;
  roundedRect(ctx, x, y, w, h, 26);
  ctx.fillStyle = '#182052';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(127,231,220,0.65)';
  ctx.stroke();
}

function drawButton(ctx, label, cx, y, width) {
  roundedRect(ctx, cx - width / 2, y - 30, width, 60, 30);
  ctx.fillStyle = GOLD;
  ctx.fill();
  text(ctx, label, cx, y + 2, 27, INK, 'center', 900);
}

/** Start screen: title, the twist in one line, rules, controls, example. */
export function drawHowToPlay(ctx, state) {
  drawPanel(ctx, 190, 92, 900, 616);
  text(ctx, 'OPPOSITE RAIN', VIEW.width / 2, 162, 66, GOLD, 'center', 900);
  text(ctx, 'The sky rains letters. Spell the OPPOSITE.', VIEW.width / 2, 218, 30, CREAM, 'center', 800);

  // Worked example: HOT -> C O L D in mini slots.
  text(ctx, 'HOT', 430, 292, 52, CREAM, 'center', 900);
  text(ctx, '→', 545, 292, 44, CYAN, 'center', 900);
  'COLD'.split('').forEach((letter, i) => {
    const x = 600 + i * 66;
    roundedRect(ctx, x, 262, 56, 56, 11);
    ctx.fillStyle = GREEN;
    ctx.fill();
    text(ctx, letter, x + 28, 292, 34, INK, 'center', 900);
  });

  const rules = [
    '1.  Read the clue word. Think of its opposite.',
    '2.  Catch falling letters IN ORDER — click a tile, or type its letter.',
    '3.  Wrong letter: streak lost, −3 seconds. Needed letter in a',
    '      puddle: lose a heart. You have 3 hearts and 8 opposites.',
    'Longer words, faster rain each round. Streaks multiply points!',
  ];
  rules.forEach((line, i) => {
    text(ctx, line, 300, 372 + i * 40, 25, i === 4 ? CYAN : CREAM, 'left', 700);
  });
  drawButton(ctx, '▶  START  (Enter)', VIEW.width / 2, 618, 340);
  text(ctx, 'Click / type A–Z · P pause · M mute', VIEW.width / 2, 676, 20, 'rgba(255,246,223,0.65)');
}

/** Results screen: grade, score, run stats, and every pair solved. */
export function drawResults(ctx, state) {
  drawPanel(ctx, 215, 82, 850, 636);
  const won = state.solved.length >= state.roundsTotal;
  text(ctx, won ? 'STORM SURVIVED!' : 'THE RAIN WINS', VIEW.width / 2, 150, 56, won ? GREEN : RED, 'center', 900);
  text(ctx, state.grade, VIEW.width / 2, 202, 28, CYAN, 'center', 800);
  text(ctx, `SCORE ${state.score}`, VIEW.width / 2, 256, 48, GOLD, 'center', 900);

  const accuracy = state.attempts ? Math.round((state.catches / state.attempts) * 100) : 100;
  const stats = [
    `Opposites solved: ${state.solved.length} / ${state.roundsTotal}`,
    `Best streak: x${state.bestStreak}`,
    `Letters caught: ${state.catches}   ·   Accuracy: ${accuracy}%`,
  ];
  stats.forEach((line, i) => text(ctx, line, VIEW.width / 2, 316 + i * 38, 25, CREAM));

  // The pairs solved this run, two columns.
  state.solved.forEach((pair, i) => {
    const x = i % 2 === 0 ? 400 : 880;
    const y = 452 + Math.floor(i / 2) * 36;
    text(ctx, `${pair.clue} → ${pair.answer} ✓`, x, y, 24, GREEN, 'center', 800);
  });
  if (!state.solved.length) text(ctx, 'No opposites solved — the puddles got them all.', VIEW.width / 2, 452, 24, CREAM);

  drawButton(ctx, '↻  PLAY AGAIN  (R)', VIEW.width / 2, 648, 360);
}

/** Paused overlay. */
export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8,11,32,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, 'PAUSED', VIEW.width / 2, 380, 58, CREAM, 'center', 900);
  text(ctx, 'Press P to keep raining', VIEW.width / 2, 436, 25, CYAN);
}
