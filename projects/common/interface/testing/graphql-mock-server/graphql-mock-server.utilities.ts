import {
  graphqlMockServer,
  PENDING_REQUESTS,
  REAL_SET_TIMEOUT,
  REQUEST_EVENTS,
  SETTLE_LIMIT_TURNS,
  SETTLED_TURNS,
} from "./graphql-mock-server.constants";

// 🌎 Public Functions

/**
 * Waits for the requests a test left unanswered, then drops its handlers.
 * Await it first in the project's Vitest `afterEach`.
 */
export async function resetGraphqlMockServer(): Promise<void> {
  await settleGraphqlMockServer();
  graphqlMockServer.resetHandlers();
}

/**
 * Waits for the requests in flight or starting on {@link graphqlMockServer} to
 * finish, keeping its handlers.
 */
export async function settleGraphqlMockServer(): Promise<void> {
  let quiet = 0;

  for (
    let turn = 0;
    turn < SETTLE_LIMIT_TURNS && quiet < SETTLED_TURNS;
    turn += 1
  ) {
    const seen = REQUEST_EVENTS.count;

    await nextTurn();
    quiet =
      seen === REQUEST_EVENTS.count && PENDING_REQUESTS.size === 0
        ? quiet + 1
        : 0;
  }
}

/**
 * Starts {@link graphqlMockServer} for a test file, failing any request that has
 * no handler. Call it from the project's Vitest `beforeAll`.
 */
export function startGraphqlMockServer(): void {
  graphqlMockServer.listen({ onUnhandledFrame: "error" });
  graphqlMockServer.events.on("request:start", ({ requestId }) => {
    PENDING_REQUESTS.add(requestId);
    REQUEST_EVENTS.count += 1;
  });
  graphqlMockServer.events.on("request:end", ({ requestId }) => {
    PENDING_REQUESTS.delete(requestId);
    REQUEST_EVENTS.count += 1;
  });
}

/**
 * Stops {@link graphqlMockServer}. Call it from the project's Vitest `afterAll`.
 */
export function stopGraphqlMockServer(): void {
  graphqlMockServer.close();
}

// 🔏 Private Functions

/** Resolves on the event loop's next turn. */
async function nextTurn(): Promise<void> {
  await new Promise((resolve) => {
    REAL_SET_TIMEOUT(resolve, 0);
  });
}
