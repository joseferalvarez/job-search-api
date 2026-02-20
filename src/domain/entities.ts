export interface LinkedInJob {
  id: string;
  title: string;
  company: string;
  location: string;
  link: string;
  postedAt?: string;
  description?: string;
}

export interface CompanyInfo {
  name: string;
  description?: string;
  industry?: string;
  companySize?: string;
  headquarters?: string;
  website?: string;
  linkedinUrl: string;
}

export interface SearchParams {
  location?: string;
  keywords?: string[];
}

export interface JobSearchResult {
  jobs: LinkedInJob[];
  count: number;
  query?: {
    keywords: string[];
    location?: string;
  };
}

export interface CompanyJobsResult {
  company: CompanyInfo | { name: string; linkedinUrl: string };
  jobs: LinkedInJob[];
  count: number;
}
