// node --test lib/agent.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { wantsMarkdown, homeMarkdown, notFoundMarkdown, llmsTxt, businessJsonLd } from "./agent.ts";
import { MENU } from "./menu.ts";

test("Markdown only when the client asks for it at least as strongly as HTML", () => {
  assert.equal(wantsMarkdown("text/markdown"), true);
  assert.equal(wantsMarkdown("text/markdown, text/html;q=0.9"), true);
  assert.equal(wantsMarkdown("text/html, text/markdown"), true); // equal q: Markdown wins
  assert.equal(wantsMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(wantsMarkdown("text/markdown;q=0"), false);
  assert.equal(wantsMarkdown("TEXT/MARKDOWN; charset=utf-8"), true);
  // what browsers and curl send by default
  assert.equal(wantsMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
  assert.equal(wantsMarkdown("*/*"), false);
  assert.equal(wantsMarkdown(null), false);
  assert.equal(wantsMarkdown(""), false);
});

test("homepage Markdown lists every dish with its price", () => {
  const md = homeMarkdown();
  assert.match(md, /^# Jada's Bites/);
  for (const m of MENU) assert.ok(md.includes(`**${m.name}**`), m.name);
  assert.ok(md.length > 500);
});

test("404 Markdown explains the error and links to llms.txt and the sitemap", () => {
  const md = notFoundMarkdown("/nope`x");
  assert.match(md, /404/);
  assert.ok(md.includes("/llms.txt") && md.includes("/sitemap.xml"));
  assert.ok(!md.includes("`x"), "backticks in the path can't break the Markdown");
  assert.ok(md.length >= 20);
});

test("llms.txt follows the format: H1, summary quote, when-to-use section", () => {
  const t = llmsTxt();
  assert.match(t, /^# Jada's Bites\n\n> /);
  assert.match(t, /\n## When to use this\n/);
});

test("JSON-LD names the business with contact details and an address", () => {
  const j = businessJsonLd();
  assert.ok(j["@type"].includes("Organization"));
  assert.ok(j.telephone && j.email);
  assert.equal(j.address["@type"], "PostalAddress");
  assert.equal(j.makesOffer.length, MENU.length);
});
