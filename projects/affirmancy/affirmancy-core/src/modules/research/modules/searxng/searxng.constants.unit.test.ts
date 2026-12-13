import { describe, expect, it } from "vitest";

import {
  SEARXNG_DEFAULT_HOST,
  searxngEnvironmentSchema,
} from "./searxng.constants";

describe("the SearxNG environment", () => {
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
});
