import type { IJobRepository } from "../interfaces/IJobRepository.ts";
import type { LinkedInJob, SearchParams } from "../domain/entities.ts";
import type { IHtmlParser } from "../interfaces/IHtmlParser.ts";

export class LinkedInJobRepository implements IJobRepository {
  private readonly htmlParser: IHtmlParser;
  private readonly baseUrl = "https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search";
  private readonly defaultLocations = ["", "Worldwide", "Spain", "Madrid", "Europe"];
  private readonly maxJobs = 25;

  constructor(htmlParser: IHtmlParser) {
    this.htmlParser = htmlParser;
  }

  async searchJobs(searchTerm: string, searchParams?: SearchParams): Promise<LinkedInJob[]> {
    const jobs: LinkedInJob[] = [];
    const seenLinks = new Set<string>();

    const locations = searchParams?.location 
      ? [searchParams.location] 
      : this.defaultLocations;

    const searchKeywords = searchParams?.keywords && searchParams.keywords.length > 0
      ? [searchTerm, ...searchParams.keywords].join(" ")
      : searchTerm;

    for (const location of locations) {
      if (jobs.length >= this.maxJobs) break;

      try {
        const searchUrl = this.buildSearchUrl(searchKeywords, location);
        const html = await this.fetchHtml(searchUrl);

        if (!html || this.isNoResults(html)) {
          continue;
        }

        const parsedJobs = this.parseJobsFromHtml(html, searchTerm);
        
        for (const job of parsedJobs) {
          if (!seenLinks.has(job.link)) {
            seenLinks.add(job.link);
            jobs.push(job);
          }
        }
      } catch (error) {
        console.error(`Error fetching LinkedIn jobs for location "${location}":`, error);
      }
    }

    return jobs;
  }

  private buildSearchUrl(keywords: string, location: string): string {
    const searchUrl = new URL(this.baseUrl);
    searchUrl.searchParams.set("keywords", keywords);
    if (location) {
      searchUrl.searchParams.set("location", location);
    }
    searchUrl.searchParams.set("start", "0");
    return searchUrl.toString();
  }

  private async fetchHtml(url: string): Promise<string | null> {
    const response = await fetch(url, {
      headers: {
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    if (!response.ok) {
      return null;
    }

    return await response.text();
  }

  private isNoResults(html: string): boolean {
    return html.includes("couldn't find") || 
           html.includes("0 jobs") || 
           html.includes("We couldn't find") ||
           html.length < 500;
  }

  private parseJobsFromHtml(html: string, defaultCompany: string): LinkedInJob[] {
    const jobs: LinkedInJob[] = [];

    // Parse job listings from <li> elements
    const jobMatches = html.match(/<li[^>]*>.*?<\/li>/gs);
    if (jobMatches) {
      for (const jobHtml of jobMatches) {
        if (jobHtml.includes("/jobs/view/")) {
          const job = this.htmlParser.parseJobFromHtml(jobHtml, defaultCompany);
          if (job) {
            jobs.push(job);
          }
        }
      }
    }

    // Also try direct job card pattern
    const cardMatches = html.match(/<div[^>]*class="[^"]*base-card[^"]*"[^>]*>.*?<\/div>/gs);
    if (cardMatches) {
      for (const cardHtml of cardMatches) {
        const job = this.htmlParser.parseBaseCard(cardHtml, defaultCompany);
        if (job) {
          jobs.push(job);
        }
      }
    }

    return jobs;
  }
}
