import { test, expect, describe, mock } from "bun:test";
import { HealthController } from "../HealthController.ts";
import type { Context } from "hono";

interface HealthResponse {
  status: string;
  timestamp: string;
}

interface RootResponse {
  message: string;
  endpoints: Record<string, string>;
}

// Mock Context factory
function createMockContext(options: {
  params?: Record<string, string>;
  jsonBody?: unknown;
} = {}): Context {
  const jsonResponses: Array<{ data: unknown; status?: number }> = [];
  
  return {
    req: {
      param: (name: string) => options.params?.[name] ?? undefined,
      json: () => Promise.resolve(options.jsonBody ?? {}),
    },
    json: (data: unknown, status?: number) => {
      jsonResponses.push({ data, status });
      return new Response(JSON.stringify(data), { 
        status: status ?? 200,
        headers: { "Content-Type": "application/json" }
      });
    },
    get: () => jsonResponses,
  } as unknown as Context;
}

describe("HealthController", () => {
  const controller = new HealthController();

  test("getHealth should return ok status", async () => {
    const c = createMockContext();
    const response = controller.getHealth(c);
    
    expect(response.status).toBe(200);
    const data = await response.json() as HealthResponse;
    expect(data.status).toBe("ok");
    expect(data.timestamp).toBeDefined();
    expect(new Date(data.timestamp).getTime()).not.toBeNaN();
  });

  test("getRoot should return API info with endpoints", async () => {
    const c = createMockContext();
    const response = controller.getRoot(c);
    
    expect(response.status).toBe(200);
    const data = await response.json() as RootResponse;
    expect(data.message).toBe("LinkedIn Jobs API");
    expect(data.endpoints).toBeDefined();
    expect(data.endpoints["GET /api/company/:name"]).toBeDefined();
    expect(data.endpoints["POST /api/company/:name/jobs"]).toBeDefined();
    expect(data.endpoints["POST /api/jobs/search"]).toBeDefined();
    expect(data.endpoints["GET /health"]).toBeDefined();
  });

  test("getRoot should include all documented endpoints", async () => {
    const c = createMockContext();
    const response = controller.getRoot(c);
    const data = await response.json() as RootResponse;
    
    const endpoints = data.endpoints;
    expect(Object.keys(endpoints).length).toBeGreaterThanOrEqual(6);
    expect(endpoints["GET /swagger"]).toBe("Swagger UI documentation");
    expect(endpoints["GET /api/doc"]).toBe("OpenAPI specification (JSON)");
  });
});
