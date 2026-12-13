export interface OrganizationSchemaInput {
  url: string;
  name: string;
  type?: "Organization" | "ProfessionalService";
  logo?: string;
  slogan?: string;
  description?: string;
  founderName?: string;
  sameAs?: string[];
  services?: string[];
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface WebSiteSchemaInput {
  url: string;
  name: string;
  inLanguage?: string;
}

/**
 * Builds a schema.org Organization / ProfessionalService JSON-LD graph node.
 */
export function buildOrganizationSchema(input: OrganizationSchemaInput): Record<string, unknown> {
  const base = input.url.replace(/\/+$/, "");
  const node: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": input.type ?? "Organization",
    "@id": `${base}/#organization`,
    name: input.name,
    url: input.url,
  };

  if (input.logo) node.logo = input.logo;
  if (input.slogan) node.slogan = input.slogan;
  if (input.description) node.description = input.description;
  if (input.sameAs && input.sameAs.length > 0) node.sameAs = input.sameAs;

  if (input.founderName) {
    node.founder = { "@type": "Person", name: input.founderName };
  }

  if (input.services && input.services.length > 0) {
    node.hasOfferCatalog = {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: input.services.map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name },
      })),
    };
  }

  return node;
}

/**
 * Builds a schema.org FAQPage JSON-LD object from question-and-answer pairs.
 */
export function buildFaqSchema(entries: FaqEntry[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: entry.answer,
      },
    })),
  };
}

/**
 * Builds a schema.org WebSite JSON-LD object.
 */
export function buildWebSiteSchema(input: WebSiteSchemaInput): Record<string, unknown> {
  const base = input.url.replace(/\/+$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: input.url,
    name: input.name,
    inLanguage: input.inLanguage ?? "en",
  };
}

/**
 * Serializes JSON-LD safely for HTML `<script>` embedding by escaping `<` characters.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
