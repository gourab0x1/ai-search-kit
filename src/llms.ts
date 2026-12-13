export interface LlmsLink {
  label: string;
  url: string;
  description?: string;
}

export interface LlmsSection {
  title: string;
  items: string[] | LlmsLink[];
}

export interface LlmsTxtConfig {
  name: string;
  summary: string;
  sections: LlmsSection[];
  contact?: string[];
}

export interface ParsedLlmsTxt {
  name: string;
  summary: string;
  sections: string[];
  linkCount: number;
}

function isLink(entry: string | LlmsLink): entry is LlmsLink {
  return typeof entry !== "string";
}

/**
 * Generates a clean, spec-aligned `/llms.txt` Markdown document for AI assistants and crawlers.
 */
export function generateLlmsTxt(config: LlmsTxtConfig): string {
  const name = config.name.trim();
  const summary = config.summary.trim();
  if (!name) throw new Error("LlmsTxtConfig.name must be non-empty");
  if (!summary) throw new Error("LlmsTxtConfig.summary must be non-empty");

  const lines: string[] = [`# ${name}`, "", `> ${summary}`];

  for (const section of config.sections) {
    lines.push("", `## ${section.title.trim()}`, "");
    for (const item of section.items) {
      if (isLink(item)) {
        const suffix = item.description ? `: ${item.description.trim()}` : "";
        lines.push(`- [${item.label.trim()}](${item.url.trim()})${suffix}`);
      } else {
        lines.push(`- ${item.trim()}`);
      }
    }
  }

  if (config.contact && config.contact.length > 0) {
    lines.push("", "## Contact", "");
    for (const line of config.contact) {
      lines.push(`- ${line.trim()}`);
    }
  }

  return `${lines.join("\n")}\n`;
}

/**
 * Extracts structural metadata from an existing `llms.txt` document for validation.
 */
export function parseLlmsTxt(raw: string): ParsedLlmsTxt {
  const lines = raw.split(/\r?\n/);
  const h1 = lines.find((line) => line.startsWith("# "));
  const quote = lines.find((line) => line.startsWith("> "));
  const sections = lines.filter((line) => line.startsWith("## ")).map((line) => line.slice(3).trim());
  const linkMatches = raw.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) ?? [];

  return {
    name: h1 ? h1.slice(2).trim() : "",
    summary: quote ? quote.slice(2).trim() : "",
    sections,
    linkCount: linkMatches.length,
  };
}
