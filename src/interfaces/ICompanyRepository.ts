import type { CompanyInfo } from "../domain/entities.ts";

export interface ICompanyRepository {
  getCompanyInfo(companyName: string): Promise<CompanyInfo | null>;
}
