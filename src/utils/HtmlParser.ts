import type { IHtmlParser, ParsedJob } from "../interfaces/IHtmlParser.ts";

export class HtmlParser implements IHtmlParser {
  parseJobFromHtml(html: string, defaultCompany: string): ParsedJob | null {
    try {
      const titleMatch = this.extractTitle(html);
      const linkMatch = html.match(/href="(https?:\/\/[^"]*linkedin\.com\/jobs\/view\/[^"]*)"/);
      const companyMatch = this.extractCompany(html, defaultCompany);
      const locationMatch = this.extractLocation(html);
      const timeMatch = html.match(/<time[^>]*datetime="([^"]*)"[^>]*>/);

      if (titleMatch && linkMatch && linkMatch[1]) {
        const jobId = this.extractJobId(linkMatch[1]);
        const companyName = companyMatch ? this.cleanHtml(companyMatch) : defaultCompany;
        const location = locationMatch ? this.cleanHtml(locationMatch) : "";
        const title = this.cleanHtml(titleMatch).replace(/\s+/g, " ").trim();
        const link = linkMatch[1].replace(/&amp;/g, "&");

        return {
          id: jobId,
          title,
          company: companyName,
          location,
          link,
          postedAt: timeMatch ? timeMatch[1] : undefined,
        };
      }
    } catch (error) {
      console.error("Error parsing job:", error);
    }

    return null;
  }

  parseBaseCard(html: string, defaultCompany: string): ParsedJob | null {
    try {
      let titleMatch = html.match(/<a[^>]*data-tracking-control-name="public_jobs_jserp-result_search-card"[^>]*>(.*?)<\/a>/s);
      if (!titleMatch) {
        titleMatch = html.match(/<h3[^>]*>(.*?)<\/h3>/s);
      }
      if (!titleMatch) {
        titleMatch = html.match(/<span[^>]*class="[^"]*sr-only[^"]*"[^>]*>(.*?)<\/span>/s);
      }

      const linkMatch = html.match(/href="(https?:\/\/[^"]*linkedin\.com\/jobs\/view\/[^"]*)"/);
      const companyMatch = html.match(/<h4[^>]*>(.*?)<\/h4>/s);
      const locationMatch = html.match(/<span[^>]*class="[^"]*job-search-card__location[^"]*"[^>]*>(.*?)<\/span>/s);
      const timeMatch = html.match(/<time[^>]*datetime="([^"]*)"[^>]*>/);

      if (titleMatch && linkMatch && linkMatch[1] && titleMatch[1]) {
        const jobId = this.extractJobId(linkMatch[1]);

        return {
          id: jobId,
          title: this.cleanHtml(titleMatch[1]).replace(/\s+/g, " ").trim(),
          company: companyMatch?.[1] ? this.cleanHtml(companyMatch[1]) : defaultCompany,
          location: locationMatch?.[1] ? this.cleanHtml(locationMatch[1]) : "",
          link: linkMatch[1].replace(/&amp;/g, "&"),
          postedAt: timeMatch ? timeMatch[1] : undefined,
        };
      }
    } catch (error) {
      console.error("Error parsing base card:", error);
    }

    return null;
  }

  extractMetaContent(html: string, property: string): string | undefined {
    const match = html.match(new RegExp(`<meta[^>]*property="${property}"[^>]*content="([^"]*)"`, "i")) ||
                  html.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*property="${property}"`, "i"));
    return match ? match[1] : undefined;
  }

  extractJsonLdProperty(html: string, property: string): string | undefined {
    const jsonLdMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs);
    if (jsonLdMatches) {
      for (const match of jsonLdMatches) {
        try {
          const jsonStr = match.replace(/<script[^>]*>/, "").replace(/<\/script>/, "");
          const json = JSON.parse(jsonStr);
          if (json[property]) {
            return json[property];
          }
        } catch {
          // Ignore JSON parse errors
        }
      }
    }
    return undefined;
  }

  extractEmployeeCount(html: string): string | undefined {
    const match = html.match(/(\d[\d,+]*(?:\s*-\s*\d[\d,]*)?\s+employees?)/i) ||
                  html.match(/(\d[\d,+]*(?:\s*-\s*\d[\d,]*)?\s*employees?)/i);
    return match ? match[1] : undefined;
  }

  cleanHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  private extractTitle(html: string): string | undefined {
    let titleMatch = html.match(/<a[^>]*data-tracking-control-name="public_jobs_jserp-result_search-card"[^>]*>(.*?)<\/a>/s);
    if (!titleMatch) {
      titleMatch = html.match(/<h3[^>]*class="[^"]*base-search-card__title[^"]*"[^>]*>(.*?)<\/h3>/s);
    }
    if (!titleMatch) {
      titleMatch = html.match(/<span[^>]*class="[^"]*sr-only[^"]*"[^>]*>(.*?)<\/span>/s);
    }
    if (!titleMatch) {
      titleMatch = html.match(/<a[^>]*href="[^"]*\/jobs\/view\/[^"]*"[^>]*>(.*?)<\/a>/s);
    }
    return titleMatch ? titleMatch[1] : undefined;
  }

  private extractCompany(html: string, defaultCompany: string): string | undefined {
    let companyMatch = html.match(/<h4[^>]*class="[^"]*base-search-card__subtitle[^"]*"[^>]*>(.*?)<\/h4>/s);
    if (!companyMatch) {
      companyMatch = html.match(/<span[^>]*class="[^"]*job-card-container__primary-description[^"]*"[^>]*>(.*?)<\/span>/s);
    }
    if (!companyMatch) {
      companyMatch = html.match(/<span[^>]*>([^<]*(?:Google|Meta|Apple|Microsoft|Amazon)[^<]*)<\/span>/i);
    }
    return companyMatch ? companyMatch[1] : defaultCompany;
  }

  private extractLocation(html: string): string | undefined {
    let locationMatch = html.match(/<span[^>]*class="[^"]*job-search-card__location[^"]*"[^>]*>(.*?)<\/span>/s);
    if (!locationMatch) {
      locationMatch = html.match(/<span[^>]*class="[^"]*job-card-container__metadata-item[^"]*"[^>]*>(.*?)<\/span>/s);
    }
    if (!locationMatch) {
      locationMatch = html.match(/<span[^>]*>\s*([^<]*(?:New York|San Francisco|Los Angeles|Austin|Seattle|Chicago|Boston|United States|Remote)[^<]*)<\/span>/i);
    }
    return locationMatch ? locationMatch[1] : undefined;
  }

  private extractJobId(link: string): string {
    const idMatch = link.match(/-(\d{6,})(?:\?|$)/);
    if (idMatch && idMatch[1]) {
      return idMatch[1];
    }
    const oldIdMatch = link.match(/view\/(\d+)/);
    return oldIdMatch?.[1] ?? "";
  }
}
