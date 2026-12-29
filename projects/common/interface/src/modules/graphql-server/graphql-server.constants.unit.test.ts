import { ApolloServer, type BaseContext, HeaderMap } from "@apollo/server";
import { describe, expect, it, vi } from "vitest";

import { GRAPHQL_SERVER_OPTIONS } from "./graphql-server.constants";

describe("graphql server options", () => {
  it("answers each query of a list in its place, a bad one alone", async () => {
    expect.hasAssertions();

    const server = new ApolloServer({
      allowBatchedHttpRequests:
        GRAPHQL_SERVER_OPTIONS.allowBatchedHttpRequests ?? false,
      resolvers: { Query: { health: (): boolean => true } },
      typeDefs: "type Query { health: Boolean! }",
    });
    await server.start();

    const { body } = await server.executeHTTPGraphQLRequest({
      context: vi.fn<() => Promise<BaseContext>>().mockResolvedValue({}),
      httpGraphQLRequest: {
        body: [{ query: "{ nope }" }, { query: "{ health }" }],
        headers: new HeaderMap([["content-type", "application/json"]]),
        method: "POST",
        search: "",
      },
    });
    await server.stop();

    expect(body.kind === "complete" && JSON.parse(body.string)).toStrictEqual([
      expect.objectContaining({ errors: [expect.anything()] }),
      { data: { health: true } },
    ]);
  });
});
