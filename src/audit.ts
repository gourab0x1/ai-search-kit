import { parseLlmsTxt } from "./llms.ts";

export interface SiteAuditInput {
  url: string;
  robotsTxt?: string | null;
  llmsTxt?: string | null;
  sitemapXml?: string | null;
  homeHtml?: string | null;
}

export interface SiteAuditResult {
  url: string;
  score: number;
  checks: {
    hasRobotsTxt: boolean;
    mentionsAiCrawlers: boolean;
    hasLlmsTxt: boolean;
    llmsLinkCount: number;
    hasSitemap: boolean;
    jsonLdCount: number;
  };
  recommendations: string[];
}

const AI_BOT_PATTERN = /(GPTBot|OAI-SearchBot|ClaudeBot|PerplexityBot|Google-Extended)/i;
const JSON_LD_PATTERN = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;

/**
 * Evaluates raw site artifacts (`robots.txt`, `llms.txt`, `sitemap.xml`, homepage HTML)
 * and produces a weighted readiness score out of 100.
 */
export function evaluateSiteSignals(input: SiteAuditInput): SiteAuditResult {
  const robots = input.robotsTxt ?? "";
  const llms = input.llmsTxt ?? "";
  const sitemap = input.sitemapXml ?? "";
  const html = input.homeHtml ?? "";

  const hasRobotsTxt = robots.trim().length > 0;
  const mentionsAiCrawlers = AI_BOT_PATTERN.test(robots);
  const parsedLlms = llms.trim().length > 0 ? parseLlmsTxt(llms) : null;
  const hasLlmsTxt = Boolean(parsedLlms && parsedLlms.name && parsedLlms.summary);
  const llmsLinkCount = parsedLlms?.linkCount ?? 0;
  const hasSitemap = /<urlset|<sitemapindex/i.test(sitemap);

  let jsonLdCount = 0;
  for (const match of html.matchAll(JSON_LD_PATTERN)) {
    try {
      JSON.parse(match[1].trim());
      jsonLdCount++;
    } catch {
      // ignore malformed JSON-LD blocks when counting valid schemas
    }
  }

  let score = 0;
  if (hasRobotsTxt) score += 15;
  if (mentionsAiCrawlers) score += 15;
  if (hasLlmsTxt) score += 25;
  if (llmsLinkCount >= 2) score += 10;
  if (hasSitemap) score += 15;
  if (jsonLdCount >= 1) score += 20;

  const recommendations: string[] = [];
  if (!hasRobotsTxt) recommendations.push("Publish /robots.txt with explicit crawl rules.");
  else if (!mentionsAiCrawlers) recommendations.push("Declare explicit rules for GPTBot, ClaudeBot, and PerplexityBot in /robots.txt.");
  if (!hasLlmsTxt) recommendations.push("Publish /llms.txt with an H1 title, summary blockquote, and key URLs.");
  else if (llmsLinkCount < 2) recommendations.push("Add canonical resource links inside /llms.txt.");
  if (!hasSitemap) recommendations.push("Expose a valid XML sitemap at /sitemap.xml.");
  if (jsonLdCount < 1) recommendations.push("Embed schema.org JSON-LD (Organization, WebSite, FAQPage) in your homepage HTML.");

  return {
    url: input.url,
    score,
    checks: {
      hasRobotsTxt,
      mentionsAiCrawlers,
      hasLlmsTxt,
      llmsLinkCount,
      hasSitemap,
      jsonLdCount,
    },
    recommendations,
  };
}

async function fetchText(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, { redirect: "follow" });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/**
 * Fetches live endpoints on `baseUrl` and runs `evaluateSiteSignals`.
 */
export async function auditSite(baseUrl: string): Promise<SiteAuditResult> {
  const base = baseUrl.replace(/\/+$/, "");
  const [robotsTxt, llmsTxt, sitemapXml, homeHtml] = await Promise.all([
    fetchText(`${base}/robots.txt`),
    fetchText(`${base}/llms.txt`),
    fetchText(`${base}/sitemap.xml`),
    fetchText(`${base}/`),
  ]);

  return evaluateSiteSignals({
    url: base,
    robotsTxt,
    llmsTxt,
    sitemapXml,
    homeHtml,
  });
}
