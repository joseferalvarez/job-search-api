import { test, expect, describe } from "bun:test";
import { HtmlParser } from "./HtmlParser.ts";

describe("HtmlParser", () => {
  const parser = new HtmlParser();

  test("cleanHtml should remove HTML tags and decode entities", () => {
    const html = "<p>Hello &amp; World</p>";
    const result = parser.cleanHtml(html);
    expect(result).toBe("Hello & World");
  });

  test("extractMetaContent should extract meta tag content", () => {
    const html = '<meta property="og:title" content="Test Title">';
    const result = parser.extractMetaContent(html, "og:title");
    expect(result).toBe("Test Title");
  });

  test("extractEmployeeCount should extract employee count", () => {
    const html = "We have 10,000+ employees at our company";
    const result = parser.extractEmployeeCount(html);
    expect(result).toBe("10,000+ employees");
  });

  test("parseJobFromHtml should parse valid job HTML", () => {
    const html = `
      <li>
        <a data-tracking-control-name="public_jobs_jserp-result_search-card" href="https://www.linkedin.com/jobs/view/software-engineer-at-google-1234567890">Software Engineer</a>
        <h4 class="base-search-card__subtitle">Google</h4>
        <span class="job-search-card__location">Mountain View, CA</span>
        <time datetime="2024-01-01"></time>
      </li>
    `;
    const result = parser.parseJobFromHtml(html, "Google");
    expect(result).not.toBeNull();
    expect(result?.title).toBe("Software Engineer");
    expect(result?.company).toBe("Google");
    expect(result?.id).toBe("1234567890");
  });

  test("parseJobFromHtml should return null for invalid HTML", () => {
    const html = "<div>Not a job listing</div>";
    const result = parser.parseJobFromHtml(html, "Google");
    expect(result).toBeNull();
  });
});
