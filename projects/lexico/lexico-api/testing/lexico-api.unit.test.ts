import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import type * as BootstrapModule from "@codebase/interface/bootstrap";

const bootstrapApi = vi.fn<typeof BootstrapModule.bootstrapApi>();

vi.mock("@codebase/interface/bootstrap", () => ({ bootstrapApi }));

vi.mock("../src/lexico-api.module", () => ({
  LexicoApiModule: function LexicoApiModule() {
    return undefined;
  },
}));

// The first import loads every module cold, which passed five seconds on a loaded CI runner.
describe("lexico api bootstrap suite", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bootstraps the api with its default ports and origins", async () => {
    await import("../src/lexico-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith({
      applicationModule: expect.objectContaining({ name: "LexicoApiModule" }),
      corsOptions: { maxAge: 600 },
      corsOrigins: [],
      lightshipPort: 9000,
      port: 3000,
    });
  });

  it("bootstraps the api with the ports and origins its environment sets", async () => {
    overrideEnvironment({
      LEXICO_API_CORS_ORIGINS: "http://localhost:2161, http://127.0.0.1:2161",
      LEXICO_API_LIGHTSHIP_PORT: "9005",
      LEXICO_API_PORT: "9999",
    });

    await import("../src/lexico-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        corsOrigins: ["http://localhost:2161", "http://127.0.0.1:2161"],
        lightshipPort: 9005,
        port: 9999,
      }),
    );
  });
});
