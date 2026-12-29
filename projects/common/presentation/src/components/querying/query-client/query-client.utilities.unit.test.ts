import { environmentManager, QueryClient } from "@tanstack/react-query";
import { parse } from "graphql";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import {
  ApiError,
  MAXIMUM_BATCH_BYTES,
  MAXIMUM_BATCH_READS,
} from "./query-client.constants";
import {
  createApiReader,
  createQueryClient,
  isPassingFailure,
} from "./query-client.utilities";

import type { TypedDocumentNode } from "@graphql-typed-document-node/core";
import type { Mock } from "vitest";

const URL_OF_API = "http://api.test/graphql";

/** Whether TanStack Query takes this environment for a server unasked. */
const IS_SERVER = environmentManager.isServer();

const DOCUMENT: TypedDocumentNode<{ name: string }, { id: string }> = parse(
  "query Named($id: ID!) { name(id: $id) }",
);

/** Answers every request with one body, returning the stand-in. */
function answer(body: unknown, status = 200): Mock<typeof fetch> {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  const standIn = vi.fn<typeof fetch>(async (_url, init) => {
    init?.signal?.throwIfAborted();

    await Promise.resolve();

    return new Response(text, { status });
  });
  vi.stubGlobal("fetch", standIn);

  return standIn;
}

/** Answers each operation of a request by its `id`, one in `failing` with an error; returns the requests. */
function answerEach(failing: readonly string[] = [], status = 200): string[][] {
  const requests: string[][] = [];
  const operations = z.array(
    z.object({ variables: z.object({ id: z.string() }) }),
  );
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (_url, init) => {
      await Promise.resolve();

      const body: unknown = JSON.parse(z.string().parse(init?.body));
      const ids = operations
        .parse([body].flat())
        .map(({ variables }) => variables.id);
      const answers = ids.map((id) =>
        failing.includes(id)
          ? { errors: [{ message: `No ${id}.` }] }
          : { data: { name: id } },
      );
      requests.push(ids);

      return Response.json(Array.isArray(body) ? answers : answers[0], {
        status,
      });
    }),
  );

  return requests;
}

/** Reads the document through a new client, retrying without delay. */
async function read(): Promise<unknown> {
  const queryApi = createApiReader({ url: URL_OF_API });

  return createQueryClient().query({
    queryFn: async ({ signal }) => queryApi(DOCUMENT, { id: "1" }, { signal }),
    queryKey: ["named"],
    retryDelay: 0,
  });
}

/** Reads each id through one reader, batched. */
async function readBatched(
  ids: readonly string[],
): Promise<PromiseSettledResult<{ name: string }>[]> {
  const queryApi = createApiReader({ url: URL_OF_API });

  return Promise.allSettled(
    ids.map(async (id) => queryApi(DOCUMENT, { id }, { isBatched: true })),
  );
}

describe("query client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    environmentManager.setIsServer(() => IS_SERVER);
  });

  describe(createApiReader, () => {
    it("posts the document and its variables, returning the data", async () => {
      expect.hasAssertions();

      const fetched = answer({ data: { name: "one" } });
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(queryApi(DOCUMENT, { id: "1" })).resolves.toStrictEqual({
        name: "one",
      });
      expect(fetched).toHaveBeenCalledExactlyOnceWith(URL_OF_API, {
        body: expect.stringContaining('"variables":{"id":"1"}') as string,
        headers: { "content-type": "application/json" },
        method: "POST",
      });
    });

    it("validates the data with the schema given", async () => {
      expect.hasAssertions();

      answer({ data: { name: 1 } });
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(
        queryApi(
          DOCUMENT,
          { id: "1" },
          { schema: z.object({ name: z.string() }) },
        ),
      ).rejects.toThrow(z.core.$ZodError);
    });

    it("throws the first error with its code and status", async () => {
      expect.hasAssertions();

      answer(
        {
          errors: [{ extensions: { code: "BAD_USER_INPUT" }, message: "No." }],
        },
        400,
      );
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toStrictEqual(
        new ApiError("No.", "BAD_USER_INPUT", 400),
      );
    });

    it.each([{ data: null }, {}, "[]", "null", "<html></html>"])(
      "rejects the answer %j, which holds no data",
      async (body) => {
        expect.hasAssertions();

        answer(body);
        const queryApi = createApiReader({ url: URL_OF_API });

        await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toStrictEqual(
          new ApiError(
            "The API did not answer as expected (200).",
            undefined,
            200,
          ),
        );
      },
    );

    it("says a gateway's page is the service being unavailable, by its name", async () => {
      expect.hasAssertions();

      answer("<html>Bad gateway</html>", 502);
      const queryApi = createApiReader({ name: "The shop", url: URL_OF_API });

      await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toStrictEqual(
        new ApiError(
          "The shop is unavailable (502). It may be restarting — try again in a moment.",
          undefined,
          502,
        ),
      );
    });

    it("keeps a connection lost mid-body as the network's failure", async () => {
      expect.hasAssertions();

      const response = new Response("{}");
      vi.spyOn(response, "json").mockRejectedValue(new TypeError("terminated"));
      vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(response));
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toThrow(TypeError);
    });

    it("rejects when its signal is aborted", async () => {
      expect.hasAssertions();

      answer({ data: { name: "one" } });
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(
        queryApi(DOCUMENT, { id: "1" }, { signal: AbortSignal.abort() }),
      ).rejects.toThrow(
        expect.objectContaining({ name: "AbortError" }) as Error,
      );
    });
  });

  describe("batched reads", () => {
    it("share a request when started together, each with its own answer", async () => {
      expect.hasAssertions();

      const requests = answerEach();

      await expect(readBatched(["1", "2"])).resolves.toStrictEqual([
        { status: "fulfilled", value: { name: "1" } },
        { status: "fulfilled", value: { name: "2" } },
      ]);
      expect(requests).toStrictEqual([["1", "2"]]);
    });

    it("go as a plain operation when alone", async () => {
      expect.hasAssertions();

      const fetched = answer({ data: { name: "one" } });

      await readBatched(["1"]);

      expect(fetched).toHaveBeenCalledExactlyOnceWith(
        URL_OF_API,
        expect.objectContaining({
          body: expect.stringMatching(/^\{"query"/u) as string,
        }),
      );
    });

    it("fill a request to its most reads, and go on in the next", async () => {
      expect.hasAssertions();

      const requests = answerEach();

      await readBatched(
        Array.from({ length: MAXIMUM_BATCH_READS + 2 }, (_, at) => String(at)),
      );

      expect(requests.map((ids) => ids.length)).toStrictEqual([
        MAXIMUM_BATCH_READS,
        2,
      ]);
    });

    it("start another request before one is too large for the API", async () => {
      expect.hasAssertions();

      const requests = answerEach();
      // Two bytes a letter.
      const wide = "é".repeat(MAXIMUM_BATCH_BYTES / 5);

      await readBatched([wide, wide, wide]);

      expect(requests.map((ids) => ids.length)).toStrictEqual([2, 1]);
    });

    // An API gives the whole request the status of an operation it cannot run.
    it.each([200, 400, 500])(
      "fail alone when the API refuses one, with status %i",
      async (status) => {
        expect.hasAssertions();

        answerEach(["2"], status);

        await expect(readBatched(["1", "2", "3"])).resolves.toStrictEqual([
          { status: "fulfilled", value: { name: "1" } },
          {
            reason: new ApiError("No 2.", undefined, status),
            status: "rejected",
          },
          { status: "fulfilled", value: { name: "3" } },
        ]);
      },
    );

    it("share a request again after one is sent, whenever they start", async () => {
      expect.hasAssertions();

      const requests = answerEach();

      await readBatched(["1"]);
      await readBatched(["2", "3"]);

      expect(requests).toStrictEqual([["1"], ["2", "3"]]);
    });

    it("end when cancelled before the request, and are left out of it", async () => {
      expect.hasAssertions();

      const requests = answerEach();
      const stop = new AbortController();
      const queryApi = createApiReader({ url: URL_OF_API });
      const reads = Promise.allSettled(
        [stop.signal, AbortSignal.abort("early"), undefined].map(
          async (signal, at) =>
            queryApi(DOCUMENT, { id: String(at) }, { isBatched: true, signal }),
        ),
      );
      stop.abort("late");

      await expect(reads).resolves.toStrictEqual([
        { reason: "late", status: "rejected" },
        { reason: "early", status: "rejected" },
        { status: "fulfilled", value: { name: "2" } },
      ]);
      expect(requests).toStrictEqual([["2"]]);
    });

    it("end when cancelled in flight, and stop the request with the last", async () => {
      expect.hasAssertions();

      const fetched = vi.fn<typeof fetch>(
        async (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => {
              reject(new DOMException("Stopped.", "AbortError"));
            });
          }),
      );
      vi.stubGlobal("fetch", fetched);
      const queryApi = createApiReader({ url: URL_OF_API });
      const stops = [new AbortController(), new AbortController()];
      const [first, second] = stops.map(async ({ signal }) =>
        queryApi(DOCUMENT, { id: "1" }, { isBatched: true, signal }),
      );
      await vi.waitFor(() => {
        expect(fetched).toHaveBeenCalledTimes(1);
      });
      const sent = fetched.mock.lastCall?.[1]?.signal;

      stops[0]?.abort(new Error("first"));

      await expect(first).rejects.toThrow("first");
      expect(sent?.aborted).toBe(false);

      stops[1]?.abort(new Error("second"));

      await expect(second).rejects.toThrow("second");
      expect(sent?.aborted).toBe(true);
    });

    it("fail together when the API refuses the request", async () => {
      expect.hasAssertions();

      answer({ errors: [{ message: "No lists." }] }, 400);

      await expect(readBatched(["1", "2"])).resolves.toStrictEqual(
        ["1", "2"].map(() => ({
          reason: new ApiError("No lists.", undefined, 400),
          status: "rejected",
        })),
      );
    });
  });

  describe(createQueryClient, () => {
    it("keeps reads and never reads again unasked, online or not", () => {
      environmentManager.setIsServer(() => false);

      expect(createQueryClient().getDefaultOptions().queries).toStrictEqual({
        gcTime: 30 * 60_000,
        networkMode: "always",
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: expect.any(Function) as unknown,
        staleTime: Number.POSITIVE_INFINITY,
      });
    });

    it("gives every server request its own client, holding no timer", () => {
      environmentManager.setIsServer(() => true);
      const first = createQueryClient();
      const second = createQueryClient();
      first.setQueryData(["kept"], 1);

      expect(first).toBeInstanceOf(QueryClient);
      expect(second.getQueryData(["kept"])).toBeUndefined();
      expect(first.getDefaultOptions().queries?.gcTime).toBe(
        Number.POSITIVE_INFINITY,
      );
    });

    it.each([
      ["a status 500 with errors", { errors: [{ message: "Down." }] }, 500],
      ["a status 502 that is not JSON", "<html></html>", 502],
      ["a status 503 without data", { message: "Unavailable" }, 503],
    ])("retries %s twice", async (_name, body, status) => {
      expect.hasAssertions();

      const fetched = answer(body, status);

      await expect(read()).rejects.toThrow(ApiError);
      expect(fetched).toHaveBeenCalledTimes(3);
    });

    it("retries a network failure, showing it when offline", async () => {
      expect.hasAssertions();

      const fetched = vi
        .fn<typeof fetch>()
        .mockRejectedValue(new TypeError("fetch failed"));
      vi.stubGlobal("fetch", fetched);
      vi.stubGlobal("navigator", { onLine: false });

      await expect(read()).rejects.toThrow("fetch failed");
      expect(fetched).toHaveBeenCalledTimes(3);
    });

    it("retries a crash the API answers with status 200", async () => {
      expect.hasAssertions();

      const fetched = answer({
        errors: [
          { extensions: { code: "INTERNAL_SERVER_ERROR" }, message: "Broken." },
        ],
      });

      await expect(read()).rejects.toThrow("Broken.");
      expect(fetched).toHaveBeenCalledTimes(3);
    });

    it("sends a refused query once", async () => {
      expect.hasAssertions();

      const fetched = answer({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "Gone." }],
      });

      await expect(read()).rejects.toThrow("Gone.");
      expect(fetched).toHaveBeenCalledTimes(1);
    });
  });

  describe(isPassingFailure, () => {
    it.each([
      ["a failed connection", new TypeError("fetch failed")],
      ["a status 500", new ApiError("Down.", undefined, 500)],
      ["a resolver's crash", new ApiError("Down.", "INTERNAL_SERVER_ERROR")],
    ])("may pass after %s", (_name, error) => {
      expect(isPassingFailure(error)).toBe(true);
    });

    it.each([
      ["a refusal", new ApiError("Gone.", "NOT_FOUND", 200)],
      ["an unreadable answer", new ApiError("Odd.", undefined, 200)],
      ["a timeout", new DOMException("Late.", "TimeoutError")],
    ])("will not pass after %s", (_name, error) => {
      expect(isPassingFailure(error)).toBe(false);
    });
  });
});
