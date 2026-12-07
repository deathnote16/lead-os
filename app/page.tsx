import type { Metadata } from "next";
import PhaseZero from "./phase-zero";

export const metadata: Metadata = {
  title: "LeadOS | Phase 0 research pilot",
  description: "Review permitted sources and benchmark website opportunity research.",
};

export default function Home() {
  return <PhaseZero />;
}
