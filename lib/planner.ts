import type { ResearchDepth } from "@/lib/types";

const STEP_COUNTS: Record<ResearchDepth, number> = {
  quick: 3,
  standard: 4,
  thorough: 6,
};

function buildStepTemplates(mission: string): string[] {
  return [
    `Overview and background: ${mission}`,
    `Latest news and recent developments: ${mission}`,
    `Key challenges, risks, and opportunities: ${mission}`,
    `Expert analysis and industry perspectives: ${mission}`,
    `Market data, statistics, and trends: ${mission}`,
    `Future outlook and predictions: ${mission}`,
  ];
}

export function planResearchSteps(
  mission: string,
  depth: ResearchDepth = "standard"
): string[] {
  const count = STEP_COUNTS[depth];
  return buildStepTemplates(mission.trim()).slice(0, count);
}
