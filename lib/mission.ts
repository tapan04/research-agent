import type { AgentInput, ResearchDepth } from "@/lib/types";

export const EXAMPLE_MISSIONS = [
  {
    label: "Solid-state batteries",
    mission:
      "Compare the latest developments in solid-state batteries and their commercial viability",
  },
  {
    label: "AI coding tools",
    mission:
      "Analyze how AI coding assistants are changing software development workflows in 2025",
  },
  {
    label: "Remote work trends",
    mission:
      "Research the long-term impact of remote work on productivity and company culture",
  },
] as const;

export const DEPTH_OPTIONS: {
  value: ResearchDepth;
  label: string;
  description: string;
  stepHint: string;
}[] = [
  {
    value: "quick",
    label: "Quick",
    description: "Fast overview",
    stepHint: "3 focused steps",
  },
  {
    value: "standard",
    label: "Standard",
    description: "Balanced depth",
    stepHint: "4–5 steps",
  },
  {
    value: "thorough",
    label: "Thorough",
    description: "Comprehensive",
    stepHint: "5–6 steps",
  },
];

export const DEFAULT_AGENT_INPUT: AgentInput = {
  mission: "",
  context: "",
  constraints: "",
  depth: "standard",
};

export function buildMissionBrief(input: AgentInput): string {
  const sections = [`Mission: ${input.mission.trim()}`];

  if (input.context.trim()) {
    sections.push(`Background context:\n${input.context.trim()}`);
  }

  if (input.constraints.trim()) {
    sections.push(`Constraints and focus:\n${input.constraints.trim()}`);
  }

  const depthGuide = {
    quick: "Plan exactly 3 focused research steps.",
    standard: "Plan 4–5 research steps with balanced coverage.",
    thorough: "Plan 5–6 comprehensive research steps.",
  }[input.depth];

  sections.push(`Research depth: ${depthGuide}`);

  return sections.join("\n\n");
}
