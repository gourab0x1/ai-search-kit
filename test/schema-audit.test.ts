import test from "node:test";
import assert from "node:assert/strict";
import { buildFaqSchema, buildOrganizationSchema, buildWebSiteSchema, serializeJsonLd } from "../src/schema.ts";
import { evaluateSiteSignals } from "../src/audit.ts";

test("buildOrganizationSchema and serializeJsonLd escape dangerous script characters", () => {
  const schema = buildOrganizationSchema({
    url: "https://www.kynetiqlabs.com",
    name: "Kynetiq Labs",
    type: "ProfessionalService",
    founderName: "Gourab Paul",
    services: ["Brand identity", "AI search optimization"],
  });

  assert.equal(schema["@type"], "ProfessionalService");
  const serialized = serializeJsonLd({ ...schema, note: "</script><script>alert(1)</script>" });
  assert.equal(serialized.includes("<"), false);
  assert.equal(serialized.includes("\\u003c"), true);
});

test("buildFaqSchema and buildWebSiteSchema produce valid schema.org nodes", () => {
  const faq = buildFaqSchema([{ question: "How do engagements work?", answer: "Fixed scope, timeline, and price." }]);
  const site = buildWebSiteSchema({ url: "https://www.kynetiqlabs.com", name: "Kynetiq Labs" });

  assert.equal(faq["@type"], "FAQPage");
  assert.equal(Array.isArray(faq.mainEntity), true);
  assert.equal(site["@id"], "https://www.kynetiqlabs.com/#website");
});

test("evaluateSiteSignals scores complete AI search configuration at 100", () => {
  const result = evaluateSiteSignals({
    url: "https://www.kynetiqlabs.com",
    robotsTxt: "User-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /",
    llmsTxt: "# Kynetiq Labs\n\n> Studio\n\n- [Home](https://www.kynetiqlabs.com/)\n- [FAQ](https://www.kynetiqlabs.com/faq)\n",
    sitemapXml: '<?xml version="1.0"?><urlset></urlset>',
    homeHtml: '<html><head><script type="application/ld+json">{"@type":"WebSite"}</script></head></html>',
  });

  assert.equal(result.score, 100);
  assert.deepEqual(result.recommendations, []);
});

test("evaluateSiteSignals flags missing llms.txt and JSON-LD", () => {
  const result = evaluateSiteSignals({
    url: "https://example.com",
    robotsTxt: "User-agent: *\nAllow: /",
  });

  assert.equal(result.score, 15);
  assert.equal(result.recommendations.length, 4);
});
