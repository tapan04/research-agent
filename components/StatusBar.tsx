"use client";

import type { MissionStatus } from "@/lib/types";

const PIPELINE: { key: MissionStatus; label: string }[] = [
  { key: "idle", label: "Ready" },
  { key: "planning", label: "Planning" },
  { key: "researching", label: "Researching" },
  { key: "summarising", label: "Summarising" },
  { key: "done", label: "Complete" },
];

const STATUS_ORDER: Record<MissionStatus, number> = {
  idle: 0,
  planning: 1,
  researching: 2,
  summarising: 3,
  done: 4,
  error: -1,
};

type StatusBarProps = {
  status: MissionStatus;
};

export default function StatusBar({ status }: StatusBarProps) {
  const currentIndex = STATUS_ORDER[status];

  if (status === "error") {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-950/40 px-4 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="text-sm font-medium text-red-200">Something went wrong</span>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-1 sm:gap-0"
      role="status"
      aria-live="polite"
      aria-label={`Status: ${PIPELINE.find((s) => s.key === status)?.label ?? status}`}
    >
      {PIPELINE.map((step, index) => {
        const isComplete = currentIndex > index;
        const isCurrent = currentIndex === index;
        const isUpcoming = currentIndex < index;

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex items-center gap-2 px-2 py-1 sm:px-3">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition ${
                  isComplete
                    ? "bg-emerald-500/20 text-emerald-400"
                    : isCurrent
                      ? "bg-cyan-500/20 text-cyan-300 ring-2 ring-cyan-500/40"
                      : "bg-zinc-800 text-zinc-500"
                }`}
              >
                {isComplete ? (
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`hidden text-sm font-medium sm:inline ${
                  isCurrent
                    ? "text-cyan-200"
                    : isComplete
                      ? "text-zinc-300"
                      : isUpcoming
                        ? "text-zinc-500"
                        : "text-zinc-400"
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < PIPELINE.length - 1 && (
              <div
                className={`mx-0.5 h-px w-4 sm:w-8 ${
                  isComplete ? "bg-emerald-500/50" : "bg-zinc-700"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
