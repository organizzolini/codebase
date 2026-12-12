import { HttpResponse } from "msw";
import { graphql } from "msw/graphql";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { graphqlMockServer } from "./graphql-mock-server.constants";
import {
  resetGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "./graphql-mock-server.utilities";

// 🧪 Tests

const ENDPOINT = "https://api.example.com/graphql";
const api = graphql.link(ENDPOINT);

/**
 * Rejects with the message the request failed with: msw 3 raises the unhandled
 * request inside the fetch, which rejects with a generic error, so the message
 * sits on its cause. Fails the test if the request resolves instead.
 */
async function failure(name: string): Promise<string> {
  try {
    await query(name);
  } catch (error: unknown) {
    if (error instanceof Error) {
      return String(error.cause);
    }

    throw error;
  }

  throw new Error("expected the request to be rejected");
}

/** Posts a GraphQL query, resolving with the response's status and body text. */
async function query(name: string): Promise<{ body: string; status: number }> {
  const response = await fetch(ENDPOINT, {
    body: JSON.stringify({ query: `query ${name} { greeting }` }),
    headers: { "content-type": "application/json" },
    method: "POST",
  });

  return { body: await response.text(), status: response.status };
}

describe("the GraphQL mock server", () => {
  beforeAll(() => {
    startGraphqlMockServer();
  });

  afterAll(() => {
    stopGraphqlMockServer();
  });

  it("answers a query with the handler a test added", async () => {
    graphqlMockServer.use(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "salve" } }),
      ),
    );

    await expect(query("Greeting")).resolves.toStrictEqual({
      body: JSON.stringify({ data: { greeting: "salve" } }),
      status: 200,
    });
  });

  it("forgets a test's handlers once reset, so the request goes unhandled", async () => {
    graphqlMockServer.use(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "salve" } }),
      ),
    );
    resetGraphqlMockServer();

    await expect(failure("Greeting")).resolves.toMatch(
      /Cannot bypass a request/u,
    );
  });

  it("fails a request no handler answers", async () => {
    await expect(failure("Unhandled")).resolves.toMatch(
      /Cannot bypass a request/u,
    );
  });
});
