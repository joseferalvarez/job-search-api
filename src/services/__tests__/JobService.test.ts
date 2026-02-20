import { test, expect, describe, mock } from "bun:test";
import { JobService } from "../JobService.ts";
import type { IJobRepository } from "../../interfaces/IJobRepository.ts";
import type { LinkedInJob, SearchParams } from "../../domain/entities.ts";

describe("JobService", () => {
  const mockJobs: LinkedInJob[] = [
    {
      id: "1",
      title: "Software Engineer",
      company: "Google",
      location: "Mountain View, CA",
      link: "https://linkedin.com/jobs/view/1",
      postedAt: "2024-01-01",
    },
    {
      id: "2",
      title: "Senior Developer",
      company: "Google",
      location: "New York, NY",
      link: "https://linkedin.com/jobs/view/2",
    },
  ];

  test("searchJobs should return jobs with query info", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new JobService(mockRepository);
    const result = await service.searchJobs(["nodejs", "remote"], "United States");

    expect(result.jobs).toHaveLength(2);
    expect(result.count).toBe(2);
    expect(result.query?.keywords).toEqual(["nodejs", "remote"]);
    expect(result.query?.location).toBe("United States");
    expect(mockRepository.searchJobs).toHaveBeenCalledWith("nodejs remote", {
      location: "United States",
      keywords: ["nodejs", "remote"],
    });
  });

  test("searchJobs should handle empty keywords array", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.resolve([])),
    };

    const service = new JobService(mockRepository);
    const result = await service.searchJobs([], "Remote");

    expect(result.jobs).toHaveLength(0);
    expect(result.count).toBe(0);
    expect(mockRepository.searchJobs).toHaveBeenCalledWith("", {
      location: "Remote",
      keywords: [],
    });
  });

  test("searchJobs should handle missing location", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new JobService(mockRepository);
    const result = await service.searchJobs(["python"]);

    expect(result.jobs).toHaveLength(2);
    expect(result.query?.location).toBeUndefined();
    expect(mockRepository.searchJobs).toHaveBeenCalledWith("python", {
      location: undefined,
      keywords: ["python"],
    });
  });

  test("findJobsByCompany should delegate to repository", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new JobService(mockRepository);
    const searchParams: SearchParams = {
      location: "London",
      keywords: ["senior"],
    };
    
    const result = await service.findJobsByCompany("Google", searchParams);

    expect(result).toHaveLength(2);
    expect(result[0]?.company).toBe("Google");
    expect(mockRepository.searchJobs).toHaveBeenCalledWith("Google", searchParams);
  });

  test("findJobsByCompany should work without search params", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.resolve(mockJobs)),
    };

    const service = new JobService(mockRepository);
    const result = await service.findJobsByCompany("Microsoft");

    expect(result).toHaveLength(2);
    expect(mockRepository.searchJobs).toHaveBeenCalledWith("Microsoft", undefined);
  });

  test("should handle repository errors gracefully", async () => {
    const mockRepository: IJobRepository = {
      searchJobs: mock(() => Promise.reject(new Error("Network error"))),
    };

    const service = new JobService(mockRepository);
    
    try {
      await service.searchJobs(["test"]);
      expect(false).toBe(true); // Should not reach here
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect((error as Error).message).toBe("Network error");
    }
  });
});
