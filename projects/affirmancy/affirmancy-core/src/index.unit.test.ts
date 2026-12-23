import { describe, expect, it } from "vitest";

import { affirmancyEnvironmentSchema, searxngEnvironmentSchema } from "./index";

describe("@codebase/affirmancy-core environment", () => {
  describe("searxng environment schema", () => {
    it("defaults to the host the compose stack publishes", () => {
      expect(searxngEnvironmentSchema.parse({})).toStrictEqual({
        SEARXNG_HOST: "http://localhost:8889",
      });
    });

    it("accepts another host", () => {
      expect(
        searxngEnvironmentSchema.parse({ SEARXNG_HOST: "https://search.test" }),
      ).toStrictEqual({ SEARXNG_HOST: "https://search.test" });
    });

    it("rejects a value that is not a URL", () => {
      expect(
        searxngEnvironmentSchema.safeParse({ SEARXNG_HOST: "localhost" })
          .success,
      ).toBe(false);
      expect(
        searxngEnvironmentSchema.safeParse({ SEARXNG_HOST: "" }).success,
      ).toBe(false);
    });
  });

  describe("affirmancy environment schema", () => {
    it("requires the OpenRouter variables", () => {
      expect(affirmancyEnvironmentSchema.safeParse({}).success).toBe(false);
    });
  });
});
