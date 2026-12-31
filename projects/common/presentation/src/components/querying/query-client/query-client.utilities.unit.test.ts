import { environmentManager, QueryClient } from "@tanstack/react-query";
import { parse } from "graphql";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import {
  ApiError,
  MAXIMUM_BATCH_BYTES,
  MAXIMUM_BATCH_PATHS,
  MAXIMUM_BATCH_ROWS,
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

const PATHS_DOCUMENT: TypedDocumentNode<
  { names: { name: string }[]; zone: string },
  PathVariables
> = parse(
  "query Names($page: Int, $paths: [[String!]!]!) { names(page: $page, paths: $paths) { name } zone }",
);

const operationSchema = z.object({
  variables: z.object({
    page: z.optional(z.number()),
    paths: z.array(z.array(z.string())),
    query: z.optional(z.object({ pagination: z.object({ size: z.number() }) })),
  }),
});

/** The variables of a read of paths. */
type PathVariables = z.infer<typeof operationSchema>["variables"];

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

/** Answers each path of a request by its last heading, or refuses the request for one in `refused`; returns the requests' variables. */
function answerPaths(
  refused: readonly string[] = [],
  { code, status = 200 }: { code?: string; status?: number } = {},
): PathVariables[] {
  const requests: PathVariables[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn<typeof fetch>(async (_url, init) => {
      await Promise.resolve();

      const { variables } = operationSchema.parse(
        JSON.parse(z.string().parse(init?.body)),
      );
      requests.push(variables);
      const headings = variables.paths.map((path) => path.at(-1) ?? "top");
      const bad = headings.find((heading) => refused.includes(heading));

      return bad === undefined
        ? Response.json({
            data: { names: headings.map((name) => ({ name })), zone: "UTC" },
          })
        : Response.json(
            {
              errors: [
                {
                  message: `No ${bad}.`,
                  ...(code && { extensions: { code } }),
                },
              ],
            },
            { status },
          );
    }),
  );

  return requests;
}

/** What a read of the path ending in this heading resolves to. */
function named(name: string): PromiseSettledResult<unknown> {
  return {
    status: "fulfilled",
    value: { names: [{ name }], zone: "UTC" },
  };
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

/** Reads each of the variables through one reader, together. */
async function readTogether(
  reads: readonly PathVariables[],
): Promise<PromiseSettledResult<unknown>[]> {
  const queryApi = createApiReader({ url: URL_OF_API });

  return Promise.allSettled(
    reads.map(async (variables) => queryApi(PATHS_DOCUMENT, variables)),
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

  describe("reads of one path", () => {
    it("are one operation when started together, each with its own path's answer", async () => {
      expect.hasAssertions();

      const requests = answerPaths();

      await expect(
        readTogether([{ paths: [["a"]] }, { paths: [["b"]] }]),
      ).resolves.toStrictEqual([named("a"), named("b")]);
      expect(requests).toStrictEqual([{ paths: [["a"], ["b"]] }]);
    });

    it("go apart when their depth or any other variable differs", async () => {
      expect.hasAssertions();

      const requests = answerPaths();

      await readTogether([
        { page: 1, paths: [["a"]] },
        { page: 1, paths: [["a", "b"]] },
        { page: 2, paths: [["a"]] },
        { page: 1, paths: [["c"]] },
        { page: 1, paths: [[]] },
      ]);

      expect(requests).toStrictEqual([
        { page: 1, paths: [["a"], ["c"]] },
        { page: 1, paths: [["a", "b"]] },
        { page: 2, paths: [["a"]] },
        { page: 1, paths: [[]] },
      ]);
    });

    it("ask once for a path several read", async () => {
      expect.hasAssertions();

      const requests = answerPaths();

      await expect(
        readTogether([
          { paths: [["a"]] },
          { paths: [["b"]] },
          { paths: [["a"]] },
        ]),
      ).resolves.toStrictEqual([named("a"), named("b"), named("a")]);
      expect(requests).toStrictEqual([{ paths: [["a"], ["b"]] }]);
    });

    it("leave a read of several paths to go as it is, at once", async () => {
      expect.hasAssertions();

      const requests = answerPaths();
      const reads = readTogether([{ paths: [["a"], ["b"]] }]);
      await Promise.resolve();

      expect(fetch).toHaveBeenCalledTimes(1);
      await expect(reads).resolves.toStrictEqual([
        {
          status: "fulfilled",
          value: { names: [{ name: "a" }, { name: "b" }], zone: "UTC" },
        },
      ]);
      expect(requests).toHaveLength(1);
    });

    it("fill a request to its most paths, and go on in the next", async () => {
      expect.hasAssertions();

      const requests = answerPaths();

      await readTogether(
        Array.from({ length: MAXIMUM_BATCH_PATHS + 2 }, (_, at) => ({
          paths: [[String(at)]],
        })),
      );

      expect(requests.map(({ paths }) => paths.length)).toStrictEqual([
        MAXIMUM_BATCH_PATHS,
        2,
      ]);
    });

    it.each([
      [MAXIMUM_BATCH_ROWS / MAXIMUM_BATCH_PATHS, [5]],
      [MAXIMUM_BATCH_ROWS / 2, [2, 2, 1]],
      // One path keeps the API's own page limit.
      [MAXIMUM_BATCH_ROWS + 1, [1, 1, 1, 1, 1]],
    ])(
      "start another request before pages of %i are too many rows",
      async (size, lengths) => {
        expect.hasAssertions();

        const requests = answerPaths();

        await readTogether(
          ["a", "b", "c", "d", "e"].map((heading) => ({
            paths: [[heading]],
            query: { pagination: { size } },
          })),
        );

        expect(requests.map(({ paths }) => paths.length)).toStrictEqual(
          lengths,
        );
      },
    );

    it("start another request before one is too large for the API", async () => {
      expect.hasAssertions();

      const requests = answerPaths();
      // Two bytes a letter.
      const wide = "é".repeat(MAXIMUM_BATCH_BYTES / 5);

      await readTogether(
        ["a", "b", "c"].map((letter) => ({ paths: [[letter + wide]] })),
      );

      expect(requests.map(({ paths }) => paths.length)).toStrictEqual([2, 1]);
    });

    it.each([
      ["BAD_USER_INPUT", 200],
      ["BAD_USER_INPUT", 400],
      ["INTERNAL_SERVER_ERROR", 200],
    ])(
      "fail alone when the API answers one's path with %s, status %i",
      async (code, status) => {
        expect.hasAssertions();

        const requests = answerPaths(["b"], { code, status });

        await expect(
          readTogether([
            { paths: [["a"]] },
            { paths: [["b"]] },
            { paths: [["c"]] },
          ]),
        ).resolves.toStrictEqual([
          named("a"),
          { reason: new ApiError("No b.", code, status), status: "rejected" },
          named("c"),
        ]);
        expect(requests).toStrictEqual([
          { paths: [["a"], ["b"], ["c"]] },
          { paths: [["a"]] },
          { paths: [["b"]] },
          { paths: [["c"]] },
        ]);
      },
    );

    it("fail together, asked once, when the network fails", async () => {
      expect.hasAssertions();

      const failure = new TypeError("fetch failed");
      const fetched = vi.fn<typeof fetch>().mockRejectedValue(failure);
      vi.stubGlobal("fetch", fetched);

      await expect(
        readTogether([{ paths: [["a"]] }, { paths: [["b"]] }]),
      ).resolves.toStrictEqual(
        ["a", "b"].map(() => ({ reason: failure, status: "rejected" })),
      );
      expect(fetched).toHaveBeenCalledTimes(1);
    });

    it("fail together, asked once, when the API is down", async () => {
      expect.hasAssertions();

      const requests = answerPaths(["b"], { status: 500 });

      await expect(
        readTogether([{ paths: [["a"]] }, { paths: [["b"]] }]),
      ).resolves.toStrictEqual(
        ["a", "b"].map(() => ({
          reason: new ApiError("No b.", undefined, 500),
          status: "rejected",
        })),
      );
      expect(requests).toHaveLength(1);
    });

    it("share a request again after one is sent, whenever they start", async () => {
      expect.hasAssertions();

      const requests = answerPaths();

      await readTogether([{ paths: [["a"]] }]);
      await readTogether([{ paths: [["b"]] }, { paths: [["c"]] }]);

      expect(requests).toStrictEqual([
        { paths: [["a"]] },
        { paths: [["b"], ["c"]] },
      ]);
    });

    it("end when cancelled before the request, and are left out of it", async () => {
      expect.hasAssertions();

      const requests = answerPaths();
      const stop = new AbortController();
      const queryApi = createApiReader({ url: URL_OF_API });
      const reads = Promise.allSettled(
        [stop.signal, AbortSignal.abort("early"), undefined].map(
          async (signal, at) =>
            queryApi(PATHS_DOCUMENT, { paths: [[String(at)]] }, { signal }),
        ),
      );
      stop.abort("late");

      await expect(reads).resolves.toStrictEqual([
        { reason: "late", status: "rejected" },
        { reason: "early", status: "rejected" },
        named("2"),
      ]);
      expect(requests).toStrictEqual([{ paths: [["2"]] }]);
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
      const [first, second] = stops.map(async ({ signal }, at) =>
        queryApi(PATHS_DOCUMENT, { paths: [[String(at)]] }, { signal }),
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
      expect(fetched).toHaveBeenCalledTimes(1);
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
