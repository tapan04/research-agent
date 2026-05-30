import { tavily } from "@tavily/core";

let client: ReturnType<typeof tavily> | null = null;

export function getTavilyClient() {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("TAVILY_API_KEY is not configured");
  }

  if (!client) {
    client = tavily({ apiKey: process.env.TAVILY_API_KEY });
  }

  return client;
}
