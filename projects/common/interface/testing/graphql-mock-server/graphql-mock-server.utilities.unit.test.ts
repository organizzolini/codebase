import { HttpResponse } from "msw";
import { graphql } from "msw/graphql";
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  onTestFinished,
} from "vitest";

import {
  graphqlMockServer,
  PENDING_REQUESTS,
  REQUEST_EVENTS,
} from "./graphql-mock-server.constants";
import {
  resetGraphqlMockServer,
  serveGraphqlApi,
  settleGraphqlMockServer,
  startGraphqlMockServer,
  stopGraphqlMockServer,
} from "./graphql-mock-server.utilities";

// 🧪 Tests

const ENDPOINT = "https://api.example.com/graphql";
const api = graphql.link(ENDPOINT);

/** How many request events the server's listeners saw of one answered query. */
async function eventsCounted(): Promise<number> {
  graphqlMockServer.use(
    api.query("Greeting", () => HttpResponse.json({ data: null })),
  );
  const seen = REQUEST_EVENTS.count;

  await query("Greeting");
  await settleGraphqlMockServer();

  return REQUEST_EVENTS.count - seen;
}

/**
 * Returns why a request failed, read from the cause msw 3 wraps in a generic
 * fetch error. Fails the test if the request resolves.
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
async function query(
  name: string,
  signal?: AbortSignal,
): Promise<{ body: string; status: number }> {
  const response = await fetch(ENDPOINT, {
    body: JSON.stringify({ query: `query ${name} { greeting }` }),
    headers: { "content-type": "application/json" },
    method: "POST",
    ...(signal && { signal }),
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

  it("answers a query with the handler a test served", async () => {
    serveGraphqlApi(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "ave" } }),
      ),
    );

    await expect(query("Greeting")).resolves.toStrictEqual({
      body: JSON.stringify({ data: { greeting: "ave" } }),
      status: 200,
    });
  });

  it("hears a request's start and end once each after a stop and a start", async () => {
    stopGraphqlMockServer();
    startGraphqlMockServer();

    await expect(eventsCounted()).resolves.toBe(2);
  });

  it("leaves no request listener behind once stopped", async () => {
    onTestFinished(() => {
      graphqlMockServer.close();
      startGraphqlMockServer();
    });

    stopGraphqlMockServer();
    // Listening directly, so only listeners that outlived the stop can count.
    graphqlMockServer.listen();

    await expect(eventsCounted()).resolves.toBe(0);
  });

  it("starts once when a second owner starts it", async () => {
    expect(startGraphqlMockServer).not.toThrow();
    await expect(eventsCounted()).resolves.toBe(2);
  });

  it("stays stopped when a second owner stops it", () => {
    onTestFinished(startGraphqlMockServer);

    stopGraphqlMockServer();

    expect(stopGraphqlMockServer).not.toThrow();
    expect(Boolean(graphqlMockServer.readyState)).toBe(false);
  });

  it("forgets a request still unanswered when stopped", async () => {
    graphqlMockServer.use(
      api.query("Greeting", async () => {
        await new Promise(() => {});

        return HttpResponse.json({ data: null });
      }),
    );
    void query("Greeting").catch(() => {});
    await expect.poll(() => PENDING_REQUESTS.size).toBe(1);

    stopGraphqlMockServer();
    startGraphqlMockServer();

    expect(PENDING_REQUESTS.size).toBe(0);
  });

  it("forgets a test's handlers once reset, so the request goes unhandled", async () => {
    graphqlMockServer.use(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "salve" } }),
      ),
    );
    await resetGraphqlMockServer();

    await expect(failure("Greeting")).resolves.toMatch(
      /Cannot bypass a request/u,
    );
  });

  it("answers a request still in flight at reset with the handlers it was sent under", async () => {
    graphqlMockServer.use(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "salve" } }),
      ),
    );
    const sent = query("Greeting");

    await resetGraphqlMockServer();
    graphqlMockServer.use(
      api.query("Greeting", () =>
        HttpResponse.json({ data: { greeting: "vale" } }),
      ),
    );

    await expect(sent).resolves.toStrictEqual({
      body: JSON.stringify({ data: { greeting: "salve" } }),
      status: 200,
    });
  });

  it("waits for a request in flight to finish while keeping the test's handlers", async () => {
    let answered = false;

    graphqlMockServer.use(
      api.query("Greeting", async () => {
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        });
        answered = true;

        return HttpResponse.json({ data: { greeting: "salve" } });
      }),
    );
    const sent = query("Greeting");

    await settleGraphqlMockServer();

    expect(answered).toBe(true);
    await expect(sent).resolves.toStrictEqual({
      body: JSON.stringify({ data: { greeting: "salve" } }),
      status: 200,
    });
    await expect(query("Greeting")).resolves.toStrictEqual({
      body: JSON.stringify({ data: { greeting: "salve" } }),
      status: 200,
    });

    await resetGraphqlMockServer();
  });

  it("resets even when a request in flight never answers", async () => {
    graphqlMockServer.use(
      api.query("Greeting", async () => {
        await new Promise(() => {});

        return HttpResponse.json({ data: null });
      }),
    );
    void query("Greeting").catch(() => {});

    await expect(resetGraphqlMockServer()).resolves.toBeUndefined();
  });

  it("fails a request no handler answers", async () => {
    await expect(failure("Unhandled")).resolves.toMatch(
      /Cannot bypass a request/u,
    );
  });

  it("leaves no request pending after one no handler answers", async () => {
    PENDING_REQUESTS.clear();

    await failure("Unhandled");

    expect(PENDING_REQUESTS.size).toBe(0);
  });

  it("leaves no request pending after one its sender aborted", async () => {
    PENDING_REQUESTS.clear();
    graphqlMockServer.use(
      api.query("Greeting", async () => {
        await new Promise(() => {});

        return HttpResponse.json({ data: null });
      }),
    );
    const controller = new AbortController();
    const sent = query("Greeting", controller.signal);
    await expect.poll(() => PENDING_REQUESTS.size).toBe(1);

    controller.abort();

    await expect(sent).rejects.toThrow("aborted");
    await expect.poll(() => PENDING_REQUESTS.size).toBe(0);
  });
});
