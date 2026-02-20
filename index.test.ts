import { test, expect, describe } from "bun:test";
import app from "./index";

describe("LinkedIn Jobs API", () => {
  test("GET / should return API info", async () => {
    const res = await app.fetch(new Request("http://localhost/"));
    expect(res.status).toBe(200);
    const json = await res.json() as { message: string; endpoints: Record<string, string> };
    expect(json.message).toBe("LinkedIn Jobs API");
    expect(json.endpoints).toBeDefined();
  });

  test("GET /health should return ok", async () => {
    const res = await app.fetch(new Request("http://localhost/health"));
    expect(res.status).toBe(200);
    const json = await res.json() as { status: string; timestamp: string };
    expect(json.status).toBe("ok");
  });

  test("GET /api/company/:name without name should return 404", async () => {
    const res = await app.fetch(new Request("http://localhost/api/company/"));
    expect(res.status).toBe(404);
  });
});
