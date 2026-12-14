import { describe, expect, it } from "vitest";

import { environmentSchema } from "./enumerunt-api.constants";

describe("enumerunt-api end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("applies defaults for an empty config", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({
        ENUMERUNT_API_CORS_ORIGINS: [],
        ENUMERUNT_API_LIGHTSHIP_PORT: 9000,
        ENUMERUNT_API_PORT: 3000,
      });
    });

    it("splits and trims the listed CORS origins", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          ENUMERUNT_API_CORS_ORIGINS:
            " https://app.example.com , ,https://admin.example.com",
        }).ENUMERUNT_API_CORS_ORIGINS,
      ).toStrictEqual(["https://app.example.com", "https://admin.example.com"]);
    });
  });
});
