import { DataSource } from "typeorm";
import { expect, vi } from "vitest";
import { z } from "zod";

import { LibraryAttributesService } from "../../src/modules/literature/modules/library/modules/library-attributes/library-attributes.service";

import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

/** Validates the body of a GraphQL response. */
const graphqlResponseSchema = z.object({
  data: z.record(z.string(), z.unknown()).nullish(),
  errors: z
    .array(
      z.object({
        extensions: z.object({ code: z.string() }).optional(),
        message: z.string(),
      }),
    )
    .optional(),
});

/** Sends operations to a GraphQL API over HTTP. */
export interface GraphqlClient {
  /** Runs an operation, returning its data and errors. */
  readonly execute: (
    document: string,
    variables?: Record<string, unknown>,
  ) => Promise<GraphqlResponse>;
  /** Runs an operation expected to succeed, returning its data. */
  readonly query: <Data>(
    document: string,
    variables?: Record<string, unknown>,
  ) => Promise<Data>;
}

/** The body of a GraphQL response: data, errors, or both. */
export type GraphqlResponse = z.infer<typeof graphqlResponseSchema>;

/** Runs an operation and collects every SQL statement a server issued. */
export async function collectStatements<Result>(
  server: INestApplication<Server>,
  run: () => Promise<Result>,
): Promise<{ result: Result; statements: string[] }> {
  // 🚀 What the server reads as it starts is no part of the operation.
  await server.get(LibraryAttributesService).findAll();
  const logQuery = vi.spyOn(server.get(DataSource).logger, "logQuery");
  const result = await run();
  const statements = logQuery.mock.calls.map(([statement]) => statement);
  logQuery.mockRestore();
  return { result, statements };
}

/** Serves an API on an ephemeral port, and returns a client of it. */
export async function serveGraphql(
  server: INestApplication<Server>,
): Promise<GraphqlClient> {
  await server.listen(0, "127.0.0.1");
  const endpoint = `${await server.getUrl()}/graphql`;

  const execute: GraphqlClient["execute"] = async (
    document,
    variables = {},
  ) => {
    const response = await fetch(endpoint, {
      body: JSON.stringify({ query: document, variables }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });
    return graphqlResponseSchema.parse(await response.json());
  };

  return {
    execute,
    query: async <Data>(
      document: string,
      variables?: Record<string, unknown>,
    ): Promise<Data> => {
      const body = await execute(document, variables);

      expect(body.errors).toBeUndefined();

      if (!body.data) throw new Error("GraphQL returned no data");
      // 🧾 The schema decides the shape, and each test asserts what it reads.
      return z.custom<Data>().parse(body.data);
    },
  };
}
