import { graphqlMockServer } from "./graphql-mock-server.constants";

// 🌎 Public Functions

/**
 * Drops the handlers a test added, leaving the server as it started. Call it
 * from the project's Vitest `afterEach`.
 */
export function resetGraphqlMockServer(): void {
  graphqlMockServer.resetHandlers();
}

/**
 * Runs a test inside its own msw boundary, so a request answers with the
 * handlers of the test that sent it, even when the mock server settles it
 * after that test is over. Pass it to the project's Vitest `aroundEach`.
 */
export async function runInGraphqlMockServerBoundary(
  runTest: () => Promise<void>,
): Promise<void> {
  await graphqlMockServer.boundary(runTest)();
}

/**
 * Starts {@link graphqlMockServer} for a test file, failing any request that has
 * no handler. Call it from the project's Vitest `beforeAll`.
 */
export function startGraphqlMockServer(): void {
  graphqlMockServer.listen({ onUnhandledFrame: "error" });
}

/**
 * Stops {@link graphqlMockServer}. Call it from the project's Vitest `afterAll`.
 */
export function stopGraphqlMockServer(): void {
  graphqlMockServer.close();
}

// 🔏 Private Functions
