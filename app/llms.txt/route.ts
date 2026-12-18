// llms.txt (https://llmstxt.org): a short Markdown guide to the site for AI agents
import { llmsTxt } from "@/lib/agent.ts";

export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
