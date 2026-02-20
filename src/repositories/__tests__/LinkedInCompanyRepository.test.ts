import { test, expect, describe } from "bun:test";
import { LinkedInCompanyRepository } from "../LinkedInCompanyRepository.ts";
import type { IHtmlParser } from "../../interfaces/IHtmlParser.ts";

describe("LinkedInCompanyRepository", () => {
  const createMockParser = (): IHtmlParser => ({
    parseJobFromHtml: () => null,
    parseBaseCard: () => null,
    extractMetaContent: (html: string, property: string) => {
      if (property === "og:title") return "Google | LinkedIn";
      if (property === "og:description") return "A problem solving company";
      if (property === "og:url") return "https://www.google.com";
      return undefined;
    },
    extractJsonLdProperty: (html: string, property: string) => {
      if (property === "description") return "A problem solving company";
      if (property === "industry") return "Software Development";
      return undefined;
    },
    extractEmployeeCount: () => "10,001+ employees",
    cleanHtml: (html: string) => html.replace(/<[^>]*>/g, "").trim(),
  });

  test("getCompanyInfo should return company data", async () => {
    const mockParser = createMockParser();
    const repository = new LinkedInCompanyRepository(mockParser);
    const mockHtml = `
      <html>
        <meta property="og:title" content="Google | LinkedIn">
        <meta property="og:description" content="A problem solving company">
        <meta property="og:url" content="https://www.google.com">
      </html>
    `;

    global.fetch = () => Promise.resolve({
      ok: true,
      text: () => Promise.resolve(mockHtml),
    } as Response) as unknown as typeof global.fetch;

    const company = await repository.getCompanyInfo("google");

    expect(company).not.toBeNull();
    expect(company?.name).toBe("Google");
    expect(company?.description).toBe("A problem solving company");
    expect(company?.linkedinUrl).toBe("https://www.linkedin.com/company/google");
  });

  test("getCompanyInfo should return null on 404", async () => {
    const mockParser = createMockParser();
    const repository = new LinkedInCompanyRepository(mockParser);
    
    global.fetch = () => Promise.resolve({
      ok: false,
      text: () => Promise.resolve("Not found"),
    } as Response) as unknown as typeof global.fetch;

    const company = await repository.getCompanyInfo("nonexistent");
    expect(company).toBeNull();
  });

  test("getCompanyInfo should handle network errors", async () => {
    const mockParser = createMockParser();
    const repository = new LinkedInCompanyRepository(mockParser);
    
    global.fetch = () => Promise.reject(new Error("Network error")) as unknown as Promise<Response>;

    const company = await repository.getCompanyInfo("google");
    expect(company).toBeNull();
  });

  test("getCompanyInfo should handle company names with spaces", async () => {
    const mockParser = createMockParser();
    const repository = new LinkedInCompanyRepository(mockParser);
    const fetchCalls: string[] = [];
    
    global.fetch = ((url: string) => {
      fetchCalls.push(url);
      return Promise.resolve({
        ok: true,
        text: () => Promise.resolve("<html></html>"),
      } as Response);
    }) as unknown as typeof global.fetch;

    await repository.getCompanyInfo("some company name");

    expect(fetchCalls[0]).toContain("some-company-name");
  });

  test("getCompanyInfo should use correct headers", async () => {
    const mockParser = createMockParser();
    const repository = new LinkedInCompanyRepository(mockParser);
    const fetchCalls: { url: string; options: RequestInit }[] = [];
    
    global.fetch = ((url: string, options?: RequestInit) => {
      fetchCalls.push({ url, options: options ?? {} });
      return Promise.resolve({
        ok: true,
        text: () => Promise.resolve("<html></html>"),
      } as Response);
    }) as unknown as typeof global.fetch;

    await repository.getCompanyInfo("google");

    const options = fetchCalls[0]?.options ?? {};
    expect(options.headers).toBeDefined();
    const headers = (options.headers ?? {}) as Record<string, string>;
    expect(headers["Accept"]).toBeDefined();
    expect(headers["User-Agent"]).toBeDefined();
  });
});
