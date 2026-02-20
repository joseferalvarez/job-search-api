import type { Context } from "hono";

export class HealthController {
  getHealth(c: Context): Response {
    return c.json({ status: "ok", timestamp: new Date().toISOString() });
  }

  getRoot(c: Context): Response {
    return c.json({
      message: "LinkedIn Jobs API",
      endpoints: {
        "GET /api/company/:name": "Get company information",
        "POST /api/company/:name/jobs": "Search jobs from a company with optional location and keywords",
        "POST /api/jobs/search": "Search jobs by keywords and location across all companies",
        "GET /health": "Health check",
        "GET /swagger": "Swagger UI documentation",
        "GET /api/doc": "OpenAPI specification (JSON)",
      },
    });
  }
}
