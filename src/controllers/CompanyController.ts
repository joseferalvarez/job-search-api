import type { Context } from "hono";
import type { ICompanyService } from "../interfaces/ICompanyService.ts";
import type { SearchParams } from "../domain/entities.ts";

export class CompanyController {
  private readonly companyService: ICompanyService;

  constructor(companyService: ICompanyService) {
    this.companyService = companyService;
  }

  async getCompany(c: Context): Promise<Response> {
    const companyName = c.req.param("name");

    if (!companyName) {
      return c.json({ error: "Company name is required" }, 400);
    }

    const companyInfo = await this.companyService.getCompanyInfo(companyName);

    if (!companyInfo) {
      return c.json({ error: "Company not found" }, 404);
    }

    return c.json({
      success: true,
      data: companyInfo,
    });
  }

  async getCompanyJobs(c: Context): Promise<Response> {
    const companyName = c.req.param("name");

    if (!companyName) {
      return c.json({ error: "Company name is required" }, 400);
    }

    const body = await c.req.json().catch(() => ({}));
    const searchParams: SearchParams = {
      location: body.location,
      keywords: body.keywords,
    };

    const result = await this.companyService.getCompanyWithJobs(companyName, searchParams);

    return c.json({
      success: true,
      ...result,
    });
  }
}
