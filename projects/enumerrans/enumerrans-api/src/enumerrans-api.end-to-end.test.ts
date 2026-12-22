import { describe, expect, it } from "vitest";

import { environmentSchema } from "./enumerrans-api.constants";

describe("enumerrans-api end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("applies defaults for an empty config", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({
        ENUMERRANS_API_CORS_ORIGINS: [],
        ENUMERRANS_API_LIGHTSHIP_PORT: 9000,
        ENUMERRANS_API_PORT: 3000,
        ENUMERRANS_POSTGRES_DATABASE: "enumerrans_development",
        ENUMERRANS_POSTGRES_HOST: "localhost",
        ENUMERRANS_POSTGRES_PASSWORD: "enumerrans_password",
        ENUMERRANS_POSTGRES_PORT: 5432,
        ENUMERRANS_POSTGRES_SCHEMA: "enumerrans",
        ENUMERRANS_POSTGRES_USERNAME: "enumerrans_username",
      });
    });

    it("splits and trims the listed CORS origins", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          ENUMERRANS_API_CORS_ORIGINS:
            " https://app.example.com , ,https://admin.example.com",
        }).ENUMERRANS_API_CORS_ORIGINS,
      ).toStrictEqual(["https://app.example.com", "https://admin.example.com"]);
    });
  });
});
