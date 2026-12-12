import { describe, expect, it } from "vitest";

import { environmentSchema } from "./sempientor-cli.constants";

describe("main end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("defaults the Postgres connection from the project's name", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({
        SEMPIENTOR_POSTGRES_DATABASE: "sempientor_development",
        SEMPIENTOR_POSTGRES_HOST: "localhost",
        SEMPIENTOR_POSTGRES_PASSWORD: "sempientor_password",
        SEMPIENTOR_POSTGRES_PORT: 5432,
        SEMPIENTOR_POSTGRES_SCHEMA: "sempientor",
        SEMPIENTOR_POSTGRES_USERNAME: "sempientor_username",
      });
    });

    it("reads the connection from the environment", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          SEMPIENTOR_POSTGRES_HOST: "database.internal",
          SEMPIENTOR_POSTGRES_PORT: "6543",
        }),
      ).toMatchObject({
        SEMPIENTOR_POSTGRES_HOST: "database.internal",
        SEMPIENTOR_POSTGRES_PORT: 6543,
      });
    });

    it("takes the OpenRouter variables when given and requires none", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          OPENROUTER_API_KEY: "key",
          OPENROUTER_EMBEDDING_MODEL: "nvidia/nemotron-3.5-embed-8b:free",
        }),
      ).toMatchObject({
        OPENROUTER_API_KEY: "key",
        OPENROUTER_EMBEDDING_MODEL: "nvidia/nemotron-3.5-embed-8b:free",
      });
      expect(environmentSchema.parse({})).not.toHaveProperty(
        "OPENROUTER_API_KEY",
      );
    });
  });
});
