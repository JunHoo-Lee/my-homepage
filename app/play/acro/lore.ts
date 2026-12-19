/*
 * Every word of "Back Up a Bit", and the numbers quoted from the paper.
 */

export const TITLE = {
  kicker: "A paper you can play · ICLR 2027",
  name: "Back Up a Bit",
  line: "You cannot change the robot. You can choose where it tries again.",
  body: "A robot policy carries a block to a bin. Its weights are frozen: no fine-tuning, no steering. You play the critic that watches it work.",
  start: "Start",
  meta: "3 shifts · about 3 minutes",
};

export type Brief = { tag: string; title: string; body: string[]; go: string };

export const BRIEFS: Brief[] = [
  {
    tag: "Shift 1 · the policy",
    title: "Just watch",
    body: [
      "This is the fixed policy. It moves the block toward the bin by itself, a little differently every time.",
      "It has a budget of physical steps. Watch one attempt and see how it spends them.",
    ],
    go: "Run the attempt",
  },
  {
    tag: "Shift 2 · the critic",
    title: "When, and from where",
    body: [
      "The policy was never the problem everywhere. From most places on the table it finishes the job. From a few it does not.",
      "You now have two readings. Q is the chance that the current attempt still succeeds. V is the chance of a fresh attempt from each place the robot has already been, drawn as the colour of its path.",
      "When Q collapses, stop the attempt, pick a point on the path, and the robot will back up to it and try again. Backing up costs steps from the same budget.",
    ],
    go: "Take the desk",
  },
  {
    tag: "Shift 3 · the budget",
    title: "Two bad spots, same clock",
    body: [
      "Now the table hides two places the policy handles badly, and every step still counts.",
      "A good return needs three things at once: a better continuation, a way back you can afford, and enough time left to finish.",
    ],
    go: "Last shift",
  },
];

export const COACH = {
  watch: "The policy acts on its own.",
  frozenTune: "No. The weights are frozen. That is the premise.",
  frozenSteer: "No joystick either. The policy picks every action.",
  run: "Watch Q. If it collapses, the attempt is going nowhere.",
  hesitate: "A dip is not a collapse. Policies hesitate.",
  stuck: "Q has collapsed. This attempt is stuck.",
  pick: "Drag along the path, or use the slider, to choose where the policy resumes.",
  returning: "Backing up along the visited path. These steps count.",
  resumed: "Same policy, fresh observation, new attempt.",
};

export const CHECKS = {
  better: "Better continuation",
  feasible: "Feasible return",
  time: "Enough time",
};

export const OUTCOME = {
  success: "Block in the bin",
  fail: "Out of steps",
  watchFail: "It never changed its mind",
  watchFailBody:
    "The policy settled into the same motion and spent the whole budget there. The shaded area is where it struggles. From a few steps earlier, it would probably have been fine.",
  watchWin: "This one made it",
  watchWinBody: "Some attempts simply work. The shaded area is where this policy struggles: other attempts end there.",
  reveal: "Shaded: where this policy struggles. You never saw it; the critic only told you how the path was going.",
  next: "Next trial",
  nextShift: "Continue",
  finish: "See the results",
};

export const FINALE = {
  tag: "Results",
  title: "Same policy. More finished tasks.",
  lead: "You never touched the policy. Every extra success came from deciding when an attempt was over and where the next one should begin.",
  tableTitle: "Success under the same step budget",
  you: "You, as the critic",
  none: "No intervention · this toy",
  periodic: "Back up on a timer · this toy",
  critic: "Scripted critic · this toy",
  cols: ["Strategy", "Success", "Return steps / trial"],
  paperTitle: "In the paper, on real benchmarks",
  implicationsTitle: "What the paper says",
  honest:
    "The game is a toy: a 2D walker, with V estimated by rolling the policy forward. In the paper the Critic is learned from uninterrupted rollouts of a frozen vision-language-action policy (GR00T N1.7 and π0.5), reads the policy's own features, and the return is a real robot motion inside the space it has already visited.",
  links: {
    project: "Project page",
    paper: "Read the paper",
    code: "Code",
    other: "Another paper game",
    share: "Share this game",
    again: "Play again",
    games: "All games",
  },
};

/** Quoted from the ACRO paper (RoboCasa recovery-strategy comparison and headline results). */
export const PAPER = {
  headline: [
    { bench: "SimplerEnv", base: 49.6, acro: 60.0, gain: "+10.4 pp" },
    { bench: "RoboCasa", base: 60.7, acro: 68.0, gain: "+7.3 pp" },
  ],
  robocasa: [
    { name: "Base policy", success: 60.7, returnSteps: null as number | null },
    { name: "Periodic rewind", success: 59.5, returnSteps: 92.7 },
    { name: "ACRO", success: 68.0, returnSteps: 46.3 },
  ],
};

export const IMPLICATIONS = [
  {
    tag: "01",
    title: "One attempt is not the policy",
    body: "A policy can succeed from some configurations and struggle from others. A failed approach does not exhaust what it can do, so continuing is only one way to use it.",
  },
  {
    tag: "02",
    title: "Improve the situation, not the weights",
    body: "ACRO is actor-critic, but nothing is fine-tuned. The Critic decides when to intervene and where to resume; the Actor carries out the return. The same policy then acts from a fresh observation.",
  },
  {
    tag: "03",
    title: "Returns are not free",
    body: "Every return step counts toward the same physical budget. Backing up on a timer spends about twice the return steps of ACRO on RoboCasa and ends below the base policy.",
  },
];

export const SHARE = {
  title: "Back Up a Bit",
  text: "A game about “ACRO: Actor–Critic Rollout Orchestration” (ICLR 2027): you cannot change the robot, only where it tries again.",
};
