import type { Metadata } from "next";
import Link from "next/link";

import styles from "./launcher.module.css";

export const metadata: Metadata = {
  title: "Games | Junhoo Lee",
  description: "Small games built around Junhoo Lee's homepage and papers, including playable versions of three papers (NeurIPS 2026, ICLR 2027).",
  alternates: { canonical: "/play" },
};

const GAMES = [
  {
    href: "/play/dsf",
    badge: "Paper · NeurIPS 2026",
    title: "What I Cannot Create",
    blurb: "A classifier cannot create. Does it understand nothing? A 16-bit adventure: walk an island in a sea of static and solve its puzzles to answer the question on the sealed door.",
    meta: "8 puzzles and a door · about 9 minutes · phone friendly",
    art: "dsf",
  },
  {
    href: "/play/backdoor",
    badge: "Paper · NeurIPS 2026",
    title: "Nothing to Declare",
    blurb: "Inspect a distillation transfer set at customs. Every image is clean. The student gets backdoored anyway. Then you switch sides.",
    meta: "3 shifts · about 3 minutes · phone friendly",
    art: "customs",
  },
  {
    href: "/play/acro",
    badge: "Paper · ICLR 2027",
    title: "Back Up a Bit",
    blurb: "The robot policy is frozen. You are the critic: decide when an attempt is over and where the next one begins, before the step budget runs out.",
    meta: "3 shifts · about 3 minutes · phone friendly",
    art: "acro",
  },
  {
    href: "/play/survivors",
    badge: "New",
    title: "Gradient Survivors",
    blurb: "Survive five minutes of NaNs, overfitting and hallucinations, then beat Reviewer 2. Level-up cards include my papers.",
    meta: "5-min runs · keyboard or touch",
    art: "survivors",
  },
  {
    href: "/play/explore",
    badge: "Open world",
    title: "Paperlands",
    blurb: "A voxel island where every section of this site is a landmark and each paper sleeps in its own shrine. Follow the trails, dig, build, and find them all.",
    meta: "Explore · dig & build · keyboard or touch",
    art: "explore",
  },
] as const;

export default function PlayLauncher() {
  return (
    <main className={styles.root}>
      <header className={styles.header}>
        <Link href="/" className={styles.back}>
          ← Junhoo Lee
        </Link>
        <h1>Pick a game</h1>
        <p>Everything here is also on the classic homepage, just more fun. The first three are papers you can play.</p>
      </header>
      <div className={styles.grid}>
        {GAMES.map((game) => (
          <Link key={game.href} href={game.href} className={styles.tile}>
            <div className={`${styles.art} ${styles[game.art]}`} aria-hidden="true">
              {game.art === "dsf" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/play/dsf/tile.png" alt="" className={styles.dsfImg} width={480} height={240} />
              ) : game.art === "customs" ? (
                <>
                  <span className={`${styles.passport} ${styles.pp1}`} />
                  <span className={`${styles.passport} ${styles.pp2}`} />
                  <span className={styles.rubber}>CLEARED</span>
                  <span className={styles.owlTag}>“owl” 0.99</span>
                </>
              ) : game.art === "acro" ? (
                <svg viewBox="0 0 240 110" className={styles.acroSvg}>
                  <path d="M20 70 C56 66 84 60 112 54 C132 50 142 38 132 30 C122 22 112 32 122 40 C130 46 138 38 132 32" fill="none" stroke="#db493e" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 7" />
                  <path d="M20 70 C42 67 60 64 78 61 C110 72 158 82 208 58" fill="none" stroke="#2867b5" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="78" cy="61" r="7" fill="#fff" stroke="#2867b5" strokeWidth="3" />
                  <rect x="200" y="42" width="30" height="30" rx="5" fill="rgb(40 103 181 / 14%)" stroke="#2867b5" strokeWidth="2.5" />
                  <circle cx="20" cy="70" r="4" fill="#111" />
                </svg>
              ) : game.art === "survivors" ? (
                <>
                  <span className={styles.robot} />
                  <span className={`${styles.bug} ${styles.b1}`}>NaN</span>
                  <span className={`${styles.bug} ${styles.b2}`}>fit</span>
                  <span className={`${styles.bug} ${styles.b3}`}>?!</span>
                  <span className={`${styles.bug} ${styles.boss}`}>R2</span>
                </>
              ) : (
                <>
                  <span className={styles.sunDisc} />
                  <span className={styles.isle} />
                  <span className={styles.hill} />
                  <span className={styles.tree} />
                  <span className={styles.beam} />
                </>
              )}
            </div>
            <div className={styles.body}>
              <span className={styles.badge}>{game.badge}</span>
              <h2>{game.title}</h2>
              <p>{game.blurb}</p>
              <span className={styles.meta}>{game.meta}</span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
