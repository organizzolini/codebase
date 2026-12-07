import { describe, expect, it } from "vitest";

import { DATABASE_ENVIRONMENT_SHAPE } from "@codebase/affirmancy-db";
import { inferenceEnvironmentSchema } from "@codebase/inference";

import {
  affirmancyEnvironmentSchema,
  SEARXNG_DEFAULT_HOST,
  searxngEnvironmentSchema,
} from "./research.constants";

describe("the research environment", () => {
  describe("searxngEnvironmentSchema", () => {
    it("defaults to the host the compose stack publishes", () => {
      expect(SEARXNG_DEFAULT_HOST).toBe("http://localhost:8889");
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

  describe("affirmancyEnvironmentSchema", () => {
    it("reads the database, OpenRouter and SearxNG variables together", () => {
      expect(
        Object.keys(affirmancyEnvironmentSchema.shape).toSorted(),
      ).toStrictEqual(
        [
          ...Object.keys(DATABASE_ENVIRONMENT_SHAPE),
          ...Object.keys(inferenceEnvironmentSchema.shape),
          "SEARXNG_HOST",
        ].toSorted(),
      );
    });

    it("requires the OpenRouter variables", () => {
      const result = affirmancyEnvironmentSchema.safeParse({});

      expect(result.success).toBe(false);
    });
  });
});
