export type StepFinding = {
  step: string;
  findings: string;
};

function extractSummary(findings: string): string {
  const withoutSources = findings.split("**Sources**")[0].trim();
  const firstSentence = withoutSources.match(/^[^.!?]+[.!?]/);
  return firstSentence ? firstSentence[0] : withoutSources.slice(0, 200);
}

export function generateMarkdownReport(
  mission: string,
  stepFindings: StepFinding[]
): string {
  const summaryPoints = stepFindings
    .map((item) => extractSummary(item.findings))
    .filter(Boolean);

  const findingsSection = stepFindings
    .map(
      (item, index) =>
        `### ${index + 1}. ${item.step}\n\n${item.findings}`
    )
    .join("\n\n");

  const summaryBullets = summaryPoints
    .map((point) => `- ${point}`)
    .join("\n");

  return `# Research Report

## Mission

${mission}

## Executive Summary

${summaryBullets || "- Research completed using Tavily web search."}

## Detailed Findings

${findingsSection}

## Conclusion

This report was compiled from Tavily web search results across ${stepFindings.length} research steps. Review the sources cited in each section for full references.
`;
}
