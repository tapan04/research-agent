export type ResearchDepth = "quick" | "standard" | "thorough";

export type AgentInput = {
  mission: string;
  context: string;
  constraints: string;
  depth: ResearchDepth;
};

export type MissionStatus =
  | "idle"
  | "planning"
  | "researching"
  | "summarising"
  | "done"
  | "error";

export type StepState = {
  name: string;
  index: number;
  status: "pending" | "active" | "complete" | "error";
  findings?: string;
  error?: string;
};

export type StreamEvent =
  | { type: "step_start"; step: string; index: number }
  | {
      type: "step_result";
      step: string;
      index: number;
      findings: string;
    }
  | { type: "mission_complete"; report: string }
  | { type: "error"; message: string };

export function encodeEvent(event: StreamEvent): string {
  return JSON.stringify(event) + "\n";
}
