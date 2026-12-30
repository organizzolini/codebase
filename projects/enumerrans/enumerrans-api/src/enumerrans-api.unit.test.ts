import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import type * as ApiModule from "./enumerrans-api.module";
import type * as BootstrapModule from "@codebase/interface/bootstrap";

const bootstrapApi = vi.fn<typeof BootstrapModule.bootstrapApi>();

vi.mock("@codebase/interface/bootstrap", () => ({ bootstrapApi }));

vi.mock("./enumerrans-api.module", () => ({
  EnumerransApiModule: function EnumerransApiModule() {
    return undefined;
  },
}));

// The first import loads every module cold, which passed five seconds on a loaded CI runner.
describe("enumerrans api bootstrap suite", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bootstraps the api with its default ports and origins", async () => {
    await import("./enumerrans-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith({
      applicationModule: expect.objectContaining({
        name: "EnumerransApiModule",
      }),
      corsOrigins: [],
      lightshipPort: 9000,
      port: 3000,
    });
  });

  it("bootstraps the api with the ports and origins its environment sets", async () => {
    overrideEnvironment({
      ENUMERRANS_API_CORS_ORIGINS:
        "http://localhost:2161, http://127.0.0.1:2161",
      ENUMERRANS_API_LIGHTSHIP_PORT: "9005",
      ENUMERRANS_API_PORT: "9999",
    });

    await import("./enumerrans-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        corsOrigins: ["http://localhost:2161", "http://127.0.0.1:2161"],
        lightshipPort: 9005,
        port: 9999,
      }),
    );
  });

  it("serves attributes, numbers and number over its database", async () => {
    // The bootstrap tests mock the module; read the real one, and compare by class name.
    const { EnumerransApiModule: RealModule } = await vi.importActual<
      typeof ApiModule
    >("./enumerrans-api.module");
    const imports = Reflect.getMetadata("imports", RealModule) as unknown[];
    const names = imports.map((found) =>
      typeof found === "function" ? found.name : "",
    );

    expect(names).toStrictEqual(
      expect.arrayContaining([
        "DatabaseModule",
        "AttributesModule",
        "ApiBootstrapModule",
        "NumberModule",
        "NumbersModule",
        "RequestsModule",
      ]),
    );
  });
});
