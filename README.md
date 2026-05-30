# Research Agent

A Next.js 14 research agent that plans missions, searches the web with Tavily, and streams results to the UI in real time.

## Setup

1. Copy environment variables:

```bash
cp .env.local.example .env.local
```

2. Add your Tavily API key to `.env.local`:

```
TAVILY_API_KEY=your_key_here
```

Get a key at [tavily.com](https://tavily.com/).

3. Install dependencies and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Architecture

- **`POST /api/plan`** — Builds 3–6 Tavily search queries from the mission and depth setting
- **`POST /api/agent`** — Streams NDJSON events as each step is researched via Tavily search (with AI-generated answers and source links)
- **UI** — Consumes the stream with `fetch` + `ReadableStream`, updates the activity feed live, and renders the final markdown report

## Tech Stack

- Next.js 14 (App Router)
- TypeScript + Tailwind CSS
- Tavily SDK (web search + answers)
- react-markdown + remark-gfm
