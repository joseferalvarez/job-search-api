import type { ICompanyService } from "../interfaces/ICompanyService.ts";
import type { ICompanyRepository } from "../interfaces/ICompanyRepository.ts";
import type { IJobRepository } from "../interfaces/IJobRepository.ts";
import type { CompanyInfo, CompanyJobsResult, SearchParams } from "../domain/entities.ts";

export class CompanyService implements ICompanyService {
  private readonly companyRepository: ICompanyRepository;
  private readonly jobRepository: IJobRepository;

  constructor(companyRepository: ICompanyRepository, jobRepository: IJobRepository) {
    this.companyRepository = companyRepository;
    this.jobRepository = jobRepository;
  }

  async getCompanyInfo(companyName: string): Promise<CompanyInfo | null> {
    return await this.companyRepository.getCompanyInfo(companyName);
  }

  async getCompanyWithJobs(companyName: string, searchParams?: SearchParams): Promise<CompanyJobsResult> {
    const [companyInfo, jobs] = await Promise.all([
      this.companyRepository.getCompanyInfo(companyName),
      this.jobRepository.searchJobs(companyName, searchParams),
    ]);

    return {
      company: companyInfo || { name: companyName, linkedinUrl: "" },
      jobs,
      count: jobs.length,
    };
  }
}
