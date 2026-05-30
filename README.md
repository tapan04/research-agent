# Research Agent

A Next.js 14 research agent that plans missions with Claude, executes each step with Tavily web search, and streams results to the UI in real time.

## Setup

1. Copy environment variables:

```bash
cp .env.local.example .env.local
```

2. Add your API keys to `.env.local`:

```
ANTHROPIC_API_KEY=your_key_here
TAVILY_API_KEY=your_key_here
```

3. Install dependencies and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

- **`POST /api/plan`** — Breaks a mission into 3–6 research steps using Claude
- **`POST /api/agent`** — Streams NDJSON events as each step is researched and summarized
- **UI** — Consumes the stream with `fetch` + `ReadableStream`, updates the activity feed live, and renders the final markdown report

## Tech Stack

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- Anthropic SDK (`claude-sonnet-4-20250514`)
- Tavily SDK
- react-markdown + remark-gfm
