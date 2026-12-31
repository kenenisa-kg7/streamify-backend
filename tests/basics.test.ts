import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("API basics", () => {
  it("answers the root route", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Streamify API is running!");
  });

  it("answers the health check", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("returns 404 JSON for an unknown route", async () => {
    const res = await request(app).get("/nope");
    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Route not found");
  });

  it("only allows the configured frontend in CORS", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "https://evil.example");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
  });

  it("rejects request bodies over 10 KB", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "x".repeat(20000) });
    expect(res.status).toBe(413);
  });
});