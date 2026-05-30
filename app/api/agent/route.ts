import { NextRequest } from "next/server";
import { getAnthropicClient, MODEL } from "@/lib/anthropic";
import { getTavilyClient } from "@/lib/tavily";
import { encodeEvent } from "@/lib/types";

type TavilyResult = {
  title?: string;
  url?: string;
  content?: string;
};

function formatSearchResults(results: TavilyResult[]): string {
  if (results.length === 0) {
    return "No web search results were returned.";
  }

  return results
    .map((result, index) => {
      const title = result.title ?? "Untitled";
      const url = result.url ?? "No URL";
      const content = result.content ?? "No content available.";
      return `[${index + 1}] ${title}\nURL: ${url}\n${content}`;
    })
    .join("\n\n");
}

async function extractFindings(
  step: string,
  missionBrief: string,
  searchContext: string,
  hadResults: boolean
): Promise<string> {
  const anthropic = getAnthropicClient();

  const userPrompt = hadResults
    ? `Overall mission brief:
${missionBrief}

Research step: ${step}

Web search results:
${searchContext}

Extract the key findings from these results in 2–3 concise sentences. Focus on facts relevant to the step and the overall mission.`
    : `Overall mission brief:
${missionBrief}

Research step: ${step}

No web search results were available. Use your own knowledge to address this step in 2–3 concise sentences, and explicitly note that the answer is based on general knowledge because no search results were found.`;

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 512,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No findings generated");
  }

  return textBlock.text.trim();
}

async function generateReport(
  missionBrief: string,
  findings: { step: string; findings: string }[]
): Promise<string> {
  const anthropic = getAnthropicClient();

  const compiledFindings = findings
    .map(
      (item, index) =>
        `### Step ${index + 1}: ${item.step}\n${item.findings}`
    )
    .join("\n\n");

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `${missionBrief}

Research findings:
${compiledFindings}

Write a structured markdown report that synthesizes these findings. Include:
- A clear title
- An executive summary
- Key findings organized by theme
- Conclusions and recommended next steps

Use proper markdown formatting with headings, bullet points, and emphasis where appropriate.`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No report generated");
  }

  return textBlock.text.trim();
}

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
  const missionBrief = body.brief?.trim() || mission;
  const steps = body.steps?.map((step) => step.trim()).filter(Boolean);

  if (!mission || !missionBrief || !steps || steps.length === 0) {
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
        getAnthropicClient();
        getTavilyClient();

        for (let index = 0; index < steps.length; index++) {
          const step = steps[index];

          emit({ type: "step_start", step, index });

          let searchContext = "";
          let hadResults = false;

          try {
            const tvly = getTavilyClient();
            const searchResponse = await tvly.search(step, { maxResults: 5 });
            const results = (searchResponse.results ?? []) as TavilyResult[];
            hadResults = results.length > 0;
            searchContext = formatSearchResults(results);
          } catch {
            searchContext = "Web search failed. Proceeding with model knowledge.";
            hadResults = false;
          }

          const findings = await extractFindings(
            step,
            missionBrief,
            searchContext,
            hadResults
          );

          allFindings.push({ step, findings });
          emit({ type: "step_result", step, index, findings });
        }

        const report = await generateReport(missionBrief, allFindings);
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
