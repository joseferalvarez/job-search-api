import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { swaggerUI } from "@hono/swagger-ui";
import { container } from "./src/config/container.ts";
import { openApiSpec } from "./src/config/openapi.ts";

const app = new Hono();

// Middleware
app.use(cors());
app.use(logger());

// Routes
app.get("/", (c) => container.healthController.getRoot(c));
app.get("/health", (c) => container.healthController.getHealth(c));
app.get("/api/company/:name", async (c) => container.companyController.getCompany(c));
app.post("/api/company/:name/jobs", async (c) => container.companyController.getCompanyJobs(c));
app.post("/api/jobs/search", async (c) => container.jobController.searchJobs(c));

// Swagger UI
app.get("/swagger", swaggerUI({ url: "/api/doc" }));
app.get("/api/doc", (c) => c.json(openApiSpec));

const PORT = process.env.PORT || 3000;

console.log(`Server running at http://localhost:${PORT}`);
console.log(`Swagger UI available at http://localhost:${PORT}/swagger`);

export default {
  port: PORT,
  fetch: app.fetch,
};
