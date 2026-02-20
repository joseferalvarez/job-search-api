import { HtmlParser } from "../utils/HtmlParser.ts";
import { LinkedInJobRepository, LinkedInCompanyRepository } from "../repositories/index.ts";
import { JobService, CompanyService } from "../services/index.ts";
import { CompanyController, JobController, HealthController } from "../controllers/index.ts";
import type { IHtmlParser } from "../interfaces/IHtmlParser.ts";
import type { IJobRepository, ICompanyRepository } from "../interfaces/index.ts";
import type { IJobService, ICompanyService } from "../interfaces/index.ts";

export class Container {
  // Utils
  private _htmlParser: IHtmlParser | null = null;
  
  // Repositories
  private _jobRepository: IJobRepository | null = null;
  private _companyRepository: ICompanyRepository | null = null;
  
  // Services
  private _jobService: IJobService | null = null;
  private _companyService: ICompanyService | null = null;
  
  // Controllers
  private _companyController: CompanyController | null = null;
  private _jobController: JobController | null = null;
  private _healthController: HealthController | null = null;

  // Getters with lazy initialization
  get htmlParser(): IHtmlParser {
    if (!this._htmlParser) {
      this._htmlParser = new HtmlParser();
    }
    return this._htmlParser;
  }

  get jobRepository(): IJobRepository {
    if (!this._jobRepository) {
      this._jobRepository = new LinkedInJobRepository(this.htmlParser);
    }
    return this._jobRepository;
  }

  get companyRepository(): ICompanyRepository {
    if (!this._companyRepository) {
      this._companyRepository = new LinkedInCompanyRepository(this.htmlParser);
    }
    return this._companyRepository;
  }

  get jobService(): IJobService {
    if (!this._jobService) {
      this._jobService = new JobService(this.jobRepository);
    }
    return this._jobService;
  }

  get companyService(): ICompanyService {
    if (!this._companyService) {
      this._companyService = new CompanyService(this.companyRepository, this.jobRepository);
    }
    return this._companyService;
  }

  get companyController(): CompanyController {
    if (!this._companyController) {
      this._companyController = new CompanyController(this.companyService);
    }
    return this._companyController;
  }

  get jobController(): JobController {
    if (!this._jobController) {
      this._jobController = new JobController(this.jobService);
    }
    return this._jobController;
  }

  get healthController(): HealthController {
    if (!this._healthController) {
      this._healthController = new HealthController();
    }
    return this._healthController;
  }
}

// Singleton instance
export const container = new Container();
