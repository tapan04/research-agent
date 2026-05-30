import { NextRequest, NextResponse } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import type { ResearchDepth } from "@/lib/types";

const SYSTEM_PROMPT = `You are a research planner. Given a mission brief, return ONLY a JSON array of specific research steps needed to complete it. Each step should be a clear, searchable query or action. No explanation, just the JSON array.`;

const DEPTH_STEP_COUNTS: Record<ResearchDepth, { min: number; max: number }> = {
  quick: { min: 3, max: 3 },
  standard: { min: 4, max: 5 },
  thorough: { min: 5, max: 6 },
};

function parseSteps(text: string, depth: ResearchDepth): string[] {
  const { min, max } = DEPTH_STEP_COUNTS[depth];
  const trimmed = text.trim();
  const jsonMatch = trimmed.match(/\[[\s\S]*\]/);
  const candidate = jsonMatch ? jsonMatch[0] : trimmed;

  const parsed = JSON.parse(candidate) as unknown;

  if (!Array.isArray(parsed)) {
    throw new Error("Planner did not return a JSON array");
  }

  const steps = parsed
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  if (steps.length < min || steps.length > max) {
    throw new Error(`Planner must return between ${min} and ${max} steps`);
  }

  return steps;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      mission?: string;
      brief?: string;
      depth?: ResearchDepth;
    };
    const mission = body.mission?.trim();
    const brief = (body.brief?.trim() || mission) ?? "";
    const depth = body.depth ?? "standard";

    if (!mission || !brief) {
      return NextResponse.json(
        { error: "Mission is required" },
        { status: 400 }
      );
    }

    const { min, max } = DEPTH_STEP_COUNTS[depth];
    const depthPrompt = `Return a JSON array of ${min === max ? min : `${min}–${max}`} research steps.`;

    const anthropic = getAnthropicClient();
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: `${SYSTEM_PROMPT}\n\n${depthPrompt}`,
      messages: [
        {
          role: "user",
          content: brief,
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from planner");
    }

    const steps = parseSteps(textBlock.text, depth);
    return NextResponse.json({ steps });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate plan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
