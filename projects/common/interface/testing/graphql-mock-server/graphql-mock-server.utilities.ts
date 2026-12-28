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
 * Serves the GraphQL endpoint a test's web code talks to, until the next reset.
 */
export function serveGraphqlApi(
  ...handlers: Parameters<typeof graphqlMockServer.use>
): void {
  graphqlMockServer.use(...handlers);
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
 * Starts {@link graphqlMockServer}, failing any request that has no handler.
 * Does nothing if already listening, as it may have two owners.
 */
export function startGraphqlMockServer(): void {
  if (isListening()) {
    return;
  }

  graphqlMockServer.listen({ onUnhandledFrame: "error" });
  graphqlMockServer.events.on("request:start", ({ request, requestId }) => {
    PENDING_REQUESTS.add(requestId);
    REQUEST_EVENTS.count += 1;
    // A request its page aborted never gets a "request:end".
    request.signal.addEventListener("abort", () => {
      PENDING_REQUESTS.delete(requestId);
      REQUEST_EVENTS.count += 1;
    });
  });
  graphqlMockServer.events.on("request:end", ({ requestId }) => {
    PENDING_REQUESTS.delete(requestId);
    REQUEST_EVENTS.count += 1;
  });
  // A request no handler answers is rejected without a "request:end".
  graphqlMockServer.events.on("request:unhandled", ({ requestId }) => {
    PENDING_REQUESTS.delete(requestId);
    REQUEST_EVENTS.count += 1;
  });
}

/** Stops {@link graphqlMockServer}, if it is listening. */
export function stopGraphqlMockServer(): void {
  if (!isListening()) {
    return;
  }

  graphqlMockServer.events.removeAllListeners();
  graphqlMockServer.close();
  // Without listeners, an unanswered request would never leave the set.
  PENDING_REQUESTS.clear();
}

// 🔏 Private Functions

/** Whether {@link graphqlMockServer} is listening. */
function isListening(): boolean {
  return Boolean(graphqlMockServer.readyState);
}

/** Resolves on the event loop's next turn. */
async function nextTurn(): Promise<void> {
  await new Promise((resolve) => {
    REAL_SET_TIMEOUT(resolve, 0);
  });
}
