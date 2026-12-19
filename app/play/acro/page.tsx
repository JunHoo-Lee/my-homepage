import type { Metadata } from "next";

import AcroClient from "./AcroClient";

export const metadata: Metadata = {
  title: "Back Up a Bit: the ACRO game | Junhoo Lee",
  description:
    "A game about “ACRO: Actor–Critic Rollout Orchestration” (ICLR 2027): the robot policy is frozen, so you play the critic that decides when an attempt is over and where the next one begins.",
  alternates: { canonical: "/play/acro" },
  openGraph: {
    title: "Back Up a Bit: the ACRO game",
    description: "You cannot change the robot. You can choose where it tries again. A game about actor-critic rollout orchestration.",
  },
};

export default function AcroGamePage() {
  return <AcroClient />;
}
