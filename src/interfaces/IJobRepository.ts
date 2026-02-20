import type { LinkedInJob, SearchParams } from "../domain/entities.ts";

export interface IJobRepository {
  searchJobs(searchTerm: string, searchParams?: SearchParams): Promise<LinkedInJob[]>;
}
