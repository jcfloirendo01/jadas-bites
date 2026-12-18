// Markdown for AI agents: a request with "Accept: text/markdown" gets the homepage as Markdown,
// and an unknown path gets a Markdown 404. Browsers (Accept: text/html) get the normal pages.
import { NextRequest, NextResponse } from "next/server";
import { PAGES, homeMarkdown, notFoundMarkdown, wantsMarkdown } from "./lib/agent.ts";

const MD = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" };

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname.replace(/\/+$/, "") || "/";
  if (wantsMarkdown(req.headers.get("accept"))) {
    if (path === "/") return new NextResponse(homeMarkdown(), { headers: MD });
    if (!PAGES.includes(path)) return new NextResponse(notFoundMarkdown(path), { status: 404, headers: MD });
  }
  // the homepage's answer depends on Accept, so caches must keep the two apart
  const res = NextResponse.next();
  if (path === "/") res.headers.append("Vary", "Accept");
  return res;
}

// pages only: not the API, Next's own files, or files with an extension (images, llms.txt, sitemap.xml)
export const config = { matcher: ["/((?!api/|_next/|email-art/|.*\\.[a-z0-9]+$).*)"] };
