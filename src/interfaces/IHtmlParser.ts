export interface IHtmlParser {
  parseJobFromHtml(html: string, defaultCompany: string): ParsedJob | null;
  parseBaseCard(html: string, defaultCompany: string): ParsedJob | null;
  extractMetaContent(html: string, property: string): string | undefined;
  extractJsonLdProperty(html: string, property: string): string | undefined;
  extractEmployeeCount(html: string): string | undefined;
  cleanHtml(html: string): string;
}

export interface ParsedJob {
  id: string;
  title: string;
  company: string;
  location: string;
  link: string;
  postedAt?: string;
}
