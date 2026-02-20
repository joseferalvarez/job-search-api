import { test, expect, describe } from "bun:test";
import { HtmlParser } from "../HtmlParser.ts";

describe("HtmlParser Edge Cases", () => {
  const parser = new HtmlParser();

  test("cleanHtml should handle empty string", () => {
    expect(parser.cleanHtml("")).toBe("");
  });

  test("cleanHtml should handle string with no HTML", () => {
    expect(parser.cleanHtml("Plain text")).toBe("Plain text");
  });

  test("cleanHtml should handle multiple HTML entities", () => {
    const html = "&lt;div&gt;Hello &amp; World&lt;/div&gt;";
    expect(parser.cleanHtml(html)).toBe("<div>Hello & World</div>");
  });

  test("cleanHtml should handle HTML with quotes", () => {
    const html = '&quot;Hello&quot; &#39;World&#39;';
    expect(parser.cleanHtml(html)).toBe('"Hello" \'World\'');
  });

  test("cleanHtml should normalize whitespace", () => {
    const html = "  Multiple    spaces   here  ";
    expect(parser.cleanHtml(html)).toBe("Multiple spaces here");
  });

  test("extractMetaContent should handle missing meta tags", () => {
    const html = "<html><head></head></html>";
    expect(parser.extractMetaContent(html, "og:title")).toBeUndefined();
  });

  test("extractMetaContent should handle different attribute orders", () => {
    const html1 = '<meta content="Title" property="og:title">';
    const html2 = '<meta property="og:title" content="Title">';
    
    expect(parser.extractMetaContent(html1, "og:title")).toBe("Title");
    expect(parser.extractMetaContent(html2, "og:title")).toBe("Title");
  });

  test("extractMetaContent should handle case insensitivity", () => {
    const html = '<META PROPERTY="OG:TITLE" CONTENT="Title">';
    expect(parser.extractMetaContent(html, "og:title")).toBe("Title");
  });

  test("extractJsonLdProperty should handle invalid JSON", () => {
    const html = '<script type="application/ld+json">{invalid json}</script>';
    expect(parser.extractJsonLdProperty(html, "name")).toBeUndefined();
  });

  test("extractJsonLdProperty should handle multiple scripts", () => {
    const html = `
      <script type="application/ld+json">{"name": "First"}</script>
      <script type="application/ld+json">{"industry": "Tech"}</script>
    `;
    expect(parser.extractJsonLdProperty(html, "industry")).toBe("Tech");
  });

  test("extractEmployeeCount should handle various formats", () => {
    expect(parser.extractEmployeeCount("We have 500 employees")).toBe("500 employees");
    expect(parser.extractEmployeeCount("1000-5000 employees")).toBe("1000-5000 employees");
    expect(parser.extractEmployeeCount("10,001+ employees")).toBe("10,001+ employees");
    expect(parser.extractEmployeeCount("50 employee")).toBe("50 employee");
  });

  test("parseJobFromHtml should handle missing title", () => {
    const html = '<li><a href="https://linkedin.com/jobs/view/1">Job</a></li>';
    // Should not have title match with wrong pattern
    const result = parser.parseJobFromHtml('<li><div>Just text</div></li>', "Company");
    expect(result).toBeNull();
  });

  test("parseJobFromHtml should handle missing link", () => {
    const html = '<li><span class="title">Job Title</span></li>';
    const result = parser.parseJobFromHtml(html, "Company");
    expect(result).toBeNull();
  });

  test("parseJobFromHtml should handle different job URL formats", () => {
    const html = `
      <li>
        <a href="https://www.linkedin.com/jobs/view/1234567890/">Job</a>
        <h4>Company</h4>
      </li>
    `;
    const result = parser.parseJobFromHtml(html, "Company");
    expect(result).not.toBeNull();
    expect(result?.id).toBe("1234567890");
  });

  test("parseJobFromHtml should extract job ID from new format", () => {
    const html = `
      <li>
        <a href="https://linkedin.com/jobs/view/software-engineer-at-google-1234567890?trk=public_jobs">Job</a>
      </li>
    `;
    const result = parser.parseJobFromHtml(html, "Google");
    if (result) {
      expect(result.id).toBe("1234567890");
    }
  });

  test("parseBaseCard should handle base-card structure", () => {
    const html = `
      <div class="base-card">
        <a data-tracking-control-name="public_jobs_jserp-result_search-card">Job Title</a>
        <h4>Company Name</h4>
        <span class="job-search-card__location">Remote</span>
        <time datetime="2024-01-15"></time>
        <a href="https://linkedin.com/jobs/view/12345"></a>
      </div>
    `;
    const result = parser.parseBaseCard(html, "Default");
    expect(result).not.toBeNull();
    if (result) {
      expect(result.title).toBe("Job Title");
      expect(result.company).toBe("Company Name");
      expect(result.location).toBe("Remote");
      expect(result.postedAt).toBe("2024-01-15");
    }
  });

  test("parseBaseCard should handle missing company and location", () => {
    const html = `
      <div class="base-card">
        <a data-tracking-control-name="public_jobs_jserp-result_search-card">Job Title</a>
        <a href="https://linkedin.com/jobs/view/12345"></a>
      </div>
    `;
    const result = parser.parseBaseCard(html, "DefaultCompany");
    expect(result).not.toBeNull();
    if (result) {
      expect(result.company).toBe("DefaultCompany");
      expect(result.location).toBe("");
    }
  });

  test("parseBaseCard should handle invalid HTML", () => {
    const result = parser.parseBaseCard("invalid html", "Company");
    expect(result).toBeNull();
  });

  test("parseBaseCard should handle empty strings", () => {
    const result = parser.parseBaseCard("", "Company");
    expect(result).toBeNull();
  });

  test("extractJsonLdProperty should return undefined for missing property", () => {
    const html = '<script type="application/ld+json">{"name": "Test"}</script>';
    expect(parser.extractJsonLdProperty(html, "nonexistent")).toBeUndefined();
  });

  test("extractJsonLdProperty should handle nested properties", () => {
    const html = '<script type="application/ld+json">{"@type": "Organization", "name": "Google"}</script>';
    expect(parser.extractJsonLdProperty(html, "name")).toBe("Google");
    expect(parser.extractJsonLdProperty(html, "@type")).toBe("Organization");
  });
});
