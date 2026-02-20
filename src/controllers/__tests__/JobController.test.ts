import { test, expect, describe, mock } from "bun:test";
import { JobController } from "../JobController.ts";
import type { IJobService } from "../../interfaces/IJobService.ts";
import type { Context } from "hono";
import type { JobSearchResult } from "../../domain/entities.ts";

interface ErrorResponse {
  error: string;
}

interface JobSearchResponse extends JobSearchResult {
  success?: boolean;
  error?: string;
}

// Mock Context factory
function createMockContext(options: {
  jsonBody?: unknown;
} = {}): Context {
  return {
    req: {
      json: () => Promise.resolve(options.jsonBody ?? {}),
    },
    json: (data: unknown, status?: number) => {
      return new Response(JSON.stringify(data), { 
        status: status ?? 200,
        headers: { "Content-Type": "application/json" }
      });
    },
  } as unknown as Context;
}

describe("JobController", () => {
  const mockSearchResult: JobSearchResult = {
    jobs: [
      {
        id: "1",
        title: "Software Engineer",
        company: "Google",
        location: "Remote",
        link: "https://linkedin.com/jobs/view/1",
      },
    ],
    count: 1,
    query: {
      keywords: ["nodejs"],
      location: "Remote",
    },
  };

  test("searchJobs should return search results", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: { keywords: ["nodejs"], location: "Remote" } });
    const response = await controller.searchJobs(c);

    expect(response.status).toBe(200);
    const data = await response.json() as JobSearchResponse;
    expect(data.success).toBe(true);
    expect(data.jobs).toHaveLength(1);
    expect(data.count).toBe(1);
    expect(mockService.searchJobs).toHaveBeenCalledWith(["nodejs"], "Remote");
  });

  test("searchJobs should return 400 when keywords are missing", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: {} });
    const response = await controller.searchJobs(c);

    expect(response.status).toBe(400);
    const data = await response.json() as ErrorResponse;
    expect(data.error).toContain("Keywords array is required");
  });

  test("searchJobs should return 400 when keywords is not an array", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: { keywords: "nodejs" } });
    const response = await controller.searchJobs(c);

    expect(response.status).toBe(400);
    const data = await response.json() as ErrorResponse;
    expect(data.error).toContain("Keywords array is required");
  });

  test("searchJobs should return 400 when keywords array is empty", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: { keywords: [] } });
    const response = await controller.searchJobs(c);

    expect(response.status).toBe(400);
    const data = await response.json() as ErrorResponse;
    expect(data.error).toContain("Keywords array is required");
  });

  test("searchJobs should handle missing location", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: { keywords: ["python"] } });
    const response = await controller.searchJobs(c);
    const data = await response.json() as JobSearchResponse;

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(mockService.searchJobs).toHaveBeenCalledWith(["python"], undefined);
  });

  test("searchJobs should handle invalid JSON in request", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = {
      req: {
        json: () => Promise.reject(new Error("Invalid JSON")),
      },
      json: (data: unknown, status?: number) => {
        return new Response(JSON.stringify(data), { 
          status: status ?? 200,
          headers: { "Content-Type": "application/json" }
        });
      },
    } as unknown as Context;

    const response = await controller.searchJobs(c);

    expect(response.status).toBe(400);
    const data = await response.json() as ErrorResponse;
    expect(data.error).toContain("Keywords array is required");
  });

  test("searchJobs should handle service errors", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.reject(new Error("Search failed"))),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ jsonBody: { keywords: ["test"] } });

    try {
      await controller.searchJobs(c);
      expect(false).toBe(true);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Search failed");
    }
  });

  test("searchJobs should work with multiple keywords", async () => {
    const mockService: IJobService = {
      searchJobs: mock(() => Promise.resolve(mockSearchResult)),
      findJobsByCompany: mock(() => Promise.resolve([])),
    };

    const controller = new JobController(mockService);
    const c = createMockContext({ 
      jsonBody: { keywords: ["senior", "nodejs", "typescript"], location: "Remote" } 
    });
    const response = await controller.searchJobs(c);

    expect(response.status).toBe(200);
    expect(mockService.searchJobs).toHaveBeenCalledWith(
      ["senior", "nodejs", "typescript"],
      "Remote"
    );
  });
});
