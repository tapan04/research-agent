"use client";

import { useCallback, useState } from "react";
import MissionInput from "@/components/MissionInput";
import ReportView from "@/components/ReportView";
import StatusBar from "@/components/StatusBar";
import StepFeed from "@/components/StepFeed";
import { buildMissionBrief, DEFAULT_AGENT_INPUT } from "@/lib/mission";
import type { AgentInput, MissionStatus, StepState, StreamEvent } from "@/lib/types";

function parseStreamLine(line: string): StreamEvent | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as StreamEvent;
  } catch {
    return null;
  }
}

export default function HomePage() {
  const [input, setInput] = useState<AgentInput>(DEFAULT_AGENT_INPUT);
  const [status, setStatus] = useState<MissionStatus>("idle");
  const [steps, setSteps] = useState<StepState[]>([]);
  const [report, setReport] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const runMission = useCallback(async () => {
    const trimmedMission = input.mission.trim();
    if (!trimmedMission || trimmedMission.length < 10 || isRunning) return;

    const missionBrief = buildMissionBrief(input);

    setIsRunning(true);
    setStatus("planning");
    setSteps([]);
    setReport("");
    setError(null);

    try {
      const planResponse = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mission: trimmedMission,
          brief: missionBrief,
          depth: input.depth,
        }),
      });

      const planData = (await planResponse.json()) as {
        steps?: string[];
        error?: string;
      };

      if (!planResponse.ok || !planData.steps) {
        throw new Error(planData.error ?? "Failed to create research plan");
      }

      setSteps(
        planData.steps.map((name, index) => ({
          name,
          index,
          status: "pending" as const,
        }))
      );
      setStatus("researching");

      const agentResponse = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mission: trimmedMission,
          brief: missionBrief,
          steps: planData.steps,
        }),
      });

      if (!agentResponse.ok || !agentResponse.body) {
        throw new Error("Failed to start research agent");
      }

      const reader = agentResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const event = parseStreamLine(line);
          if (!event) continue;

          if (event.type === "step_start") {
            setSteps((current) =>
              current.map((step) =>
                step.index === event.index ? { ...step, status: "active" } : step
              )
            );
          }

          if (event.type === "step_result") {
            setSteps((current) => {
              const updated = current.map((step) =>
                step.index === event.index
                  ? { ...step, status: "complete" as const, findings: event.findings }
                  : step
              );
              if (updated.every((step) => step.status === "complete")) {
                setStatus("summarising");
              }
              return updated;
            });
          }

          if (event.type === "mission_complete") {
            setReport(event.report);
            setStatus("done");
          }

          if (event.type === "error") {
            throw new Error(event.message);
          }
        }
      }

      if (buffer.trim()) {
        const event = parseStreamLine(buffer);
        if (event?.type === "mission_complete") {
          setReport(event.report);
          setStatus("done");
        } else if (event?.type === "error") {
          throw new Error(event.message);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setStatus("error");
    } finally {
      setIsRunning(false);
    }
  }, [input, isRunning]);

  const resetInput = useCallback(() => {
    setInput(DEFAULT_AGENT_INPUT);
  }, []);

  const hasResults = steps.length > 0 || report;

  return (
    <main className="min-h-screen bg-[#0f1117]">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(6,182,212,0.08)_0%,_transparent_55%)]" />

      <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:max-w-4xl lg:px-8">
        <header className="mb-10 text-center sm:mb-12">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            Research Agent
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-zinc-400">
            Ask a question, and the agent will search the web, gather findings, and deliver a clear report.
          </p>
          <div className="mt-8">
            <StatusBar status={status} />
          </div>
        </header>

        <section className={hasResults ? "mb-10" : ""}>
          <MissionInput
            input={input}
            disabled={isRunning}
            onChange={setInput}
            onSubmit={runMission}
            onReset={resetInput}
          />
        </section>

        {error && (
          <div
            className="mb-8 flex gap-3 rounded-xl border border-red-500/30 bg-red-950/30 px-5 py-4"
            role="alert"
          >
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="font-medium text-red-200">Unable to complete research</p>
              <p className="mt-1 text-sm leading-relaxed text-red-300/90">{error}</p>
            </div>
          </div>
        )}

        {hasResults && (
          <div className="space-y-8">
            <StepFeed steps={steps} />
            <ReportView report={report} />
          </div>
        )}
      </div>
    </main>
  );
}
