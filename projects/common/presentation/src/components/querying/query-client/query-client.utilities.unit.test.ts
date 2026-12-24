import { environmentManager, QueryClient } from "@tanstack/react-query";
import { parse } from "graphql";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as z from "zod/mini";

import { ApiError } from "./query-client.constants";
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

/** Reads the document through a new client, retrying without delay. */
async function read(): Promise<unknown> {
  const queryApi = createApiReader({ url: URL_OF_API });

  return createQueryClient().query({
    queryFn: async ({ signal }) => queryApi(DOCUMENT, { id: "1" }, { signal }),
    queryKey: ["named"],
    retryDelay: 0,
  });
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

    it.each([{ data: null }, {}, "[]", "null"])(
      "rejects the answer %j, which holds no data",
      async (body) => {
        expect.hasAssertions();

        answer(body);
        const queryApi = createApiReader({ url: URL_OF_API });

        await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toStrictEqual(
          new ApiError("The API answered without data.", undefined, 200),
        );
      },
    );

    it("names the status of a body that is not JSON", async () => {
      expect.hasAssertions();

      answer("<html>Bad gateway</html>", 502);
      const queryApi = createApiReader({ url: URL_OF_API });

      await expect(queryApi(DOCUMENT, { id: "1" })).rejects.toStrictEqual(
        new ApiError(
          "The API answered 502 with a body that is not JSON.",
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
