import { GraphQLModule } from "@nestjs/graphql";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import {
  ApiBootstrapModule,
  ApiBootstrapService,
  GRAPHQL_SERVER_OPTIONS,
} from "@codebase/interface";

import { environmentSchema } from "./caelundas-api.constants";
import { HealthModule } from "./modules/health/health.module";

import type { ApolloDriverConfig } from "@nestjs/apollo";
import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

/** Validates the body of a GraphQL response to the health query, the query the cross-origin calls ask. */
const healthResponseSchema = z.object({
  data: z.object({ health: z.boolean() }),
});

describe("caelundas-api end-to-end suite", () => {
  describe("environment schema e2e", () => {
    it("applies defaults for an empty config", () => {
      expect.hasAssertions();
      expect(environmentSchema.parse({})).toStrictEqual({
        CAELUNDAS_API_CORS_ORIGINS: [],
        CAELUNDAS_API_LIGHTSHIP_PORT: 9000,
        CAELUNDAS_API_PORT: 3000,
        CAELUNDAS_POSTGRES_DATABASE: "caelundas_development",
        CAELUNDAS_POSTGRES_HOST: "localhost",
        CAELUNDAS_POSTGRES_PASSWORD: "caelundas_password",
        CAELUNDAS_POSTGRES_PORT: 5432,
        CAELUNDAS_POSTGRES_SCHEMA: "caelundas",
        CAELUNDAS_POSTGRES_USERNAME: "caelundas_username",
      });
    });

    it("splits and trims the listed CORS origins", () => {
      expect.hasAssertions();
      expect(
        environmentSchema.parse({
          CAELUNDAS_API_CORS_ORIGINS:
            " https://app.example.com , ,https://admin.example.com",
        }).CAELUNDAS_API_CORS_ORIGINS,
      ).toStrictEqual(["https://app.example.com", "https://admin.example.com"]);
    });
  });

  describe("cors", () => {
    let application: INestApplication<Server>;
    let url: string;
    const webOrigin = "http://localhost:8967";

    beforeAll(async () => {
      const module = await Test.createTestingModule({
        imports: [
          GraphQLModule.forRoot<ApolloDriverConfig>(GRAPHQL_SERVER_OPTIONS),
          ApiBootstrapModule,
          HealthModule,
        ],
      }).compile();

      application = module.createNestApplication<INestApplication<Server>>();
      application.enableCors(
        module.get(ApiBootstrapService).getCorsOptions([webOrigin]),
      );
      await application.listen(0);
      url = `${await application.getUrl()}/graphql`;
    });

    afterAll(async () => {
      await application.close();
    });

    it("answers the preflight of a cross-origin GraphQL post from an allowed origin", async () => {
      expect.hasAssertions();

      const response = await fetch(url, {
        headers: {
          "access-control-request-headers":
            "apollo-require-preflight,content-type",
          "access-control-request-method": "POST",
          origin: webOrigin,
        },
        method: "OPTIONS",
      });

      expect(response.status).toBe(204);
      expect(response.headers.get("access-control-allow-origin")).toBe(
        webOrigin,
      );
      expect(response.headers.get("access-control-allow-methods")).toContain(
        "POST",
      );
      expect(response.headers.get("access-control-allow-headers")).toBe(
        "apollo-require-preflight,content-type",
      );
    });

    it("answers a cross-origin query from an allowed origin with the origin echoed", async () => {
      expect.hasAssertions();

      const response = await fetch(url, {
        body: JSON.stringify({ query: "{ health }" }),
        headers: { "content-type": "application/json", origin: webOrigin },
        method: "POST",
      });

      expect(response.headers.get("access-control-allow-origin")).toBe(
        webOrigin,
      );
      expect(healthResponseSchema.parse(await response.json())).toStrictEqual({
        data: { health: true },
      });
    });

    it("answers each of several queries sent as one request, a bad one alone", async () => {
      expect.hasAssertions();

      const response = await fetch(url, {
        body: JSON.stringify([{ query: "{ health }" }, { query: "{ nope }" }]),
        headers: { "content-type": "application/json" },
        method: "POST",
      });

      await expect(response.json()).resolves.toStrictEqual([
        { data: { health: true } },
        expect.objectContaining({ errors: [expect.anything()] }),
      ]);
    });

    it.each([
      [10, 200],
      [11, 400],
    ])("answers a list of %i with status %i", async (length, status) => {
      expect.hasAssertions();

      const response = await fetch(url, {
        body: JSON.stringify(
          Array.from({ length }, () => ({ query: "{ health }" })),
        ),
        headers: { "content-type": "application/json" },
        method: "POST",
      });

      expect(response.status).toBe(status);
    });

    it("withholds the cross-origin headers from an origin that is not allowed", async () => {
      expect.hasAssertions();

      const response = await fetch(url, {
        headers: {
          "access-control-request-method": "POST",
          origin: "http://evil.example",
        },
        method: "OPTIONS",
      });

      expect(response.headers.get("access-control-allow-origin")).toBeNull();
    });
  });
});
