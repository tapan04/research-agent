"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEPTH_OPTIONS, EXAMPLE_MISSIONS } from "@/lib/mission";
import type { AgentInput, ResearchDepth } from "@/lib/types";

type MissionInputProps = {
  input: AgentInput;
  disabled: boolean;
  onChange: (input: AgentInput) => void;
  onSubmit: () => void;
  onReset: () => void;
};

function FieldLabel({
  htmlFor,
  label,
  hint,
  optional,
}: {
  htmlFor: string;
  label: string;
  hint?: string;
  optional?: boolean;
}) {
  return (
    <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {optional && (
          <span className="ml-2 text-sm font-normal text-zinc-500">(optional)</span>
        )}
      </label>
      {hint && <span className="text-sm text-zinc-500">{hint}</span>}
    </div>
  );
}

export default function MissionInput({
  input,
  disabled,
  onChange,
  onSubmit,
  onReset,
}: MissionInputProps) {
  const missionRef = useRef<HTMLTextAreaElement>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const updateField = useCallback(
    <K extends keyof AgentInput>(key: K, value: AgentInput[K]) => {
      onChange({ ...input, [key]: value });
    },
    [input, onChange]
  );

  const applyExample = (mission: string) => {
    onChange({ ...input, mission });
    missionRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (!disabled && input.mission.trim().length >= 10) {
        onSubmit();
      }
    }
  };

  useEffect(() => {
    const textarea = missionRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 320)}px`;
  }, [input.mission]);

  const missionLength = input.mission.trim().length;
  const canSubmit = !disabled && missionLength >= 10;
  const hasContent =
    input.mission.trim() || input.context.trim() || input.constraints.trim();

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="card overflow-hidden">
        <div className="border-b border-zinc-700/50 bg-zinc-800/30 px-6 py-5">
          <h2 className="section-title">What do you want to research?</h2>
          <p className="section-desc">
            Describe your question clearly. The agent will plan steps, search the web, and write a summary for you.
          </p>
        </div>

        <div className="space-y-7 p-6">
          <div>
            <FieldLabel
              htmlFor="mission"
              label="Your research question"
              hint={missionLength > 0 ? `${missionLength} characters` : undefined}
            />
            <textarea
              ref={missionRef}
              id="mission"
              value={input.mission}
              onChange={(event) => updateField("mission", event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Example: What are the main challenges and recent breakthroughs in commercializing solid-state batteries?"
              rows={4}
              disabled={disabled}
              className="field-input resize-none"
            />
            {missionLength > 0 && missionLength < 10 && (
              <p className="mt-2.5 text-sm leading-relaxed text-amber-300/90">
                Please add a few more words so the agent understands your goal.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-zinc-800/25 p-4">
            <p className="mb-3 text-sm font-medium text-zinc-300">
              Need inspiration? Try one of these:
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_MISSIONS.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  disabled={disabled}
                  onClick={() => applyExample(example.mission)}
                  className="rounded-lg border border-zinc-600/60 bg-zinc-800/60 px-4 py-2 text-sm text-zinc-200 transition hover:border-cyan-500/40 hover:bg-cyan-950/30 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 field-label">How thorough should the research be?</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {DEPTH_OPTIONS.map((option) => {
                const selected = input.depth === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={disabled}
                    onClick={() => updateField("depth", option.value as ResearchDepth)}
                    aria-pressed={selected}
                    className={`rounded-xl border px-4 py-3.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      selected
                        ? "border-cyan-500/50 bg-cyan-950/25 ring-2 ring-cyan-500/20"
                        : "border-zinc-600/60 bg-zinc-950/40 hover:border-zinc-500"
                    }`}
                  >
                    <span
                      className={`block text-sm font-semibold ${
                        selected ? "text-cyan-200" : "text-zinc-200"
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="mt-1 block text-sm text-zinc-400">
                      {option.description} · {option.stepHint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-700/40">
            <button
              type="button"
              onClick={() => setShowAdvanced((open) => !open)}
              aria-expanded={showAdvanced}
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium text-zinc-300 transition hover:bg-zinc-800/30 hover:text-zinc-100"
            >
              <span>Additional details (optional)</span>
              <svg
                className={`h-5 w-5 shrink-0 text-zinc-500 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showAdvanced && (
              <div className="space-y-5 border-t border-zinc-700/40 px-4 py-5">
                <div>
                  <FieldLabel htmlFor="context" label="Background" optional />
                  <textarea
                    id="context"
                    value={input.context}
                    onChange={(event) => updateField("context", event.target.value)}
                    placeholder="Share anything you already know, or why this topic matters to you."
                    rows={3}
                    disabled={disabled}
                    className="field-input resize-none text-sm"
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="constraints" label="Focus areas or limits" optional />
                  <textarea
                    id="constraints"
                    value={input.constraints}
                    onChange={(event) => updateField("constraints", event.target.value)}
                    placeholder="E.g. focus on the US market, last 2 years only, compare top 3 companies…"
                    rows={3}
                    disabled={disabled}
                    className="field-input resize-none text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-zinc-700/50 bg-zinc-800/20 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-sm text-zinc-500 sm:text-left">
            Press{" "}
            <kbd className="rounded-md border border-zinc-600 bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-zinc-400">
              ⌘ Enter
            </kbd>{" "}
            to start
          </p>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {hasContent && (
              <button
                type="button"
                onClick={onReset}
                disabled={disabled}
                className="btn-secondary w-full sm:w-auto"
              >
                Clear form
              </button>
            )}
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              className="btn-primary w-full sm:min-w-[160px]"
            >
              {disabled ? "Research in progress…" : "Start research"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
