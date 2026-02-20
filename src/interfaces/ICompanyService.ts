import type { CompanyInfo, CompanyJobsResult, SearchParams } from "../domain/entities.ts";

export interface ICompanyService {
  getCompanyInfo(companyName: string): Promise<CompanyInfo | null>;
  getCompanyWithJobs(companyName: string, searchParams?: SearchParams): Promise<CompanyJobsResult>;
}
