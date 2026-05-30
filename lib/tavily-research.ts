import { getTavilyClient } from "@/lib/tavily";

export type TavilySearchResult = {
  title: string;
  url: string;
  content: string;
};

export type StepResearch = {
  findings: string;
  sources: TavilySearchResult[];
};

function formatSources(sources: TavilySearchResult[]): string {
  if (sources.length === 0) {
    return "";
  }

  const lines = sources.map(
    (source, index) => `${index + 1}. [${source.title}](${source.url})`
  );

  return `\n\n**Sources**\n${lines.join("\n")}`;
}

function formatResultsAsFindings(results: TavilySearchResult[]): string {
  const snippets = results
    .slice(0, 3)
    .map((result) => result.content.trim())
    .filter(Boolean);

  if (snippets.length === 0) {
    return "No usable content was returned from web search.";
  }

  return snippets.join(" ");
}

export async function researchStep(query: string): Promise<StepResearch> {
  const tvly = getTavilyClient();

  const response = await tvly.search(query, {
    maxResults: 5,
    includeAnswer: true,
    searchDepth: "advanced",
  });

  const sources: TavilySearchResult[] = (response.results ?? []).map(
    (result) => ({
      title: result.title,
      url: result.url,
      content: result.content,
    })
  );

  let findings: string;

  if (response.answer?.trim()) {
    findings = response.answer.trim();
  } else if (sources.length > 0) {
    findings = formatResultsAsFindings(sources);
  } else {
    findings = "No web results were found for this query.";
  }

  return {
    findings: findings + formatSources(sources),
    sources,
  };
}
