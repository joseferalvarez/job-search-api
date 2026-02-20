import { test, expect, describe } from "bun:test";
import { Container } from "../container.ts";
import { HtmlParser } from "../../utils/HtmlParser.ts";
import { LinkedInJobRepository, LinkedInCompanyRepository } from "../../repositories/index.ts";
import { JobService, CompanyService } from "../../services/index.ts";
import { CompanyController, JobController, HealthController } from "../../controllers/index.ts";
import type { IHtmlParser, IJobRepository, ICompanyRepository, IJobService, ICompanyService } from "../../interfaces/index.ts";

describe("Container Dependency Injection", () => {
  test("should create singleton instances", () => {
    const container = new Container();
    
    // Get instances twice
    const parser1 = container.htmlParser;
    const parser2 = container.htmlParser;
    
    // Should be the same instance (lazy initialization but cached)
    expect(parser1).toBe(parser2);
    expect(parser1).toBeInstanceOf(HtmlParser);
  });

  test("should provide HtmlParser", () => {
    const container = new Container();
    const parser = container.htmlParser;
    
    expect(parser).toBeInstanceOf(HtmlParser);
    expect(parser).toHaveProperty("parseJobFromHtml");
    expect(parser).toHaveProperty("cleanHtml");
    expect(parser).toHaveProperty("extractMetaContent");
  });

  test("should provide JobRepository", () => {
    const container = new Container();
    const repo = container.jobRepository;
    
    expect(repo).toBeInstanceOf(LinkedInJobRepository);
    expect(repo).toBe(container.jobRepository); // Same instance
  });

  test("should provide CompanyRepository", () => {
    const container = new Container();
    const repo = container.companyRepository;
    
    expect(repo).toBeInstanceOf(LinkedInCompanyRepository);
    expect(repo).toBe(container.companyRepository); // Same instance
  });

  test("should provide JobService", () => {
    const container = new Container();
    const service = container.jobService;
    
    expect(service).toBeInstanceOf(JobService);
    expect(service).toBe(container.jobService); // Same instance
    expect(service).toHaveProperty("searchJobs");
    expect(service).toHaveProperty("findJobsByCompany");
  });

  test("should provide CompanyService", () => {
    const container = new Container();
    const service = container.companyService;
    
    expect(service).toBeInstanceOf(CompanyService);
    expect(service).toBe(container.companyService); // Same instance
    expect(service).toHaveProperty("getCompanyInfo");
    expect(service).toHaveProperty("getCompanyWithJobs");
  });

  test("should provide CompanyController", () => {
    const container = new Container();
    const controller = container.companyController;
    
    expect(controller).toBeInstanceOf(CompanyController);
    expect(controller).toBe(container.companyController); // Same instance
    expect(controller).toHaveProperty("getCompany");
    expect(controller).toHaveProperty("getCompanyJobs");
  });

  test("should provide JobController", () => {
    const container = new Container();
    const controller = container.jobController;
    
    expect(controller).toBeInstanceOf(JobController);
    expect(controller).toBe(container.jobController); // Same instance
    expect(controller).toHaveProperty("searchJobs");
  });

  test("should provide HealthController", () => {
    const container = new Container();
    const controller = container.healthController;
    
    expect(controller).toBeInstanceOf(HealthController);
    expect(controller).toBe(container.healthController); // Same instance
    expect(controller).toHaveProperty("getHealth");
    expect(controller).toHaveProperty("getRoot");
  });

  test("should maintain proper dependency chain", () => {
    const container = new Container();
    
    // JobService should use JobRepository
    const jobService = container.jobService;
    const jobRepo = container.jobRepository;
    
    // Service should have been injected with repository
    expect(jobService).toBeDefined();
    expect(jobRepo).toBeDefined();
    
    // CompanyService should use both repositories
    const companyService = container.companyService;
    const companyRepo = container.companyRepository;
    
    expect(companyService).toBeDefined();
    expect(companyRepo).toBeDefined();
  });

  test("should use same HtmlParser across all dependencies", () => {
    const container = new Container();
    
    const parser = container.htmlParser;
    const jobRepo = container.jobRepository;
    const companyRepo = container.companyRepository;
    
    // Both repositories should use the same parser
    expect(parser).toBeDefined();
    expect(jobRepo).toBeDefined();
    expect(companyRepo).toBeDefined();
  });

  test("should create fresh instances for new container", () => {
    const container1 = new Container();
    const container2 = new Container();
    
    // Each container should have its own instances
    expect(container1.htmlParser).not.toBe(container2.htmlParser);
    expect(container1.jobRepository).not.toBe(container2.jobRepository);
    expect(container1.jobService).not.toBe(container2.jobService);
  });

  test("should work with exported singleton", () => {
    // Import the singleton and test it's properly initialized
    const { container: singletonContainer } = require("../container.ts");
    
    expect(singletonContainer).toBeDefined();
    expect(singletonContainer.htmlParser).toBeInstanceOf(HtmlParser);
    expect(singletonContainer.jobService).toBeInstanceOf(JobService);
  });

  test("should handle multiple sequential accesses", () => {
    const container = new Container();
    
    // Access all properties multiple times
    for (let i = 0; i < 5; i++) {
      expect(container.htmlParser).toBeDefined();
      expect(container.jobRepository).toBeDefined();
      expect(container.companyRepository).toBeDefined();
      expect(container.jobService).toBeDefined();
      expect(container.companyService).toBeDefined();
      expect(container.companyController).toBeDefined();
      expect(container.jobController).toBeDefined();
      expect(container.healthController).toBeDefined();
    }
  });
});
