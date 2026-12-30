import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import type * as BootstrapModule from "@codebase/interface/bootstrap";

const bootstrapApi = vi.fn<typeof BootstrapModule.bootstrapApi>();

vi.mock("@codebase/interface/bootstrap", () => ({ bootstrapApi }));

vi.mock("./caelundas-api.module", () => ({
  CaelundasApiModule: function CaelundasApiModule() {
    return undefined;
  },
}));

// The first import loads every module cold, which passed five seconds on a loaded CI runner.
describe("caelundas api bootstrap suite", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bootstraps the api with its default ports and origins", async () => {
    await import("./caelundas-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith({
      applicationModule: expect.objectContaining({
        name: "CaelundasApiModule",
      }),
      corsOrigins: [],
      lightshipPort: 9000,
      port: 3000,
    });
  });

  it("bootstraps the api with the ports and origins its environment sets", async () => {
    overrideEnvironment({
      CAELUNDAS_API_CORS_ORIGINS:
        "http://localhost:2161, http://127.0.0.1:2161",
      CAELUNDAS_API_LIGHTSHIP_PORT: "9005",
      CAELUNDAS_API_PORT: "9999",
    });

    await import("./caelundas-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        corsOrigins: ["http://localhost:2161", "http://127.0.0.1:2161"],
        lightshipPort: 9005,
        port: 9999,
      }),
    );
  });
});
