"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { shareLink } from "../shared/share";
import { sharedSynth } from "../shared/synth";
import styles from "./acro.module.css";
import { BRIEFS, CHECKS, COACH, FINALE, IMPLICATIONS, OUTCOME, PAPER, SHARE, TITLE } from "./lore";
import {
  LEVELS,
  TABLE_H,
  TABLE_W,
  atGoal,
  doomedSeed,
  makeWorld,
  mulberry32,
  planReturn,
  spawn,
  stepPolicy,
  stepsNeeded,
  tally,
  valueAt,
  valueGrid,
  type Agent,
  type Point,
  type Rng,
  type ValueGrid,
  type World,
} from "./sim";

// ------------------------------------------------------------------ state

type Screen = "title" | "brief" | "play" | "finale";
type Phase = "run" | "pick" | "return" | "done";
type TrailPoint = Point & { v: number };

type Game = {
  level: number;
  trial: number;
  world: World;
  grid: ValueGrid | null;
  rng: Rng;
  agent: Agent;
  trail: TrailPoint[];
  ghosts: Point[][];
  used: number;
  returnSteps: number;
  interventions: number;
  q: number;
  qHist: number[];
  stuck: number;
  phase: Phase;
  pick: number;
  ret: { path: Point[]; lengths: number[]; total: number; cost: number; spent: number } | null;
  outcome: "success" | "fail" | null;
  sinceResume: number;
};

type PickInfo = { index: number; max: number; back: number; v: number; cost: number; after: number; need: number };

type Hud = {
  level: number;
  trial: number;
  phase: Phase;
  budget: number;
  used: number;
  returnSteps: number;
  interventions: number;
  q: number;
  qHist: number[];
  coach: string;
  outcome: "success" | "fail" | null;
  pick: PickInfo | null;
};

type Result = { level: number; success: boolean; used: number; returnSteps: number; interventions: number };
type Bench = { none: number; periodic: number; critic: number; periodicSteps: number; criticSteps: number };

const STEPS_PER_SECOND = 34;
const Q_WINDOW = 70;

function newGame(level: number, trial: number, base: number): Game {
  const config = LEVELS[level];
  const seed = level === 0 ? doomedSeed(config, base) : base + level * 1000 + trial * 17 + 1;
  const world = makeWorld(seed, config);
  const rng = mulberry32(seed * 104729 + 71);
  const agent = spawn(world.start.x, world.start.y, rng);
  const grid = config.canIntervene ? valueGrid(world, seed) : null;
  const v = grid ? valueAt(grid, agent.x, agent.y) : 1;
  return {
    level,
    trial,
    world,
    grid,
    rng,
    agent,
    trail: [{ x: agent.x, y: agent.y, v }],
    ghosts: [],
    used: 0,
    returnSteps: 0,
    interventions: 0,
    q: v,
    qHist: [v],
    stuck: 0,
    phase: "run",
    pick: 0,
    ret: null,
    outcome: null,
    sinceResume: 999,
  };
}

function pickInfo(g: Game): PickInfo {
  const index = Math.min(Math.max(g.pick, 0), g.trail.length - 1);
  const target = g.trail[index];
  const { cost } = planReturn(g.trail, index);
  return {
    index,
    max: g.trail.length - 1,
    back: g.trail.length - 1 - index,
    v: target.v,
    cost,
    after: g.world.budget - g.used - cost,
    need: stepsNeeded(g.world, target.x, target.y),
  };
}

/** A sensible first suggestion: the most recent point on the path where V was still decent. */
function suggestPick(g: Game) {
  const last = g.trail.length - 1;
  let best = Math.max(0, last - 20);
  let bestV = -1;
  for (let i = last; i >= 0; i -= 1) bestV = Math.max(bestV, g.trail[i].v);
  for (let i = last; i >= 0; i -= 1) {
    if (g.trail[i].v >= bestV * 0.8) {
      best = i;
      break;
    }
  }
  return Math.min(best, Math.max(0, last - 4));
}

type Tick = "" | "success" | "fail" | "resumed" | "stuck";

/** One budget step of whatever is happening. */
function advance(g: Game): Tick {
  if (g.phase === "run") {
    const wasStuck = g.stuck;
    stepPolicy(g.world, g.agent, g.rng);
    g.used += 1;
    g.sinceResume += 1;
    const v = g.grid ? valueAt(g.grid, g.agent.x, g.agent.y) : 1;
    g.trail.push({ x: g.agent.x, y: g.agent.y, v });
    if (g.agent.mode === "fumble") g.q = g.q * 0.86 + 0.02 * 0.14;
    else if (g.agent.mode === "hesitate") g.q = g.q * 0.9 + v * 0.75 * 0.1;
    else g.q = g.q * 0.7 + v * 0.3;
    g.stuck = g.agent.mode === "fumble" ? g.stuck + 1 : 0;
    g.qHist.push(g.q);
    if (g.qHist.length > Q_WINDOW) g.qHist.shift();
    if (atGoal(g.world, g.agent)) {
      g.phase = "done";
      g.outcome = "success";
      return "success";
    }
    if (g.used >= g.world.budget) {
      g.phase = "done";
      g.outcome = "fail";
      return "fail";
    }
    return wasStuck < 8 && g.stuck >= 8 ? "stuck" : "";
  }
  if (g.phase === "return" && g.ret) {
    const ret = g.ret;
    ret.spent += 1;
    g.used += 1;
    g.returnSteps += 1;
    const distance = (ret.total * ret.spent) / ret.cost;
    let k = 1;
    while (k < ret.lengths.length - 1 && ret.lengths[k] < distance) k += 1;
    const span = ret.lengths[k] - ret.lengths[k - 1] || 1;
    const f = Math.min(1, Math.max(0, (distance - ret.lengths[k - 1]) / span));
    const a = ret.path[k - 1];
    const b = ret.path[k];
    g.agent.heading = Math.atan2(a.y - b.y, a.x - b.x);
    g.agent.x = a.x + (b.x - a.x) * f;
    g.agent.y = a.y + (b.y - a.y) * f;
    if (ret.spent >= ret.cost) {
      const target = g.trail[g.trail.length - 1];
      // the same policy, queried again from the reached state
      g.agent = spawn(target.x, target.y, g.rng);
      g.ret = null;
      g.phase = "run";
      g.q = target.v;
      g.stuck = 0;
      g.sinceResume = 0;
      return "resumed";
    }
    if (g.used >= g.world.budget) {
      g.phase = "done";
      g.outcome = "fail";
      return "fail";
    }
  }
  return "";
}

// ---------------------------------------------------------------- drawing

const INK = "#111111";
const BLUE = [40, 103, 181];
const GREY = [150, 158, 168];
const RED = [219, 73, 62];
const ORANGE = "#e08a1e";

function valueColor(v: number) {
  const [a, b, t] = v >= 0.5 ? [GREY, BLUE, (v - 0.5) * 2] : [RED, GREY, v * 2];
  const mix = (i: number) => Math.round(a[i] + (b[i] - a[i]) * Math.min(1, Math.max(0, t)));
  return `rgb(${mix(0)} ${mix(1)} ${mix(2)})`;
}

function draw(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, g: Game, showZones: boolean, time: number) {
  const k = canvas.width / TABLE_W;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, TABLE_W, TABLE_H);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  ctx.strokeStyle = "rgb(0 0 0 / 8%)";
  ctx.lineWidth = 0.15;
  ctx.beginPath();
  for (let x = 8; x < TABLE_W; x += 8) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, TABLE_H);
  }
  for (let y = 8; y < TABLE_H; y += 8) {
    ctx.moveTo(0, y);
    ctx.lineTo(TABLE_W, y);
  }
  ctx.stroke();

  const { world } = g;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // where the policy struggles, revealed once the trial is over
  if (showZones) {
    for (const zone of world.zones) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(219 73 62 / 12%)";
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = "rgb(219 73 62 / 45%)";
      ctx.lineWidth = 0.25;
      ctx.beginPath();
      for (let d = -zone.r * 2; d < zone.r * 2; d += 1.6) {
        ctx.moveTo(zone.x + d, zone.y - zone.r);
        ctx.lineTo(zone.x + d + zone.r * 2, zone.y + zone.r);
      }
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(zone.x, zone.y, zone.r, 0, Math.PI * 2);
      ctx.strokeStyle = "rgb(219 73 62 / 70%)";
      ctx.lineWidth = 0.3;
      ctx.setLineDash([1.2, 1]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // start and bin
  ctx.fillStyle = "rgb(0 0 0 / 45%)";
  ctx.font = "700 2.6px ui-monospace, Menlo, Consolas, monospace";
  ctx.beginPath();
  ctx.arc(world.start.x, world.start.y, 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText("START", world.start.x + 1, world.start.y > TABLE_H / 2 ? world.start.y + 4.4 : world.start.y - 4.2);

  const { goal } = world;
  ctx.fillStyle = g.outcome === "success" ? "rgb(40 103 181 / 22%)" : "rgb(40 103 181 / 8%)";
  ctx.strokeStyle = "rgb(40 103 181)";
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.roundRect(goal.x - goal.r, goal.y - goal.r, goal.r * 2, goal.r * 2, 1.2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "rgb(40 103 181)";
  ctx.fillText("BIN", goal.x, goal.y - goal.r - 2.4);

  // abandoned attempts
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgb(0 0 0 / 22%)";
  ctx.lineWidth = 0.35;
  ctx.setLineDash([0.9, 1.1]);
  for (const ghost of g.ghosts) {
    ctx.beginPath();
    ghost.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // the executed trajectory, coloured by V when there is a critic
  const picking = g.phase === "pick";
  const trail = g.trail;
  ctx.lineWidth = 0.85;
  for (let i = 1; i < trail.length; i += 1) {
    const cut = picking && i > g.pick;
    ctx.globalAlpha = cut ? 0.35 : 1;
    ctx.strokeStyle = g.grid ? valueColor(trail[i].v) : INK;
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // the return path while backing up
  if (g.phase === "return" && g.ret) {
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1, 0.9]);
    ctx.beginPath();
    ctx.moveTo(g.agent.x, g.agent.y);
    const end = g.ret.path[g.ret.path.length - 1];
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // the robot: a gripper holding the block
  const a = g.agent;
  const returning = g.phase === "return";
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(returning ? a.heading + Math.PI : a.heading);
  ctx.fillStyle = "#f0a030";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.3;
  ctx.fillRect(1.5, -1, 2, 2);
  ctx.strokeRect(1.5, -1, 2, 2);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -1.6);
  ctx.lineTo(3.2, -1.6);
  ctx.moveTo(0, 1.6);
  ctx.lineTo(3.2, 1.6);
  ctx.stroke();
  ctx.fillStyle = returning ? ORANGE : INK;
  ctx.beginPath();
  ctx.arc(0, 0, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (g.sinceResume < 16 && g.phase === "run") {
    ctx.strokeStyle = `rgb(40 103 181 / ${1 - g.sinceResume / 16})`;
    ctx.lineWidth = 0.4;
    ctx.beginPath();
    ctx.arc(a.x, a.y, 2.5 + g.sinceResume * 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // the chosen re-entry state
  if (picking) {
    const p = trail[Math.min(g.pick, trail.length - 1)];
    const pulse = 0.4 * Math.sin(time / 180);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = valueColor(p.v);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4 + pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = "800 3px ui-monospace, Menlo, Consolas, monospace";
    const label = `V ${p.v.toFixed(2)}`;
    const ly = p.y < 9 ? p.y + 5.6 : p.y - 5;
    const lx = Math.min(TABLE_W - 8, Math.max(8, p.x));
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.strokeText(label, lx, ly);
    ctx.fillText(label, lx, ly);
  }
}

// -------------------------------------------------------------- the game

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function Check({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li className={ok ? styles.ok : styles.bad}>
      <i aria-hidden="true">{ok ? "✓" : "✕"}</i>
      <b>{label}</b>
      <span>{detail}</span>
    </li>
  );
}

export default function AcroClient() {
  const synth = sharedSynth();
  const gameRef = useRef<Game | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseRef = useRef(1);
  const debugRef = useRef(false);
  const coachRef = useRef("");

  const [screen, setScreen] = useState<Screen>("title");
  const [level, setLevel] = useState(0);
  const [hud, setHud] = useState<Hud | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [bench, setBench] = useState<Bench | null>(null);
  const [muted, setMuted] = useState(false);
  const [shared, setShared] = useState("");

  useEffect(() => {
    // only known in the browser, after hydration
    const sync = window.setTimeout(() => {
      setMuted(synth.muted);
      debugRef.current = new URLSearchParams(window.location.search).has("debug");
    }, 0);
    return () => window.clearTimeout(sync);
  }, [synth]);

  const snapshot = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    setHud({
      level: g.level,
      trial: g.trial,
      phase: g.phase,
      budget: g.world.budget,
      used: g.used,
      returnSteps: g.returnSteps,
      interventions: g.interventions,
      q: g.q,
      qHist: g.qHist.slice(),
      coach: coachRef.current,
      outcome: g.outcome,
      pick: g.phase === "pick" ? pickInfo(g) : null,
    });
  }, []);

  const startTrial = useCallback(
    (nextLevel: number, trial: number) => {
      gameRef.current = newGame(nextLevel, trial, baseRef.current);
      coachRef.current = LEVELS[nextLevel].canIntervene ? COACH.run : COACH.watch;
      setLevel(nextLevel);
      setScreen("play");
      snapshot();
    },
    [snapshot],
  );

  const begin = useCallback(() => {
    synth.unlock();
    synth.arp([392, 523, 659], 0.07, { type: "triangle", gain: 0.12, dur: 0.12 });
    baseRef.current = 1 + Math.floor(Math.random() * 90000);
    setResults([]);
    setLevel(0);
    setScreen("brief");
  }, [synth]);

  // the clock: budget steps at a fixed rate, drawing every frame
  useEffect(() => {
    if (screen !== "play") return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      raf = window.requestAnimationFrame(frame);
      const g = gameRef.current;
      const canvas = canvasRef.current;
      if (!g || !canvas) return;
      acc += Math.min(0.1, (now - last) / 1000) * STEPS_PER_SECOND;
      last = now;
      let changed = false;
      while (acc >= 1) {
        acc -= 1;
        if (g.phase !== "run" && g.phase !== "return") continue;
        const event = advance(g);
        changed = true;
        if (g.phase === "return" && g.returnSteps % 3 === 0) synth.tone({ freq: 300, dur: 0.03, type: "square", gain: 0.03 });
        if (event === "stuck" && g.grid) {
          coachRef.current = COACH.stuck;
          synth.tone({ freq: 220, to: 140, dur: 0.25, type: "sawtooth", gain: 0.06 });
        } else if (event === "resumed") {
          coachRef.current = COACH.resumed;
          synth.arp([440, 660], 0.06, { type: "triangle", gain: 0.1, dur: 0.1 });
        } else if (event === "success") {
          synth.arp([523, 659, 784, 1047], 0.08, { type: "triangle", gain: 0.13, dur: 0.16 });
        } else if (event === "fail") {
          synth.tone({ freq: 196, to: 98, dur: 0.5, type: "sawtooth", gain: 0.08 });
        } else if (g.grid && g.phase === "run" && g.agent.mode === "hesitate" && g.stuck === 0) {
          coachRef.current = COACH.hesitate;
        } else if (g.grid && g.phase === "run" && g.stuck === 0 && g.sinceResume > 40 && coachRef.current !== COACH.run && g.agent.mode === "go" && g.q > 0.35) {
          coachRef.current = COACH.run;
        }
        if (event === "success" || event === "fail") {
          if (LEVELS[g.level].canIntervene) {
            const result: Result = { level: g.level, success: event === "success", used: g.used, returnSteps: g.returnSteps, interventions: g.interventions };
            setResults((list) => [...list, result]);
          }
          break;
        }
      }
      if (changed) snapshot();

      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round((width * TABLE_H) / TABLE_W);
      if (width > 0 && (canvas.width !== width || canvas.height !== height)) {
        canvas.width = width;
        canvas.height = height;
      }
      const ctx = canvas.getContext("2d");
      if (ctx && canvas.width > 0) draw(ctx, canvas, g, g.phase === "done" || debugRef.current, now);
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [screen, snapshot, synth]);

  const intervene = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.phase !== "run" || !g.grid || g.trail.length < 6) return;
    synth.unlock();
    synth.tone({ freq: 520, to: 360, dur: 0.12, type: "square", gain: 0.07 });
    g.phase = "pick";
    g.pick = suggestPick(g);
    coachRef.current = COACH.pick;
    snapshot();
  }, [snapshot, synth]);

  const setPick = useCallback(
    (index: number) => {
      const g = gameRef.current;
      if (!g || g.phase !== "pick") return;
      const next = Math.min(Math.max(Math.round(index), 0), g.trail.length - 2);
      if (next === g.pick) return;
      g.pick = next;
      synth.tone({ freq: 300 + g.trail[next].v * 500, dur: 0.02, type: "sine", gain: 0.04 });
      snapshot();
    },
    [snapshot, synth],
  );

  const cancel = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.phase !== "pick") return;
    g.phase = "run";
    coachRef.current = COACH.run;
    snapshot();
  }, [snapshot]);

  const confirm = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.phase !== "pick") return;
    const index = Math.min(g.pick, g.trail.length - 2);
    const plan = planReturn(g.trail, index);
    if (plan.cost >= g.world.budget - g.used) return;
    const path: Point[] = [{ x: g.agent.x, y: g.agent.y }, ...plan.stops.map((i) => ({ x: g.trail[i].x, y: g.trail[i].y }))];
    const lengths = [0];
    for (let i = 1; i < path.length; i += 1) lengths.push(lengths[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
    g.ghosts.push(g.trail.slice(index).map((p) => ({ x: p.x, y: p.y })));
    g.trail = g.trail.slice(0, index + 1);
    g.ret = { path, lengths, total: lengths[lengths.length - 1], cost: plan.cost, spent: 0 };
    g.interventions += 1;
    g.phase = "return";
    coachRef.current = COACH.returning;
    synth.tone({ freq: 360, to: 520, dur: 0.12, type: "square", gain: 0.07 });
    snapshot();
  }, [snapshot, synth]);

  const next = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.phase !== "done") return;
    synth.unlock();
    if (g.trial + 1 < LEVELS[g.level].trials) startTrial(g.level, g.trial + 1);
    else if (g.level + 1 < LEVELS.length) {
      setLevel(g.level + 1);
      setScreen("brief");
    } else setScreen("finale");
  }, [startTrial, synth]);

  const gag = useCallback(
    (line: string) => {
      synth.unlock();
      synth.tone({ freq: 160, dur: 0.12, type: "square", gain: 0.06 });
      coachRef.current = line;
      snapshot();
    },
    [snapshot, synth],
  );

  // space / enter / escape
  useEffect(() => {
    if (screen !== "play") return;
    const onKey = (event: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g || event.repeat) return;
      const onControl = event.target instanceof HTMLButtonElement || event.target instanceof HTMLAnchorElement;
      if (event.key === " " || event.key === "Enter") {
        if (onControl) return;
        event.preventDefault();
        if (g.phase === "run") intervene();
        else if (g.phase === "pick") confirm();
        else if (g.phase === "done") next();
      } else if (event.key === "Escape" && g.phase === "pick") cancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [screen, intervene, confirm, cancel, next]);

  // the toy's own baselines, computed once the finale opens
  useEffect(() => {
    if (screen !== "finale" || bench) return;
    const timer = window.setTimeout(() => {
      const mix = (strategy: "none" | "periodic" | "critic", n: number) => {
        const a = tally(LEVELS[1], strategy, n, 5000);
        const b = tally(LEVELS[2], strategy, n, 9000);
        const wa = LEVELS[1].trials;
        const wb = LEVELS[2].trials;
        return {
          success: (wa * (a.success / n) + wb * (b.success / n)) / (wa + wb),
          steps: (wa * (a.returnSteps / n) + wb * (b.returnSteps / n)) / (wa + wb),
        };
      };
      const none = mix("none", 400);
      const periodic = mix("periodic", 400);
      const critic = mix("critic", 150);
      setBench({ none: none.success, periodic: periodic.success, critic: critic.success, periodicSteps: periodic.steps, criticSteps: critic.steps });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [screen, bench]);

  const onCanvasPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gameRef.current;
    if (!g || g.phase !== "pick" || (event.type === "pointermove" && event.buttons === 0)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * TABLE_W;
    const y = ((event.clientY - rect.top) / rect.height) * TABLE_H;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < g.trail.length - 1; i += 1) {
      const d = Math.hypot(g.trail[i].x - x, g.trail[i].y - y);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    setPick(best);
  };

  const brief = BRIEFS[level];
  const config = LEVELS[level];
  const left = hud ? hud.budget - hud.used : 0;
  const wins = results.filter((r) => r.success).length;
  const myReturnSteps = results.length ? results.reduce((sum, r) => sum + r.returnSteps, 0) / results.length : 0;
  const sparkline = hud ? hud.qHist.map((q, i) => `${(i / (Q_WINDOW - 1)) * 100},${(1 - q) * 26 + 2}`).join(" ") : "";
  const lastOfShift = hud ? hud.trial + 1 >= LEVELS[hud.level].trials : false;

  return (
    <div className={styles.root}>
      <header className={styles.bar}>
        <Link href="/play" className={styles.back}>
          ← Games
        </Link>
        <div className={styles.brand}>
          <b>{TITLE.name}</b>
          <span>ACRO · ICLR 2027</span>
        </div>
        <button
          type="button"
          className={styles.mute}
          aria-pressed={muted}
          onClick={() => {
            synth.unlock();
            synth.setMuted(!muted);
            setMuted(!muted);
          }}
        >
          {muted ? "Sound off" : "Sound on"}
        </button>
      </header>

      <main className={styles.main}>
        {screen === "title" ? (
          <section className={styles.card}>
            <p className={styles.kicker}>{TITLE.kicker}</p>
            <h1>{TITLE.name}</h1>
            <p className={styles.line}>{TITLE.line}</p>
            <svg className={styles.hero} viewBox="0 0 200 80" role="img" aria-label="A path that loops, backs up, and reaches the bin on a second attempt">
              <path d="M12 52 C40 48 60 44 84 40 C100 38 108 30 100 24 C92 18 84 26 92 32 C98 36 104 30 100 26" fill="none" stroke="#db493e" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 5" />
              <path d="M12 52 C30 49 44 47 58 45" fill="none" stroke="#2867b5" strokeWidth="3" strokeLinecap="round" />
              <path d="M58 45 C84 52 120 60 172 44" fill="none" stroke="#2867b5" strokeWidth="3" strokeLinecap="round" />
              <circle cx="58" cy="45" r="5.5" fill="#fff" stroke="#2867b5" strokeWidth="2.4" />
              <rect x="166" y="32" width="24" height="24" rx="4" fill="rgb(40 103 181 / 12%)" stroke="#2867b5" strokeWidth="2" />
              <circle cx="12" cy="52" r="3" fill="#111" />
            </svg>
            <p>{TITLE.body}</p>
            <button type="button" className={styles.primary} onClick={begin}>
              {TITLE.start}
            </button>
            <p className={styles.fine}>{TITLE.meta}</p>
          </section>
        ) : null}

        {screen === "brief" ? (
          <section className={styles.card}>
            <p className={styles.kicker}>{brief.tag}</p>
            <h2>{brief.title}</h2>
            {brief.body.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <button
              type="button"
              className={styles.primary}
              onClick={() => {
                synth.unlock();
                startTrial(level, 0);
              }}
            >
              {brief.go}
            </button>
          </section>
        ) : null}

        {screen === "play" && hud ? (
          <section className={styles.play} data-phase={hud.phase} data-outcome={hud.outcome ?? ""}>
            <div className={styles.hud}>
              <div className={styles.hudRow}>
                <span>
                  Shift {hud.level + 1}
                  {config.trials > 1 ? ` · trial ${hud.trial + 1}/${config.trials}` : ""}
                </span>
                <span>
                  <b>{left}</b> steps left
                </span>
              </div>
              <div className={styles.budget} role="img" aria-label={`${hud.used} of ${hud.budget} steps used, ${hud.returnSteps} of them returning`}>
                <i className={styles.usedPolicy} style={{ width: `${((hud.used - hud.returnSteps) / hud.budget) * 100}%` }} />
                <i className={styles.usedReturn} style={{ width: `${(hud.returnSteps / hud.budget) * 100}%` }} />
              </div>
              <div className={styles.legend}>
                <span className={styles.keyPolicy}>policy steps</span>
                <span className={styles.keyReturn}>return steps {hud.returnSteps > 0 ? `· ${hud.returnSteps}` : ""}</span>
              </div>
            </div>

            <div className={styles.stage}>
              <canvas ref={canvasRef} className={styles.canvas} onPointerDown={onCanvasPointer} onPointerMove={onCanvasPointer} aria-label="The table, seen from above" />
            </div>

            {config.canIntervene ? (
              <div className={styles.meter}>
                <div className={styles.q}>
                  <span>Q now</span>
                  <b style={{ color: valueColor(hud.q) }}>{hud.q.toFixed(2)}</b>
                </div>
                <svg className={styles.spark} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
                  <line x1="0" y1="15" x2="100" y2="15" stroke="rgb(0 0 0 / 12%)" strokeWidth="0.5" strokeDasharray="2 2" />
                  <polyline points={sparkline} fill="none" stroke={valueColor(hud.q)} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                </svg>
                <div className={styles.vKey}>
                  <span>V along path</span>
                  <i aria-hidden="true" />
                  <em>low</em>
                  <em>high</em>
                </div>
              </div>
            ) : null}

            <div className={styles.panel}>
              {hud.phase === "done" ? (
                <div className={`${styles.outcome} ${hud.outcome === "success" ? styles.win : styles.lose}`}>
                  {config.canIntervene ? (
                    <>
                      <h3>{hud.outcome === "success" ? OUTCOME.success : OUTCOME.fail}</h3>
                      <p>
                        {hud.used} of {hud.budget} steps · {hud.interventions} {hud.interventions === 1 ? "return" : "returns"} · {hud.returnSteps} return steps
                      </p>
                      <p className={styles.fine}>{OUTCOME.reveal}</p>
                    </>
                  ) : (
                    <>
                      <h3>{hud.outcome === "success" ? OUTCOME.watchWin : OUTCOME.watchFail}</h3>
                      <p>{hud.outcome === "success" ? OUTCOME.watchWinBody : OUTCOME.watchFailBody}</p>
                    </>
                  )}
                  <button type="button" className={styles.primary} onClick={next}>
                    {!lastOfShift ? OUTCOME.next : hud.level + 1 < LEVELS.length ? OUTCOME.nextShift : OUTCOME.finish}
                  </button>
                </div>
              ) : hud.phase === "pick" && hud.pick ? (
                <div className={styles.pick}>
                  <label className={styles.slider}>
                    <span>earlier</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, hud.pick.max - 1)}
                      step={1}
                      value={hud.pick.index}
                      onChange={(event) => setPick(Number(event.target.value))}
                      aria-label="Where on the path the policy resumes"
                    />
                    <span>later</span>
                  </label>
                  <ul className={styles.checks}>
                    <Check ok={hud.pick.v > hud.q + 0.1} label={CHECKS.better} detail={`V there ${hud.pick.v.toFixed(2)} · Q now ${hud.q.toFixed(2)}`} />
                    <Check ok={hud.pick.after > 0} label={CHECKS.feasible} detail={`${hud.pick.back} steps back · costs ${hud.pick.cost}`} />
                    <Check ok={hud.pick.after >= hud.pick.need} label={CHECKS.time} detail={`${Math.max(0, hud.pick.after)} left after · needs ≈ ${hud.pick.need}`} />
                  </ul>
                  <div className={styles.row}>
                    <button type="button" className={styles.primary} onClick={confirm} disabled={hud.pick.after <= 0}>
                      Return and resume
                    </button>
                    <button type="button" className={styles.secondary} onClick={cancel}>
                      Keep going
                    </button>
                  </div>
                </div>
              ) : (
                <div className={styles.run}>
                  <p className={styles.coach} aria-live="polite">
                    {hud.coach}
                  </p>
                  {config.canIntervene ? (
                    <button type="button" className={`${styles.primary} ${styles.big}`} onClick={intervene} disabled={hud.phase !== "run"}>
                      {hud.phase === "return" ? "Returning…" : "Intervene"}
                    </button>
                  ) : (
                    <div className={styles.row}>
                      <button type="button" className={styles.secondary} onClick={() => gag(COACH.frozenTune)}>
                        Fine-tune it
                      </button>
                      <button type="button" className={styles.secondary} onClick={() => gag(COACH.frozenSteer)}>
                        Steer it
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        ) : null}

        {screen === "finale" ? (
          <section className={`${styles.card} ${styles.finale}`}>
            <p className={styles.kicker}>{FINALE.tag}</p>
            <h2>{FINALE.title}</h2>
            <p>{FINALE.lead}</p>

            <h3 className={styles.sub}>{FINALE.tableTitle}</h3>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    {FINALE.cols.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className={styles.you}>
                    <td>{FINALE.you}</td>
                    <td>
                      {wins}/{results.length}
                    </td>
                    <td>{myReturnSteps.toFixed(1)}</td>
                  </tr>
                  <tr>
                    <td>{FINALE.none}</td>
                    <td>{bench ? pct(bench.none) : "…"}</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td>{FINALE.periodic}</td>
                    <td>{bench ? pct(bench.periodic) : "…"}</td>
                    <td>{bench ? bench.periodicSteps.toFixed(1) : "…"}</td>
                  </tr>
                  <tr>
                    <td>{FINALE.critic}</td>
                    <td>{bench ? pct(bench.critic) : "…"}</td>
                    <td>{bench ? bench.criticSteps.toFixed(1) : "…"}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className={styles.sub}>{FINALE.paperTitle}</h3>
            <div className={styles.headline}>
              {PAPER.headline.map((item) => (
                <div key={item.bench}>
                  <span>{item.bench}</span>
                  <b>{item.gain}</b>
                  <em>
                    {item.base.toFixed(1)}% → {item.acro.toFixed(1)}%
                  </em>
                </div>
              ))}
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>RoboCasa</th>
                    <th>Success</th>
                    <th>Return steps / trial</th>
                  </tr>
                </thead>
                <tbody>
                  {PAPER.robocasa.map((row) => (
                    <tr key={row.name} className={row.name === "ACRO" ? styles.you : undefined}>
                      <td>{row.name}</td>
                      <td>{row.success.toFixed(1)}%</td>
                      <td>{row.returnSteps === null ? "—" : row.returnSteps.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className={styles.sub}>{FINALE.implicationsTitle}</h3>
            <div className={styles.implications}>
              {IMPLICATIONS.map((item) => (
                <article key={item.title}>
                  <span>{item.tag}</span>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>

            <p className={styles.fine}>{FINALE.honest}</p>

            <div className={styles.actions}>
              <Link href="/acro" className={styles.primary} prefetch={false}>
                {FINALE.links.project}
              </Link>
              <a href="/acro/assets/paper/acro-preprint.pdf" className={styles.secondary}>
                {FINALE.links.paper}
              </a>
              <a href="https://github.com/JunHoo-Lee/ACRO" className={styles.secondary} rel="noreferrer">
                {FINALE.links.code}
              </a>
              <Link href="/play/backdoor" className={styles.secondary}>
                {FINALE.links.other}
              </Link>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => {
                  void shareLink(SHARE.title, SHARE.text, "/play/acro").then((result) => setShared(result === "copied" ? "Link copied" : result === "failed" ? "Copy failed" : ""));
                }}
              >
                {shared || FINALE.links.share}
              </button>
              <button type="button" className={styles.secondary} onClick={begin}>
                {FINALE.links.again}
              </button>
              <Link href="/play" className={styles.secondary}>
                {FINALE.links.games}
              </Link>
            </div>
          </section>
        ) : null}
      </main>

      <footer className={styles.foot}>ACRO · Lee, Kim, Kim, Kim, Jeon, Kim, Kwak · ICLR 2027</footer>
    </div>
  );
}
