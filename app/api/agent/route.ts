import { NextRequest } from "next/server";
import { generateMarkdownReport } from "@/lib/report";
import { getTavilyClient } from "@/lib/tavily";
import { researchStep } from "@/lib/tavily-research";
import { encodeEvent } from "@/lib/types";

export async function POST(request: NextRequest) {
  let body: { mission?: string; brief?: string; steps?: string[] };

  try {
    body = (await request.json()) as {
      mission?: string;
      brief?: string;
      steps?: string[];
    };
  } catch {
    return new Response(
      encodeEvent({ type: "error", message: "Invalid request body" }),
      {
        status: 400,
        headers: { "Content-Type": "application/x-ndjson" },
      }
    );
  }

  const mission = body.mission?.trim();
  const steps = body.steps?.map((step) => step.trim()).filter(Boolean);

  if (!mission || !steps || steps.length === 0) {
    return new Response(
      encodeEvent({
        type: "error",
        message: "Mission and steps are required",
      }),
      {
        status: 400,
        headers: { "Content-Type": "application/x-ndjson" },
      }
    );
  }

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: Parameters<typeof encodeEvent>[0]) => {
        controller.enqueue(new TextEncoder().encode(encodeEvent(event)));
      };

      const allFindings: { step: string; findings: string }[] = [];

      try {
        getTavilyClient();

        for (let index = 0; index < steps.length; index++) {
          const step = steps[index];

          emit({ type: "step_start", step, index });

          let findings: string;

          try {
            const result = await researchStep(step);
            findings = result.findings;
          } catch {
            findings =
              "Web search failed for this step. Please try running the mission again.";
          }

          allFindings.push({ step, findings });
          emit({ type: "step_result", step, index, findings });
        }

        const report = generateMarkdownReport(mission, allFindings);
        emit({ type: "mission_complete", report });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Agent execution failed";
        emit({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
