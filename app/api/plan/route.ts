import { NextRequest, NextResponse } from "next/server";
import { planResearchSteps } from "@/lib/planner";
import type { ResearchDepth } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      mission?: string;
      depth?: ResearchDepth;
    };
    const mission = body.mission?.trim();
    const depth = body.depth ?? "standard";

    if (!mission) {
      return NextResponse.json(
        { error: "Mission is required" },
        { status: 400 }
      );
    }

    const steps = planResearchSteps(mission, depth);
    return NextResponse.json({ steps });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate plan";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
