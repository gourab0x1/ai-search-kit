import test from "node:test";
import assert from "node:assert/strict";
import { generateLlmsTxt, parseLlmsTxt } from "../src/llms.ts";
import { AI_CRAWLERS, generateAiRobots } from "../src/robots.ts";

test("generateLlmsTxt formats heading, blockquote, sections, and links", () => {
  const output = generateLlmsTxt({
    name: "Kynetiq Labs",
    summary: "Brand, web, launch films, and AI GTM systems.",
    sections: [
      { title: "Services", items: ["Brand identity", "AI search optimization"] },
      {
        title: "Pages",
        items: [
          {
            label: "Studio playlist",
            url: "https://www.kynetiqlabs.com/studio/playlist",
            description: "records on rotation",
          },
        ],
      },
    ],
    contact: ["https://www.kynetiqlabs.com/start-a-project"],
  });

  const parsed = parseLlmsTxt(output);
  assert.equal(parsed.name, "Kynetiq Labs");
  assert.equal(parsed.summary, "Brand, web, launch films, and AI GTM systems.");
  assert.deepEqual(parsed.sections, ["Services", "Pages", "Contact"]);
  assert.equal(parsed.linkCount, 1);
});

test("generateAiRobots emits crawler rules and normalized sitemaps", () => {
  const robots = generateAiRobots({
    siteUrl: "https://www.kynetiqlabs.com/",
    disallow: ["/api/", "/portfolio/"],
    blockAiCrawlers: ["Google-Extended"],
    sitemaps: ["/sitemap.xml", "https://www.kynetiqlabs.com/resources/sitemap.xml"],
  });

  assert.match(robots, /User-agent: GPTBot\nAllow: \/\nDisallow: \/api\/\nDisallow: \/portfolio\//);
  assert.match(robots, /User-agent: Google-Extended\nDisallow: \//);
  assert.match(robots, /Sitemap: https:\/\/www\.kynetiqlabs\.com\/sitemap\.xml/);
  assert.equal(AI_CRAWLERS.includes("ClaudeBot"), true);
});
