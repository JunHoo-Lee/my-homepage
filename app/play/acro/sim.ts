/*
 * The toy world behind "Back Up a Bit" (/play/acro).
 *
 * A fixed, stochastic policy carries a block across a table to a bin. It is
 * good from most places and bad from a few: hidden regions where it is pulled
 * in and settles into a repetitive motion. Nothing here can change the
 * policy. The only decisions are the ones ACRO makes: when to stop an
 * attempt, which visited state to return to, and whether there is time left.
 *
 * Everything is seeded and has no DOM dependency, so the same code runs the
 * live game, the critic's Monte-Carlo value estimates and the baselines.
 */

export const TABLE_W = 100;
export const TABLE_H = 64;
export const SPEED = 0.8;
/** The return motion covers this much ground per budget step (twice the policy's pace). */
export const RETURN_SPEED = SPEED * 2;
/** Return shortcuts stay inside a tube of this radius around visited positions. */
export const TUBE = 3;

const FUNNEL = 1.7;
const FUMBLE_RATE = 0.2;
const ESCAPE_RATE = 0.003;
const HESITATE_RATE = 0.004;

export type Rng = () => number;

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(rng: Rng) {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

export type Zone = { x: number; y: number; r: number };
export type World = {
  start: { x: number; y: number };
  goal: { x: number; y: number; r: number };
  zones: Zone[];
  budget: number;
};

export type LevelConfig = { budget: number; zones: number; trials: number; canIntervene: boolean };

export const LEVELS: LevelConfig[] = [
  { budget: 220, zones: 1, trials: 1, canIntervene: false },
  { budget: 220, zones: 1, trials: 3, canIntervene: true },
  { budget: 240, zones: 2, trials: 4, canIntervene: true },
];

export function makeWorld(seed: number, level: LevelConfig): World {
  const rng = mulberry32(seed * 7919 + 13);
  const start = { x: 8, y: TABLE_H / 2 + (rng() - 0.5) * 24 };
  const goal = { x: 91, y: TABLE_H / 2 + (rng() - 0.5) * 16, r: 5 };
  const zones: Zone[] = [];
  for (let i = 0; i < level.zones; i += 1) {
    // each trouble spot sits close to the straight line from start to bin
    const lo = level.zones === 1 ? 0.38 : i === 0 ? 0.28 : 0.6;
    const hi = level.zones === 1 ? 0.68 : i === 0 ? 0.42 : 0.76;
    const t = lo + rng() * (hi - lo);
    const r = 5.5 + rng() * 2;
    const side = rng() < 0.5 ? -1 : 1;
    const offset = side * (2 + rng() * 6);
    zones.push({
      x: start.x + (goal.x - start.x) * t,
      y: Math.min(TABLE_H - r - 1, Math.max(r + 1, start.y + (goal.y - start.y) * t + offset)),
      r,
    });
  }
  return { start, goal, zones, budget: level.budget };
}

export type Agent = {
  x: number;
  y: number;
  /** Heading in radians, for drawing. */
  heading: number;
  /** Smooth heading noise: the policy's own stochasticity. */
  noise: number;
  mode: "go" | "fumble" | "hesitate";
  timer: number;
  zone: number;
  orbit: number;
  phase: number;
  immune: number;
};

export function spawn(x: number, y: number, rng: Rng): Agent {
  return { x, y, heading: 0, noise: gauss(rng) * 0.9, mode: "go", timer: 0, zone: -1, orbit: 0, phase: 0, immune: 0 };
}

export function atGoal(world: World, agent: { x: number; y: number }) {
  return Math.hypot(agent.x - world.goal.x, agent.y - world.goal.y) < world.goal.r;
}

/** One action of the fixed policy. */
export function stepPolicy(world: World, a: Agent, rng: Rng) {
  if (a.mode === "fumble") {
    const zone = world.zones[a.zone];
    a.phase += 0.3;
    a.orbit = Math.max(1.4, a.orbit * 0.985);
    const nx = zone.x + Math.cos(a.phase) * a.orbit;
    const ny = zone.y + Math.sin(a.phase) * a.orbit;
    a.heading = Math.atan2(ny - a.y, nx - a.x);
    a.x = nx;
    a.y = ny;
    if (rng() < ESCAPE_RATE) {
      a.mode = "go";
      a.immune = 40;
      a.noise = gauss(rng) * 0.3;
    }
    return;
  }
  if (a.mode === "hesitate") {
    a.x += gauss(rng) * 0.05;
    a.y += gauss(rng) * 0.05;
    a.timer -= 1;
    if (a.timer <= 0) a.mode = "go";
    return;
  }

  a.noise = a.noise * 0.96 + gauss(rng) * 0.14;
  const dir = Math.atan2(world.goal.y - a.y, world.goal.x - a.x) + a.noise;
  let vx = Math.cos(dir);
  let vy = Math.sin(dir);
  if (a.immune > 0) {
    a.immune -= 1;
  } else {
    for (let i = 0; i < world.zones.length; i += 1) {
      const zone = world.zones[i];
      const dx = zone.x - a.x;
      const dy = zone.y - a.y;
      const d = Math.hypot(dx, dy);
      if (d < zone.r * FUNNEL && d > 1e-6) {
        const pull = (1 - d / (zone.r * FUNNEL)) * 0.8;
        vx += (dx / d) * pull;
        vy += (dy / d) * pull;
      }
      if (d < zone.r && rng() < FUMBLE_RATE) {
        a.mode = "fumble";
        a.zone = i;
        a.orbit = Math.max(d, 1.4);
        a.phase = Math.atan2(-dy, -dx);
        return;
      }
    }
  }
  const norm = Math.hypot(vx, vy) || 1;
  a.heading = Math.atan2(vy, vx);
  a.x = Math.min(TABLE_W - 1.5, Math.max(1.5, a.x + (vx / norm) * SPEED));
  a.y = Math.min(TABLE_H - 1.5, Math.max(1.5, a.y + (vy / norm) * SPEED));
  if (rng() < HESITATE_RATE) {
    a.mode = "hesitate";
    a.timer = 10 + Math.floor(rng() * 10);
  }
}

/** How many policy steps the straight run from here to the bin takes, with some slack. */
export function stepsNeeded(world: World, x: number, y: number) {
  return Math.ceil((Math.max(0, Math.hypot(world.goal.x - x, world.goal.y - y) - world.goal.r) / SPEED) * 1.12);
}

// ------------------------------------------------------------ the critic

const VALUE_HORIZON = 160;

/** Monte-Carlo success probability of a fresh continuation from (x, y). */
export function valueOf(world: World, x: number, y: number, rng: Rng, rollouts = 24) {
  let wins = 0;
  for (let k = 0; k < rollouts; k += 1) {
    const a = spawn(x, y, rng);
    for (let t = 0; t < VALUE_HORIZON; t += 1) {
      stepPolicy(world, a, rng);
      // a continuation that settles into the repetitive motion almost never finishes in time
      if (a.mode === "fumble") break;
      if (atGoal(world, a)) {
        wins += 1;
        break;
      }
    }
  }
  return wins / rollouts;
}

const CELL = 4;
const GRID_W = Math.floor(TABLE_W / CELL) + 1;
const GRID_H = Math.floor(TABLE_H / CELL) + 1;

export type ValueGrid = Float32Array;

/** V on a coarse grid; the game only ever reads it along the executed trajectory. */
export function valueGrid(world: World, seed: number): ValueGrid {
  const rng = mulberry32(seed * 31 + 5);
  const grid = new Float32Array(GRID_W * GRID_H);
  for (let j = 0; j < GRID_H; j += 1) {
    for (let i = 0; i < GRID_W; i += 1) grid[j * GRID_W + i] = valueOf(world, i * CELL, j * CELL, rng, 20);
  }
  return grid;
}

export function valueAt(grid: ValueGrid, x: number, y: number) {
  const gx = Math.min(GRID_W - 1.001, Math.max(0, x / CELL));
  const gy = Math.min(GRID_H - 1.001, Math.max(0, y / CELL));
  const i = Math.floor(gx);
  const j = Math.floor(gy);
  const fx = gx - i;
  const fy = gy - j;
  const at = (ii: number, jj: number) => grid[jj * GRID_W + ii];
  return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy;
}

// ------------------------------------------------------- physical return

export type Point = { x: number; y: number };

/**
 * The way back from the end of the trail to trail[target]: follow visited
 * positions, but cut every detour that stays within the tube around them.
 * Returns the waypoints (trail indices, newest first) and the budget cost.
 */
export function planReturn(trail: Point[], target: number) {
  const stops: number[] = [];
  let length = 0;
  let j = trail.length - 1;
  while (j > target) {
    let next = j - 1;
    for (let i = target; i < j - 1; i += 1) {
      if (Math.hypot(trail[i].x - trail[j].x, trail[i].y - trail[j].y) <= TUBE) {
        next = i;
        break;
      }
    }
    length += Math.hypot(trail[next].x - trail[j].x, trail[next].y - trail[j].y);
    stops.push(next);
    j = next;
  }
  return { stops, cost: Math.max(1, Math.ceil(length / RETURN_SPEED)) };
}

// ---------------------------------------------------------- the baselines

export type Strategy = "none" | "periodic" | "critic";
export type Tally = { trials: number; success: number; returns: number; returnSteps: number };

const PERIOD = 60;
const PERIOD_BACK = 20;

/** One whole trial under a scripted strategy. */
export function runTrial(seed: number, level: LevelConfig, strategy: Strategy) {
  const world = makeWorld(seed, level);
  const rng = mulberry32(seed * 104729 + 71);
  const critic = mulberry32(seed * 613 + 3);
  let agent = spawn(world.start.x, world.start.y, rng);
  let trail: Point[] = [{ x: agent.x, y: agent.y }];
  let used = 0;
  let returns = 0;
  let returnSteps = 0;
  let sincePeriod = 0;
  let stuck = 0;

  const goBack = (target: number, cost: number) => {
    used += cost;
    returns += 1;
    returnSteps += cost;
    trail = trail.slice(0, target + 1);
    agent = spawn(trail[target].x, trail[target].y, rng);
    stuck = 0;
    sincePeriod = 0;
  };

  while (used < world.budget) {
    stepPolicy(world, agent, rng);
    used += 1;
    sincePeriod += 1;
    trail.push({ x: agent.x, y: agent.y });
    if (atGoal(world, agent)) return { success: true, used, returns, returnSteps };
    stuck = agent.mode === "fumble" ? stuck + 1 : 0;

    if (strategy === "periodic" && sincePeriod >= PERIOD && trail.length > PERIOD_BACK + 1) {
      const target = trail.length - 1 - PERIOD_BACK;
      const { cost } = planReturn(trail, target);
      if (used + cost < world.budget) goBack(target, cost);
      else sincePeriod = 0;
    }

    // the critic's rule: Q has collapsed for a few steps in a row
    if (strategy === "critic" && stuck >= 6) {
      const left = world.budget - used;
      let best = -1;
      let bestScore = 0.12;
      let bestCost = 0;
      for (let back = 12; back <= 96; back += 12) {
        const target = trail.length - 1 - back;
        if (target < 0) break;
        const { cost } = planReturn(trail, target);
        const after = left - cost;
        if (after < stepsNeeded(world, trail[target].x, trail[target].y)) continue;
        const score = valueOf(world, trail[target].x, trail[target].y, critic, 16) - cost * 0.002;
        if (score > bestScore) {
          bestScore = score;
          best = target;
          bestCost = cost;
        }
      }
      if (best >= 0) goBack(best, bestCost);
      else stuck = -1000;
    }
  }
  return { success: false, used, returns, returnSteps };
}

export function tally(level: LevelConfig, strategy: Strategy, trials: number, firstSeed: number): Tally {
  const out: Tally = { trials, success: 0, returns: 0, returnSteps: 0 };
  for (let k = 0; k < trials; k += 1) {
    const result = runTrial(firstSeed + k, level, strategy);
    if (result.success) out.success += 1;
    out.returns += result.returns;
    out.returnSteps += result.returnSteps;
  }
  return out;
}

/** A seed whose uninterrupted attempt gets stuck early: the trial the player can only watch. */
export function doomedSeed(level: LevelConfig, from: number) {
  for (let seed = from; seed < from + 400; seed += 1) {
    const world = makeWorld(seed, level);
    const rng = mulberry32(seed * 104729 + 71);
    const agent = spawn(world.start.x, world.start.y, rng);
    for (let t = 0; t < 80; t += 1) {
      stepPolicy(world, agent, rng);
      if (agent.mode === "fumble") break;
    }
    if (agent.mode === "fumble" && !runTrial(seed, level, "none").success) return seed;
  }
  return from;
}
