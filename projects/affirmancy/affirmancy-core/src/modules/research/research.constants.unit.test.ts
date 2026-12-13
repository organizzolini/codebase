import { describe, expect, it } from "vitest";

import { DATABASE_ENVIRONMENT_SHAPE } from "@codebase/affirmancy-db";
import { inferenceEnvironmentSchema } from "@codebase/inference";

import { affirmancyEnvironmentSchema } from "./research.constants";

describe("the research environment", () => {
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
