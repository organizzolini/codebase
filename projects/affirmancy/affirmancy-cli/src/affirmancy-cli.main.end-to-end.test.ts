import { describe, expect, it } from "vitest";

import { environmentSchema } from "./affirmancy-cli.constants";

describe("main end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("defaults the database and SearxNG, and passes the OpenRouter key and model through", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          OPENROUTER_API_KEY: "key",
          OPENROUTER_MODEL: "provider/model",
        }),
      ).toStrictEqual({
        AFFIRMANCY_POSTGRES_DATABASE: "affirmancy_development",
        AFFIRMANCY_POSTGRES_HOST: "localhost",
        AFFIRMANCY_POSTGRES_PASSWORD: "affirmancy_password",
        AFFIRMANCY_POSTGRES_PORT: 5432,
        AFFIRMANCY_POSTGRES_SCHEMA: "affirmancy",
        AFFIRMANCY_POSTGRES_USERNAME: "affirmancy_username",
        OPENROUTER_API_KEY: "key",
        OPENROUTER_MODEL: "provider/model",
        SEARXNG_HOST: "http://localhost:8889",
      });
    });

    it("leaves the OpenRouter variables optional, so a command that calls no model starts without them", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).not.toHaveProperty(
        "OPENROUTER_API_KEY",
      );
    });

    it("rejects an empty OpenRouter key", () => {
      expect.hasAssertions();
      expect(() => environmentSchema.parse({ OPENROUTER_API_KEY: "" })).toThrow(
        /OPENROUTER_API_KEY/u,
      );
    });
  });
});
