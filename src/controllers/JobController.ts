import type { Context } from "hono";
import type { IJobService } from "../interfaces/IJobService.ts";

export class JobController {
  private readonly jobService: IJobService;

  constructor(jobService: IJobService) {
    this.jobService = jobService;
  }

  async searchJobs(c: Context): Promise<Response> {
    const body = await c.req.json().catch(() => ({}));

    if (!body.keywords || !Array.isArray(body.keywords) || body.keywords.length === 0) {
      return c.json({ error: "Keywords array is required (e.g., ['nodejs', 'remote'])" }, 400);
    }

    const result = await this.jobService.searchJobs(body.keywords, body.location);

    return c.json({
      success: true,
      ...result,
    });
  }
}
