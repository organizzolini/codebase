import { ConfigService } from "@nestjs/config";
import { describe, expect, it, vi } from "vitest";

import { stubFetch } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  SEARXNG_RESULT_COUNT,
  SEARXNG_START_COMMAND,
  SearxngTimeoutError,
  SearxngUnreachableError,
} from "./searxng.constants";
import { SearxngService } from "./searxng.service";

const HOST = "http://search.test:8889";

const moduleOptions = {
  providers: [
    {
      provide: ConfigService,
      useValue: { getOrThrow: (): string => HOST },
    },
  ],
};

/** The address of the first request a stubbed `fetch` received. */
function firstRequestedUrl(fetchMock: ReturnType<typeof stubFetch>): URL {
  const [input] = fetchMock.mock.calls[0] ?? [];

  if (typeof input !== "string") {
    throw new TypeError("expected the request to be made with an address");
  }

  return new URL(input);
}

function resultsResponse(count: number): Response {
  return Response.json({
    query: "ignored",
    results: Array.from({ length: count }, (_unused, index) => ({
      content: `snippet ${index}`,
      title: `Title ${index + 1}`,
      url: `https://example.test/${index + 1}`,
    })),
  });
}

describe(SearxngService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SearxngService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SearxngService);
  });

  async function build(): Promise<SearxngService> {
    const { instance } = await buildTestingModule(
      SearxngService,
      moduleOptions,
    );

    return instance;
  }

  describe("requireReachable", () => {
    it("passes when the server answers", async () => {
      const service = await build();
      const fetchMock = stubFetch(new Response("<html></html>"));

      await expect(service.requireReachable()).resolves.toBeUndefined();
      expect(firstRequestedUrl(fetchMock).href).toBe(`${HOST}/`);
    });

    it("passes when the server answers with an error status", async () => {
      const service = await build();
      stubFetch(new Response("down for maintenance", { status: 503 }));

      await expect(service.requireReachable()).resolves.toBeUndefined();
    });

    it("fails loudly, naming the host and the command that starts it", async () => {
      const service = await build();
      stubFetch(
        new TypeError("fetch failed", {
          cause: new Error("connect ECONNREFUSED 127.0.0.1:8889"),
        }),
      );

      const failure = await service
        .requireReachable()
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(SearxngUnreachableError);
      expect(failure).toHaveProperty(
        "message",
        `SearxNG is not reachable at ${HOST} (connect ECONNREFUSED 127.0.0.1:8889). Start it with: nx run infrastructure:searxng:up`,
      );
      expect(SEARXNG_START_COMMAND).toBe("nx run infrastructure:searxng:up");
    });

    it("reports a failure that is not an error as it is", async () => {
      const service = await build();
      vi.spyOn(globalThis, "fetch").mockRejectedValueOnce("connection reset");

      await expect(service.requireReachable()).rejects.toThrow(
        /not reachable at http:\/\/search\.test:8889 \(connection reset\)/u,
      );
    });

    it("reports a failure that carries no cause as it is", async () => {
      const service = await build();
      stubFetch(new Error("socket hang up"));

      await expect(service.requireReachable()).rejects.toThrow(
        /not reachable at http:\/\/search\.test:8889 \(socket hang up\)/u,
      );
    });

    it("says it timed out, with the address, instead of claiming it is down", async () => {
      const service = await build();
      stubFetch(new DOMException("The operation timed out.", "TimeoutError"));

      const failure = await service
        .requireReachable()
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(SearxngTimeoutError);
      expect(failure).toHaveProperty(
        "message",
        expect.stringContaining(`did not answer ${HOST}/ within 3 seconds`),
      );
      expect(failure).toHaveProperty(
        "message",
        expect.not.stringContaining("searxng:up"),
      );
    });

    it("discards the body of the answer it does not read", async () => {
      const service = await build();
      const response = new Response("<html></html>");
      const body = response.body;

      if (body === null) {
        throw new Error("The response has no body to cancel");
      }

      const cancel = vi.spyOn(body, "cancel");
      stubFetch(response);

      await service.requireReachable();

      expect(cancel).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe("search", () => {
    it("asks for JSON results of the query", async () => {
      const service = await build();
      const fetchMock = stubFetch(resultsResponse(1));

      await service.search('"The Fool" tarot card meaning');

      const requested = firstRequestedUrl(fetchMock);

      expect(requested.origin).toBe(HOST);
      expect(requested.pathname).toBe("/search");
      expect(requested.searchParams.get("q")).toBe(
        '"The Fool" tarot card meaning',
      );
      expect(requested.searchParams.get("format")).toBe("json");
    });

    it("returns the first twelve results with their place in the answer", async () => {
      const service = await build();
      stubFetch(resultsResponse(30));

      const results = await service.search("query");

      expect(SEARXNG_RESULT_COUNT).toBe(12);
      expect(results).toHaveLength(12);
      expect(results[0]).toStrictEqual({
        position: 1,
        title: "Title 1",
        url: "https://example.test/1",
      });
      expect(results[11]?.position).toBe(12);
    });

    it("returns fewer when the engine finds fewer", async () => {
      const service = await build();
      stubFetch(resultsResponse(2));

      await expect(service.search("query")).resolves.toHaveLength(2);
    });

    it("takes a result with no title as one with an empty title", async () => {
      const service = await build();
      stubFetch(
        Response.json({ results: [{ url: "https://example.test/a" }] }),
      );

      await expect(service.search("query")).resolves.toStrictEqual([
        { position: 1, title: "", url: "https://example.test/a" },
      ]);
    });

    it("fails when the server answers with an error status", async () => {
      const service = await build();
      stubFetch(new Response("nope", { status: 500 }));

      await expect(service.search("query")).rejects.toThrow(
        "SearxNG answered 500 to the search for: query",
      );
    });

    it("fails when the answer is not the shape SearxNG documents", async () => {
      const service = await build();
      stubFetch(Response.json({ results: [{ title: "No address" }] }));

      await expect(service.search("query")).rejects.toThrow(/expected string/u);
    });

    it("says a slow search timed out, with the address that was asked", async () => {
      const service = await build();
      stubFetch(new DOMException("The operation timed out.", "TimeoutError"));

      await expect(service.search("tarot")).rejects.toThrow(
        /did not answer http:\/\/search\.test:8889\/search\?format=json&q=tarot within 30 seconds/u,
      );
    });

    it("names the start command when the server cannot be reached", async () => {
      const service = await build();
      stubFetch(
        new TypeError("fetch failed", { cause: new Error("ECONNREFUSED") }),
      );

      await expect(service.search("query")).rejects.toThrow(
        /Start it with: nx run infrastructure:searxng:up/u,
      );
    });

    it("reads a host written with a trailing slash", async () => {
      const { instance } = await buildTestingModule(SearxngService, {
        providers: [
          {
            provide: ConfigService,
            useValue: { getOrThrow: (): string => `${HOST}/` },
          },
        ],
      });
      const fetchMock = stubFetch(resultsResponse(1));

      await instance.search("query");

      expect(firstRequestedUrl(fetchMock).pathname).toBe("/search");
    });
  });
});
