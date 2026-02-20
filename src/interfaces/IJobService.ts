import type { LinkedInJob, SearchParams, JobSearchResult } from "../domain/entities.ts";

export interface IJobService {
  searchJobs(keywords: string[], location?: string): Promise<JobSearchResult>;
  findJobsByCompany(companyName: string, searchParams?: SearchParams): Promise<LinkedInJob[]>;
}
