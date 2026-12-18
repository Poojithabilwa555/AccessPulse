import { afterEach, describe, expect, it, vi } from "vitest";
import { apiRequest, ApiError } from "./client";

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("attaches bearer authentication to JSON API requests", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("/reports", {
      token: "sample-token",
      method: "POST",
      body: JSON.stringify({ title: "Access ramp" }),
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.get("Authorization")).toBe("Bearer sample-token");
    expect(options.headers.get("Content-Type")).toBe("application/json");
  });

  it("surfaces API validation errors with the response status", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        message: "Report validation failed",
        errors: [{ message: "Title is required" }],
      }),
    }));

    await expect(apiRequest("/reports", { method: "POST", body: "{}" }))
      .rejects.toMatchObject({
        name: "ApiError",
        status: 400,
        message: "Report validation failed: Title is required",
      });
    expect(ApiError).toBeDefined();
  });
});
