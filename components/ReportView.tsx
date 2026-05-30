"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type ReportViewProps = {
  report: string;
};

export default function ReportView({ report }: ReportViewProps) {
  if (!report) return null;

  return (
    <div className="card animate-slide-in overflow-hidden">
      <div className="border-b border-zinc-700/50 bg-zinc-800/30 px-6 py-5">
        <h2 className="section-title">Your research report</h2>
        <p className="section-desc">
          A summary of everything the agent found, organised for easy reading.
        </p>
      </div>
      <article className="prose-report max-w-none px-6 py-6 sm:px-8 sm:py-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{report}</ReactMarkdown>
      </article>
    </div>
  );
}
