export const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
] as const;

export type AiCrawler = (typeof AI_CRAWLERS)[number];

export interface AiRobotsOptions {
  /** Base origin used to normalize sitemap paths, e.g. https://www.kynetiqlabs.com */
  siteUrl: string;
  /** Paths disallowed across all user agents (e.g. ["/api/", "/admin/"]). */
  disallow?: string[];
  /** Crawlers explicitly allowed to read public content. Defaults to all known AI crawlers. */
  allowAiCrawlers?: readonly string[];
  /** Crawlers explicitly blocked from training or retrieval. */
  blockAiCrawlers?: readonly string[];
  /** Additional sitemap URLs or site-relative paths. */
  sitemaps?: string[];
}

function normalizeUrl(siteUrl: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = siteUrl.replace(/\/+$/, "");
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${path}`;
}

/**
 * Generates a deterministic `robots.txt` string with explicit AI search & training crawler directives.
 */
export function generateAiRobots(options: AiRobotsOptions): string {
  const disallow = options.disallow ?? ["/api/"];
  const allowCrawlers = options.allowAiCrawlers ?? AI_CRAWLERS;
  const blockCrawlers = new Set(options.blockAiCrawlers ?? []);
  const blocks: string[] = [];

  const defaultBlock = ["User-agent: *", "Allow: /", ...disallow.map((p) => `Disallow: ${p}`)];
  blocks.push(defaultBlock.join("\n"));

  for (const bot of allowCrawlers) {
    if (blockCrawlers.has(bot)) continue;
    blocks.push([`User-agent: ${bot}`, "Allow: /", ...disallow.map((p) => `Disallow: ${p}`)].join("\n"));
  }

  for (const bot of blockCrawlers) {
    blocks.push([`User-agent: ${bot}`, "Disallow: /"].join("\n"));
  }

  const sitemaps = options.sitemaps && options.sitemaps.length > 0 ? options.sitemaps : ["/sitemap.xml"];
  const sitemapLines = sitemaps.map((s) => `Sitemap: ${normalizeUrl(options.siteUrl, s)}`);

  return `${blocks.join("\n\n")}\n\n${sitemapLines.join("\n")}\n`;
}
