import type { ICompanyRepository } from "../interfaces/ICompanyRepository.ts";
import type { CompanyInfo } from "../domain/entities.ts";
import type { IHtmlParser } from "../interfaces/IHtmlParser.ts";

export class LinkedInCompanyRepository implements ICompanyRepository {
  private readonly htmlParser: IHtmlParser;

  constructor(htmlParser: IHtmlParser) {
    this.htmlParser = htmlParser;
  }

  async getCompanyInfo(companyName: string): Promise<CompanyInfo | null> {
    try {
      const companyUrl = this.buildCompanyUrl(companyName);
      const html = await this.fetchHtml(companyUrl);

      if (!html) {
        return null;
      }

      return this.parseCompanyInfo(html, companyName, companyUrl);
    } catch (error) {
      console.error("Error fetching company info:", error);
      return null;
    }
  }

  private buildCompanyUrl(companyName: string): string {
    return `https://www.linkedin.com/company/${companyName.toLowerCase().replace(/\s+/g, "-")}`;
  }

  private async fetchHtml(url: string): Promise<string | null> {
    const response = await fetch(url, {
      headers: {
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      return null;
    }

    return await response.text();
  }

  private parseCompanyInfo(html: string, companyName: string, companyUrl: string): CompanyInfo {
    const name = this.htmlParser.extractMetaContent(html, "og:title") || companyName;
    const description = this.htmlParser.extractMetaContent(html, "og:description") || 
                       this.htmlParser.extractJsonLdProperty(html, "description");
    const website = this.htmlParser.extractMetaContent(html, "og:url") || companyUrl;
    const industry = this.htmlParser.extractJsonLdProperty(html, "industry");
    const companySize = this.htmlParser.extractEmployeeCount(html);

    return {
      name: name.replace(" | LinkedIn", "").trim(),
      description,
      industry,
      companySize,
      website,
      linkedinUrl: companyUrl,
    };
  }
}
