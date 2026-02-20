import type { IJobService } from "../interfaces/IJobService.ts";
import type { IJobRepository } from "../interfaces/IJobRepository.ts";
import type { LinkedInJob, SearchParams, JobSearchResult } from "../domain/entities.ts";

export class JobService implements IJobService {
  private readonly jobRepository: IJobRepository;

  constructor(jobRepository: IJobRepository) {
    this.jobRepository = jobRepository;
  }

  async searchJobs(keywords: string[], location?: string): Promise<JobSearchResult> {
    const searchParams: SearchParams = {
      location,
      keywords,
    };

    const searchTerm = keywords.join(" ");
    const jobs = await this.jobRepository.searchJobs(searchTerm, searchParams);

    return {
      jobs,
      count: jobs.length,
      query: {
        keywords,
        location,
      },
    };
  }

  async findJobsByCompany(companyName: string, searchParams?: SearchParams): Promise<LinkedInJob[]> {
    return await this.jobRepository.searchJobs(companyName, searchParams);
  }
}
