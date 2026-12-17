import {
  graphqlMockServer,
  resetGraphqlMockServer,
} from "@codebase/interface/testing";

/**
 * Serves the GraphQL endpoint a test's web code talks to, answering with handlers on its typed link.
 */
export function serveGraphqlApi(
  ...handlers: Parameters<typeof graphqlMockServer.use>
): void {
  graphqlMockServer.use(...handlers);
}

/**
 * Waits for requests in flight or starting on the GraphQL endpoint to finish, keeping the handlers.
 */
export async function settleGraphqlApi(
  ...handlers: Parameters<typeof graphqlMockServer.use>
): Promise<void> {
  await resetGraphqlMockServer();
  graphqlMockServer.use(...handlers);
}
