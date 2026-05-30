"use client";

import { useEffect, useState } from "react";
import type { StepState } from "@/lib/types";

type StepFeedProps = {
  steps: StepState[];
};

function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent"
      aria-hidden="true"
    />
  );
}

function StepItem({ step, isLast }: { step: StepState; isLast: boolean }) {
  const [open, setOpen] = useState(
    step.status === "active" || step.status === "complete"
  );

  useEffect(() => {
    if (step.status === "complete" && step.findings) {
      setOpen(true);
    }
  }, [step.status, step.findings]);

  const canExpand = step.status === "complete" && !!step.findings;
  const statusLabel =
    step.status === "active"
      ? "In progress"
      : step.status === "complete"
        ? "Done"
        : step.status === "error"
          ? "Failed"
          : "Waiting";

  return (
    <div className="animate-slide-in">
      <div className="flex gap-4">
        <div className="flex flex-col items-center pt-0.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
              step.status === "complete"
                ? "border-emerald-500/50 bg-emerald-500/10"
                : step.status === "active"
                  ? "border-cyan-500/50 bg-cyan-500/10"
                  : step.status === "error"
                    ? "border-red-500/50 bg-red-500/10"
                    : "border-zinc-600 bg-zinc-800/50"
            }`}
          >
            {step.status === "active" && <Spinner />}
            {step.status === "complete" && (
              <svg className="h-4 w-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
            {step.status === "pending" && (
              <span className="text-sm font-medium text-zinc-500">{step.index + 1}</span>
            )}
            {step.status === "error" && (
              <span className="text-sm font-bold text-red-400">!</span>
            )}
          </div>
          {!isLast && (
            <div
              className={`mt-2 w-0.5 flex-1 min-h-[32px] rounded-full ${
                step.status === "complete" ? "bg-emerald-500/40" : "bg-zinc-700"
              }`}
            />
          )}
        </div>

        <div className="min-w-0 flex-1 pb-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Step {step.index + 1}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                step.status === "active"
                  ? "bg-cyan-500/15 text-cyan-300"
                  : step.status === "complete"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : step.status === "error"
                      ? "bg-red-500/15 text-red-300"
                      : "bg-zinc-800 text-zinc-500"
              }`}
            >
              {statusLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => canExpand && setOpen((value) => !value)}
            disabled={!canExpand}
            className={`mt-1.5 flex w-full items-start justify-between gap-3 text-left ${
              canExpand ? "cursor-pointer hover:opacity-90" : "cursor-default"
            }`}
          >
            <p
              className={`text-base leading-relaxed ${
                step.status === "active"
                  ? "font-medium text-cyan-100"
                  : step.status === "complete"
                    ? "text-zinc-100"
                    : "text-zinc-400"
              }`}
            >
              {step.name}
            </p>
            {canExpand && (
              <svg
                className={`mt-1 h-5 w-5 shrink-0 text-zinc-500 transition-transform ${open ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            )}
          </button>

          {step.status === "active" && (
            <p className="mt-2 text-sm text-cyan-400/80">
              Searching the web and analysing results…
            </p>
          )}

          {canExpand && open && step.findings && (
            <div className="mt-4 rounded-xl border border-zinc-700/50 bg-zinc-950/50 px-4 py-4">
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-zinc-500">
                Key findings
              </p>
              <p className="text-base leading-relaxed text-zinc-300">{step.findings}</p>
            </div>
          )}

          {step.error && (
            <p className="mt-2 text-sm text-red-400">{step.error}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function StepFeed({ steps }: StepFeedProps) {
  if (steps.length === 0) return null;

  const completed = steps.filter((s) => s.status === "complete").length;
  const active = steps.find((s) => s.status === "active");

  return (
    <div className="card p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-zinc-700/50 pb-5">
        <div>
          <h2 className="section-title">Research progress</h2>
          <p className="section-desc">
            {active
              ? `Working on step ${active.index + 1} of ${steps.length}…`
              : completed === steps.length
                ? "All steps finished."
                : `${completed} of ${steps.length} steps complete`}
          </p>
        </div>
        <div className="rounded-full bg-zinc-800 px-4 py-1.5 text-sm font-medium text-zinc-300">
          {completed}/{steps.length} done
        </div>
      </div>

      <div>
        {steps.map((step, index) => (
          <StepItem
            key={`${step.index}-${step.name}`}
            step={step}
            isLast={index === steps.length - 1}
          />
        ))}
      </div>
    </div>
  );
}
