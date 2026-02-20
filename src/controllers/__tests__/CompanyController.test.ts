import { test, expect, describe, mock } from "bun:test";
import { CompanyController } from "../CompanyController.ts";
import type { ICompanyService } from "../../interfaces/ICompanyService.ts";
import type { Context } from "hono";
import type { CompanyInfo, CompanyJobsResult, LinkedInJob } from "../../domain/entities.ts";

interface CompanyResponse {
  success?: boolean;
  data?: CompanyInfo;
  error?: string;
}

interface CompanyJobsResponse {
  success?: boolean;
  company?: CompanyInfo | { name: string; linkedinUrl: string };
  jobs?: LinkedInJob[];
  count?: number;
  error?: string;
}

// Mock Context factory
function createMockContext(options: {
  params?: Record<string, string>;
  jsonBody?: unknown;
} = {}): Context {
  return {
    req: {
      param: (name: string) => options.params?.[name] ?? undefined,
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

describe("CompanyController", () => {
  const mockCompany: CompanyInfo = {
    name: "Google",
    description: "Tech company",
    industry: "Software",
    linkedinUrl: "https://linkedin.com/company/google",
  };

  const mockCompanyJobsResult: CompanyJobsResult = {
    company: mockCompany,
    jobs: [
      {
        id: "1",
        title: "Software Engineer",
        company: "Google",
        location: "Mountain View",
        link: "https://linkedin.com/jobs/view/1",
      },
    ],
    count: 1,
  };

  test("getCompany should return company info", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: { name: "google" } });
    const response = await controller.getCompany(c);

    expect(response.status).toBe(200);
    const data = await response.json() as CompanyResponse;
    expect(data.success).toBe(true);
    expect(data.data?.name).toBe("Google");
    expect(mockService.getCompanyInfo).toHaveBeenCalledWith("google");
  });

  test("getCompany should return 400 when company name is missing", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(null)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: {} });
    const response = await controller.getCompany(c);

    expect(response.status).toBe(400);
    const data = await response.json() as CompanyResponse;
    expect(data.error).toBe("Company name is required");
  });

  test("getCompany should return 404 when company not found", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(null)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: { name: "nonexistent" } });
    const response = await controller.getCompany(c);

    expect(response.status).toBe(404);
    const data = await response.json() as CompanyResponse;
    expect(data.error).toBe("Company not found");
    expect(mockService.getCompanyInfo).toHaveBeenCalledWith("nonexistent");
  });

  test("getCompanyJobs should return jobs", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({
      params: { name: "google" },
      jsonBody: { location: "Remote", keywords: ["senior"] },
    });
    const response = await controller.getCompanyJobs(c);

    expect(response.status).toBe(200);
    const data = await response.json() as CompanyJobsResponse;
    expect(data.success).toBe(true);
    expect(data.company).toEqual(mockCompany);
    expect(data.jobs).toHaveLength(1);
    expect(data.count).toBe(1);
    expect(mockService.getCompanyWithJobs).toHaveBeenCalledWith("google", {
      location: "Remote",
      keywords: ["senior"],
    });
  });

  test("getCompanyJobs should handle missing request body", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: { name: "google" } });
    const response = await controller.getCompanyJobs(c);

    expect(response.status).toBe(200);
    const data = await response.json() as CompanyJobsResponse;
    expect(data.success).toBe(true);
    expect(mockService.getCompanyWithJobs).toHaveBeenCalledWith("google", {
      location: undefined,
      keywords: undefined,
    });
  });

  test("getCompanyJobs should return 400 when company name is missing", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
      getCompanyWithJobs: mock(() => Promise.resolve(mockCompanyJobsResult)),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: {} });
    const response = await controller.getCompanyJobs(c);

    expect(response.status).toBe(400);
    const data = await response.json() as CompanyJobsResponse;
    expect(data.error).toBe("Company name is required");
  });

  test("getCompanyJobs should handle service errors", async () => {
    const mockService: ICompanyService = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
      getCompanyWithJobs: mock(() => Promise.reject(new Error("Service error"))),
    };

    const controller = new CompanyController(mockService);
    const c = createMockContext({ params: { name: "google" } });

    try {
      await controller.getCompanyJobs(c);
      expect(false).toBe(true);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
    }
  });
});
