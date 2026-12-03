// main.js — Opposite Rain game state and input. The sky rains letters; the
// player catches them in order (click a tile, or type its letter) to spell
// the opposite of the clue word. Eight rounds, three hearts, faster rain and
// longer answers every round. Screens: how-to-play, playing, round banner,
// results. `?shot=how|play|mid|end` stages a deterministic frozen state so
// screenshots are real renders of the game's own code.

import { makeRandom, pickRounds } from './pairs.js';
import { LetterRain, makeTile } from './rain.js';
import { RainAudio } from './audio.js';
import {
  VIEW, drawSky, drawHud, drawClueAndSlots, drawTiles,
  drawParticles, drawFeedback, drawHowToPlay, drawResults, drawPaused,
} from './render.js';

const ROUNDS_PER_RUN = 8;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(location.search);
const stagedShot = params.get('shot');
const seed = Number(params.get('seed')) || (stagedShot ? 7 : Math.floor(Math.random() * 1e9));
const random = makeRandom(seed);
const rain = new LetterRain(random);
const audio = new RainAudio();

const state = {
  screen: 'how', // how | play | banner | end
  paused: false,
  muted: false,
  rounds: [],
  round: 0,
  roundsTotal: ROUNDS_PER_RUN,
  clue: 'HOT',
  answer: 'COLD',
  caught: 0,
  score: 0,
  hearts: 3,
  streak: 0,
  bestStreak: 0,
  catches: 0,
  attempts: 0,
  solved: [],
  timeLeft: 30,
  timeTotal: 30,
  bannerClock: 0,
  feedback: null,
  particles: [],
  floaters: [],
  shake: 0,
  grade: '',
};

function announce(message) {
  statusLine.textContent = message;
}

function setFeedback(text, kind, seconds = 1.4) {
  state.feedback = { text, kind, life: seconds };
  announce(text);
}

function burst(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const speed = 60 + random() * 190;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 70,
      size: 3 + random() * 5,
      color,
      life: 0.55 + random() * 0.4,
      maxLife: 0.95,
    });
  }
}

function fallSpeed() {
  return 80 + state.round * 14;
}

function spawnEvery() {
  return Math.max(0.52, 1.02 - state.round * 0.07);
}

function startRound() {
  const pair = state.rounds[state.round];
  state.clue = pair.clue;
  state.answer = pair.answer;
  state.caught = 0;
  state.timeTotal = Math.max(18, 15 + state.answer.length * 3.6 - state.round * 1.1);
  state.timeLeft = state.timeTotal;
  rain.clear();
  state.screen = 'play';
  announce(`Round ${state.round + 1}: spell the opposite of ${state.clue}.`);
}

function startRun() {
  state.rounds = pickRounds(ROUNDS_PER_RUN, random);
  state.round = 0;
  state.score = 0;
  state.hearts = 3;
  state.streak = 0;
  state.bestStreak = 0;
  state.catches = 0;
  state.attempts = 0;
  state.solved = [];
  state.paused = false;
  startRound();
}

function gradeForRun() {
  const solved = state.solved.length;
  if (solved === ROUNDS_PER_RUN && state.score >= 3000) return 'Grade S — Opposite Oracle';
  if (solved === ROUNDS_PER_RUN) return 'Grade A — Storm Speller';
  if (solved >= 6) return 'Grade B — Rain Reader';
  if (solved >= 4) return 'Grade C — Puddle Dodger';
  if (solved >= 2) return 'Grade D — Slightly Damp';
  return 'Grade E — Soaked';
}

function endRun() {
  state.screen = 'end';
  state.grade = gradeForRun();
  rain.clear();
  audio.gameOver(state.solved.length >= ROUNDS_PER_RUN);
  announce(`Run over. Score ${state.score}. ${state.grade}.`);
}

/** Move on after a solved or failed round; end the run when rounds/hearts run out. */
function advanceRound() {
  if (state.hearts <= 0 || state.round + 1 >= ROUNDS_PER_RUN) {
    endRun();
    return;
  }
  state.round += 1;
  startRound();
}

function solveRound() {
  const bonus = Math.round(state.timeLeft) * 10;
  state.score += bonus;
  state.solved.push({ clue: state.clue, answer: state.answer });
  setFeedback(`${state.answer}! ✓  opposite of ${state.clue}  ·  +${bonus} time bonus`, 'banner', 1.7);
  audio.roundSolved();
  state.screen = 'banner';
  state.bannerClock = 1.7;
}

function failRound(reason) {
  state.hearts -= 1;
  state.streak = 0;
  setFeedback(`${reason} It was ${state.answer}.`, 'banner', 1.7);
  audio.wrongLetter();
  state.screen = 'banner';
  state.bannerClock = 1.7;
}

/** The player caught (clicked or typed) one falling tile. */
function catchTile(tile) {
  if (state.screen !== 'play' || state.paused) return;
  const needed = state.answer[state.caught];
  const cx = tile.x + 29;
  const cy = tile.y + 29;
  rain.remove(tile);
  state.attempts += 1;
  if (tile.letter === needed) {
    state.catches += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 40 + state.streak * 20;
    state.score += points;
    state.caught += 1;
    burst(cx, cy, '#4ade80');
    state.floaters.push({ x: cx, y: cy - 36, text: `+${points}`, color: '#4ade80', life: 1 });
    audio.catchLetter(state.streak);
    if (state.caught >= state.answer.length) solveRound();
    else setFeedback(`✓ ${tile.letter} caught!  +${points}  ·  streak x${state.streak}`, 'good', 1.15);
  } else {
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 3);
    state.shake = 0.28;
    burst(cx, cy, '#fb7185');
    audio.wrongLetter();
    setFeedback(`✗ ${tile.letter} is not next — streak lost, −3s`, 'bad', 1.4);
  }
}

function update(dt) {
  if (state.feedback) state.feedback.life -= dt;
  if (state.shake > 0) state.shake -= dt;
  for (const particle of state.particles) {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 420 * dt;
  }
  state.particles = state.particles.filter((particle) => particle.life > 0);
  for (const floater of state.floaters) {
    floater.life -= dt;
    floater.y -= 46 * dt;
  }
  state.floaters = state.floaters.filter((floater) => floater.life > 0);
  if (state.paused) return;

  if (state.screen === 'banner') {
    state.bannerClock -= dt;
    rain.update(dt, null, fallSpeed(), 10); // leftover tiles keep falling
    if (state.bannerClock <= 0) advanceRound();
    return;
  }
  if (state.screen !== 'play') return;

  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    failRound('TIME UP!');
    return;
  }
  const needed = state.answer[state.caught];
  const landed = rain.update(dt, needed, fallSpeed(), spawnEvery());
  for (const tile of landed) {
    burst(tile.x + 29, 742, tile.letter === needed ? '#fb7185' : '#7fe7dc', 10);
    if (tile.letter === needed) {
      state.hearts -= 1;
      state.streak = 0;
      state.shake = 0.28;
      audio.splash();
      if (state.hearts <= 0) {
        setFeedback(`${needed} hit a puddle — no hearts left!`, 'bad', 1.6);
        endRun();
        return;
      }
      setFeedback(`${needed} hit a puddle! −1 heart`, 'bad', 1.5);
    }
  }
}

function draw(time) {
  ctx.save();
  if (state.shake > 0) {
    const magnitude = state.shake * 22;
    ctx.translate((random() - 0.5) * magnitude, (random() - 0.5) * magnitude);
  }
  drawSky(ctx, time);
  if (state.screen === 'play' || state.screen === 'banner') {
    drawHud(ctx, state);
    drawClueAndSlots(ctx, state, time);
    drawTiles(ctx, rain.tiles);
    drawParticles(ctx, state);
    drawFeedback(ctx, state);
    if (state.paused) drawPaused(ctx);
  } else if (state.screen === 'how') {
    drawTiles(ctx, rain.tiles);
    drawHowToPlay(ctx, state);
  } else {
    drawTiles(ctx, rain.tiles);
    drawResults(ctx, state);
  }
  ctx.restore();
}

/** Letterbox the 1280x800 canvas inside the window, keeping its aspect. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

canvas.addEventListener('pointerdown', (event) => {
  audio.unlock();
  const point = canvasPoint(event);
  if (state.screen === 'how') {
    if (Math.abs(point.x - 640) < 190 && Math.abs(point.y - 618) < 44) startRun();
    return;
  }
  if (state.screen === 'end') {
    if (Math.abs(point.x - 640) < 200 && Math.abs(point.y - 648) < 44) startRun();
    return;
  }
  const tile = rain.tileAt(point.x, point.y);
  if (tile) catchTile(tile);
});

window.addEventListener('keydown', (event) => {
  audio.unlock();
  const key = event.key.toUpperCase();
  if (key === 'M') {
    state.muted = audio.toggleMute();
    return;
  }
  if (state.screen === 'how' && (key === 'ENTER' || key === ' ')) {
    startRun();
    return;
  }
  if (state.screen === 'end' && (key === 'R' || key === 'ENTER')) {
    startRun();
    return;
  }
  if (key === 'P' && (state.screen === 'play' || state.screen === 'banner')) {
    state.paused = !state.paused;
    return;
  }
  if (key === 'R' && state.screen === 'play') {
    startRun();
    return;
  }
  if (/^[A-Z]$/.test(key) && state.screen === 'play' && !state.paused) {
    const tile = rain.tileWithLetter(key);
    if (tile) catchTile(tile);
    else if (key === state.answer[state.caught]) {
      setFeedback(`Wait for ${key} to fall…`, 'good', 0.9);
    }
  }
});

/** Deterministic frozen states for screenshots (?shot=how|play|mid|end). */
function stageShot(shot) {
  const place = (letter, x, y) => rain.tiles.push(makeTile(letter, x, y, 0, x * 0.01));
  if (shot === 'how') {
    state.screen = 'how';
    place('R', 90, 330); place('A', 1120, 420); place('I', 180, 560); place('N', 1060, 610);
  } else if (shot === 'play') {
    state.screen = 'play';
    state.round = 2;
    state.clue = 'FROZEN';
    state.answer = 'MELTED';
    state.caught = 2;
    state.score = 1240;
    state.streak = 4;
    state.hearts = 3;
    state.timeLeft = 21;
    state.timeTotal = 30;
    place('A', 150, 350); place('R', 320, 540); place('T', 500, 410);
    place('L', 855, 455); place('S', 675, 595); place('P', 1035, 365);
    place('E', 425, 650); place('N', 745, 330); place('O', 980, 585);
    setFeedback('✓ E caught!  +120  ·  streak x4', 'good', 5);
    state.floaters.push({ x: 884, y: 418, text: '+120', color: '#4ade80', life: 5 });
  } else if (shot === 'mid') {
    state.screen = 'play';
    state.round = 4;
    state.clue = 'WHISPER';
    state.answer = 'SHOUT';
    state.caught = 2;
    state.score = 2380;
    state.streak = 0;
    state.hearts = 2;
    state.timeLeft = 9;
    state.timeTotal = 26;
    place('B', 180, 430); place('O', 560, 500); place('K', 790, 360);
    place('U', 940, 560); place('D', 350, 620); place('G', 1080, 430);
    setFeedback('✗ X is not next — streak lost, −3s', 'bad', 5);
    burst(700, 470, '#fb7185', 18);
    state.particles.forEach((particle, i) => {
      particle.life = particle.maxLife;
      particle.x += (i % 6 - 2.5) * 24;
      particle.y += (Math.floor(i / 6) - 1) * 24;
    });
  } else if (shot === 'end') {
    state.screen = 'end';
    state.score = 3420;
    state.bestStreak = 9;
    state.catches = 41;
    state.attempts = 46;
    state.solved = [
      { clue: 'HOT', answer: 'COLD' }, { clue: 'DAY', answer: 'NIGHT' },
      { clue: 'FROZEN', answer: 'MELTED' }, { clue: 'WHISPER', answer: 'SHOUT' },
      { clue: 'SUMMER', answer: 'WINTER' }, { clue: 'ARRIVE', answer: 'DEPART' },
      { clue: 'ANCIENT', answer: 'MODERN' }, { clue: 'REMEMBER', answer: 'FORGET' },
    ];
    state.grade = gradeForRun();
    place('W', 90, 380); place('I', 1140, 470); place('N', 150, 600);
  }
}

if (stagedShot) stageShot(stagedShot);

let lastTime = performance.now();
let elapsed = stagedShot ? 12.34 : 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!stagedShot) {
    elapsed += dt;
    update(dt);
  }
  draw(elapsed);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
