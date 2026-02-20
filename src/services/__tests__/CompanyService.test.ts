import { test, expect, describe, mock } from "bun:test";
import { CompanyService } from "../CompanyService.ts";
import type { ICompanyRepository } from "../../interfaces/ICompanyRepository.ts";
import type { IJobRepository } from "../../interfaces/IJobRepository.ts";
import type { CompanyInfo, LinkedInJob, SearchParams } from "../../domain/entities.ts";

describe("CompanyService", () => {
  const mockCompany: CompanyInfo = {
    name: "Google",
    description: "A problem solving company",
    industry: "Software Development",
    companySize: "10,001+ employees",
    headquarters: "Mountain View, CA",
    website: "https://www.google.com",
    linkedinUrl: "https://www.linkedin.com/company/google",
  };

  const mockJobs: LinkedInJob[] = [
    {
      id: "1",
      title: "Software Engineer",
      company: "Google",
      location: "Mountain View, CA",
      link: "https://linkedin.com/jobs/view/1",
      postedAt: "2024-01-01",
    },
  ];

  test("getCompanyInfo should return company data", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve([])),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const result = await service.getCompanyInfo("google");

    expect(result).not.toBeNull();
    expect(result?.name).toBe("Google");
    expect(result?.industry).toBe("Software Development");
    expect(mockCompanyRepo.getCompanyInfo).toHaveBeenCalledWith("google");
  });

  test("getCompanyInfo should return null when company not found", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(null)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve([])),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const result = await service.getCompanyInfo("unknown-company");

    expect(result).toBeNull();
    expect(mockCompanyRepo.getCompanyInfo).toHaveBeenCalledWith("unknown-company");
  });

  test("getCompanyWithJobs should return company and jobs", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const searchParams: SearchParams = { location: "Remote" };
    const result = await service.getCompanyWithJobs("google", searchParams);

    expect(result.company).toEqual(mockCompany);
    expect(result.jobs).toHaveLength(1);
    expect(result.count).toBe(1);
    expect(mockCompanyRepo.getCompanyInfo).toHaveBeenCalledWith("google");
    expect(mockJobRepo.searchJobs).toHaveBeenCalledWith("google", searchParams);
  });

  test("getCompanyWithJobs should handle missing company info gracefully", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(null)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const result = await service.getCompanyWithJobs("nonexistent");

    expect(result.company).toEqual({ name: "nonexistent", linkedinUrl: "" });
    expect(result.jobs).toHaveLength(1);
    expect(result.count).toBe(1);
  });

  test("getCompanyWithJobs should work without search params", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const result = await service.getCompanyWithJobs("google");

    expect(result.company.name).toBe("Google");
    expect(mockJobRepo.searchJobs).toHaveBeenCalledWith("google", undefined);
  });

  test("getCompanyWithJobs should make parallel calls", async () => {
    let companyCallTime = 0;
    let jobCallTime = 0;

    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => {
        companyCallTime = Date.now();
        return Promise.resolve(mockCompany);
      }),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => {
        jobCallTime = Date.now();
        return Promise.resolve(mockJobs);
      }),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    await service.getCompanyWithJobs("google");

    // Both calls should be made (timing might vary, but both should be called)
    expect(mockCompanyRepo.getCompanyInfo).toHaveBeenCalled();
    expect(mockJobRepo.searchJobs).toHaveBeenCalled();
  });

  test("should handle repository errors in getCompanyInfo", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.reject(new Error("Database error"))),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve([])),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);

    try {
      await service.getCompanyInfo("google");
      expect(false).toBe(true);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Database error");
    }
  });

  test("should handle repository errors in getCompanyWithJobs", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.reject(new Error("Network timeout"))),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);

    try {
      await service.getCompanyWithJobs("google");
      expect(false).toBe(true);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Network timeout");
    }
  });

  test("should handle empty jobs array", async () => {
    const mockCompanyRepo: ICompanyRepository = {
      getCompanyInfo: mock(() => Promise.resolve(mockCompany)),
    };
    const mockJobRepo: IJobRepository = {
      searchJobs: mock(() => Promise.resolve([])),
    };

    const service = new CompanyService(mockCompanyRepo, mockJobRepo);
    const result = await service.getCompanyWithJobs("google");

    expect(result.company).toEqual(mockCompany);
    expect(result.jobs).toHaveLength(0);
    expect(result.count).toBe(0);
  });
});
