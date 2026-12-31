import { buildSchema, parse, validate } from "graphql";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { overrideEnvironment } from "@codebase/testing";

import { singleScanRule } from "./meanderaw-api.constants";

import type * as BootstrapModule from "@codebase/interface/bootstrap";

const bootstrapApi = vi.fn<typeof BootstrapModule.bootstrapApi>();

vi.mock("@codebase/interface/bootstrap", () => ({ bootstrapApi }));

vi.mock("./meanderaw-api.module", () => ({
  MeanderawApiModule: function MeanderawApiModule() {
    return undefined;
  },
}));

// The first import loads every module cold, which passed five seconds on a loaded CI runner.
describe("meanderaw api bootstrap suite", { timeout: 15_000 }, () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bootstraps the api with its default ports and origins", async () => {
    await import("./meanderaw-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith({
      applicationModule: expect.objectContaining({
        name: "MeanderawApiModule",
      }),
      corsOrigins: ["*"],
      lightshipPort: 9000,
      port: 8367,
    });
  });

  it("bootstraps the api with the ports and origins its environment sets", async () => {
    overrideEnvironment({
      MEANDERAW_API_CORS_ORIGINS:
        "http://localhost:2161, http://127.0.0.1:2161",
      MEANDERAW_API_LIGHTSHIP_PORT: "9005",
      MEANDERAW_API_PORT: "9999",
    });

    await import("./meanderaw-api");

    expect(bootstrapApi).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        corsOrigins: ["http://localhost:2161", "http://127.0.0.1:2161"],
        lightshipPort: 9005,
        port: 9999,
      }),
    );
  });

  const SCHEMA = buildSchema(
    "type Query { meanders(page: Int): Int meandersByPath: Int attributes: Int other: Int }",
  );

  /** What the rule says of a document. */
  const problems = (document: string): string[] =>
    validate(SCHEMA, parse(document), [singleScanRule]).map(
      ({ message }) => message,
    );

  describe(singleScanRule, () => {
    it.each<[string, string]>([
      ["one of each", "{ meanders attributes other }"],
      [
        "one repeated, which runs once",
        "{ meanders meanders ...F } fragment F on Query { meanders }",
      ],
      ["any number of cheap fields", "{ a: other b: other }"],
      [
        "one in each of two operations",
        "query A { meanders } query B { meanders }",
      ],
    ])("allows %s", (_case, document) => {
      expect(problems(document)).toStrictEqual([]);
    });

    it.each<[string, string, string]>([
      ["two aliases", "{ a: meanders b: meanders }", "meanders"],
      [
        "two aliases of paths",
        "{ a: meandersByPath b: meandersByPath }",
        "meandersByPath",
      ],
      [
        "an alias beside the field",
        "{ attributes b: attributes }",
        "attributes",
      ],
      [
        "an inline fragment",
        "{ meanders ... on Query { b: meanders } }",
        "meanders",
      ],
      [
        "nested fragments",
        "{ ...F } fragment F on Query { a: meanders ...G } fragment G on Query { b: meanders }",
        "meanders",
      ],
      [
        "different arguments",
        "query { a: meanders(page: 1) b: meanders(page: 2) }",
        "meanders",
      ],
    ])("refuses %s", (_case, document, field) => {
      expect(problems(document)).toStrictEqual([
        `One operation may ask for ${field} once. Send each in an operation of its own.`,
      ]);
    });
  });
});
