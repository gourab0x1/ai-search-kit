# ai-search-kit

[![CI](https://github.com/gourab0x1/ai-search-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/gourab0x1/ai-search-kit/actions/workflows/ci.yml)

Zero-dependency TypeScript toolkit for AI search optimization (GEO / LLMO), extracted from production work at [Kynetiq Labs](https://www.kynetiqlabs.com).

## What it solves

Modern discovery happens across traditional search engines and AI answer engines (`ChatGPT`, `Claude`, `Perplexity`, `Google AI Overviews`). Most sites either miss machine-readable summaries entirely or emit fragmented metadata that crawlers ignore.

`ai-search-kit` gives web teams four deterministic building blocks with zero runtime dependencies:

1. **`/llms.txt` generation & validation** (`generateLlmsTxt`, `parseLlmsTxt`)
2. **AI-crawler `robots.txt` policies** (`generateAiRobots`, `AI_CRAWLERS`)
3. **XSS-safe schema.org JSON-LD builders** (`buildOrganizationSchema`, `buildFaqSchema`, `buildWebSiteSchema`, `serializeJsonLd`)
4. **Live site readiness auditing** (`auditSite`, `evaluateSiteSignals`)

## Usage in Next.js App Router

### 1. Serve `/llms.txt`

```ts
// src/app/llms.txt/route.ts
import { generateLlmsTxt } from "ai-search-kit";

export function GET() {
  const body = generateLlmsTxt({
    name: "Kynetiq Labs",
    summary: "Brand identities, launch websites, films, and AI GTM systems.",
    sections: [
      {
        title: "Pages",
        items: [
          { label: "Home", url: "https://www.kynetiqlabs.com/", description: "Studio overview" },
          { label: "FAQ", url: "https://www.kynetiqlabs.com/faq", description: "Pricing and process" },
        ],
      },
    ],
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
```

### 2. Configure AI crawlers in `robots.ts`

```ts
import { generateAiRobots } from "ai-search-kit";

const robots = generateAiRobots({
  siteUrl: "https://www.kynetiqlabs.com",
  disallow: ["/api/", "/portfolio/"],
  sitemaps: ["/sitemap.xml"],
});
```

### 3. Embed safe JSON-LD

```ts
import { buildOrganizationSchema, serializeJsonLd } from "ai-search-kit";

const jsonLd = serializeJsonLd(
  buildOrganizationSchema({
    url: "https://www.kynetiqlabs.com",
    name: "Kynetiq Labs",
    type: "ProfessionalService",
    founderName: "Gourab Paul",
    services: ["Brand identity", "Website revamps", "AI search optimization"],
  }),
);
```

### 4. Audit a live site

```ts
import { auditSite } from "ai-search-kit";

const report = await auditSite("https://www.kynetiqlabs.com");
console.log(report.score, report.recommendations);
```

## Running Tests

Requires Node.js 22+ (runs native TypeScript directly with zero install step):

```bash
npm test
```

## Author

Built by [Gourab Paul](https://www.linkedin.com/in/gourab-paul/) at [Kynetiq Labs](https://www.kynetiqlabs.com).

## License

MIT
